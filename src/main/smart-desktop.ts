import { spawn } from "node:child_process";
import { writeFileSync } from "node:fs";
import { join } from "node:path";
import type { AppTranslate } from "@openbot/i18n";
import { app, dialog, powerMonitor } from "electron";
import { readRoute, routePath, routingModes } from "../backend/agent/smart-route";

export function smartDesktop(openVoice: () => void) {
  let stop: (() => void) | undefined;
  const cancel = () => stop?.();
  powerMonitor.on("suspend", cancel);
  powerMonitor.on("lock-screen", cancel);
  function listen(t: AppTranslate) {
    const root = app.isPackaged
      ? join(process.resourcesPath, "smart-desktop")
      : join(app.getAppPath(), "scripts", "smart-desktop");
    const env = { ...process.env, LD_LIBRARY_PATH: "", PYTHONNOUSERSITE: "1", PYTHONPATH: root };
    const mic = spawn("/usr/bin/arecord", ["-q", "-t", "raw", "-f", "S16_LE", "-r", "16000", "-c", "1"], { env });
    const decoder = spawn("/usr/bin/python3", ["-B", join(root, "listen.py")], { env });
    const finish = (result: "wake" | "error" | "stop") => {
      if (stop !== clear) return;
      stop = undefined;
      clearTimeout(timer);
      mic.kill();
      decoder.kill();
      if (result === "wake") openVoice();
      if (result === "error") dialog.showErrorBox("OpenBot", t("menu.wakeError"));
    };
    const clear = () => finish("stop");
    stop = clear;
    const timer = setTimeout(clear, 30 * 60 * 1000);
    const failed = () => finish("error");
    for (const child of [mic, decoder]) {
      child.on("error", failed);
      child.on("close", failed);
      child.stderr.resume();
    }
    decoder.stdin.on("error", failed);
    mic.stdout.pipe(decoder.stdin);
    decoder.stdout.setEncoding("utf8");
    let response = "";
    decoder.stdout.on("data", (chunk: string) => {
      response += chunk;
      if (response.includes("wake\n")) finish("wake");
    });
  }
  return {
    dispose() {
      cancel();
      powerMonitor.off("suspend", cancel);
      powerMonitor.off("lock-screen", cancel);
    },
    async show(t: AppTranslate, canListen: boolean) {
      const root = app.getPath("userData");
      const labels = [
        t("menu.routeOff"),
        t("menu.routeEconomy"),
        t("menu.routeBalanced"),
        t("menu.routeQuality"),
        t("menu.routeCustom"),
      ];
      const current = labels[routingModes.indexOf(readRoute(root))];
      const active = !!stop;
      const choices = [
        t("menu.smartRoute"),
        ...(canListen || active ? [active ? t("menu.stopWake") : t("menu.startWake")] : []),
        t("menu.smartClose"),
      ];
      const { response } = await dialog.showMessageBox({
        message: t("menu.smartDesktop"),
        detail: `${t("menu.smartHelp")}\n\n${t("menu.smartRoute")} · ${current}`,
        buttons: choices,
        cancelId: choices.length - 1,
        defaultId: choices.length - 1,
      });
      if (response === 0) {
        const { response: index } = await dialog.showMessageBox({
          message: t("menu.smartRoute"),
          detail: t("menu.routeHelp"),
          buttons: [...labels, t("menu.smartClose")],
          cancelId: labels.length,
          defaultId: labels.length,
        });
        const mode = routingModes[index];
        if (mode)
          try {
            writeFileSync(routePath(root), JSON.stringify(mode), { mode: 0o600 });
          } catch {
            dialog.showErrorBox("OpenBot", t("menu.routeError"));
          }
      } else if (response === 1 && choices.length === 3) {
        if (active) cancel();
        else if (!stop && canListen) listen(t);
      }
    },
  };
}
