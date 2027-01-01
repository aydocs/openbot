import { readFileSync } from "node:fs";
import { join } from "node:path";
import { type AgentSummary, DEFAULT_PROVIDER_ACCOUNT_ID } from "@openbot/contracts/ipc";

export const routingModes = ["off", "economy", "balanced", "quality", "custom"] as const;
export type RoutingMode = (typeof routingModes)[number];
export function routePath(root: string) {
  return join(root, "smart-route.json");
}
export function readRoute(root: string): RoutingMode {
  try {
    const mode = readFileSync(routePath(root), "utf8").trim();
    return routingModes.find((item) => JSON.stringify(item) === mode) ?? "off";
  } catch {
    return "off";
  }
}

export function smartRoute(
  agent: AgentSummary,
  text: string,
  mode: RoutingMode,
  available: (model: string) => boolean,
): AgentSummary {
  if (
    mode === "off" ||
    agent.provider !== "codex" ||
    !agent.backupModels?.automatic ||
    agent.pendingRuntime ||
    agent.usageLimitReturn ||
    !text.trim() ||
    text.trimStart().startsWith("/")
  )
    return agent;
  const same = agent.backupModels.order.filter(
    (choice) =>
      choice.provider === agent.provider &&
      (choice.providerAccountId ?? DEFAULT_PROVIDER_ACCOUNT_ID) ===
        (agent.providerAccountId ?? DEFAULT_PROVIDER_ACCOUNT_ID) &&
      choice.model !== agent.model,
  );
  const light = (id: string) => /(?:^|[-_.])(mini|nano|flash|lite|spark)(?:$|[-_.])/i.test(id);
  const hard =
    text.length > 450 ||
    /kod|yazılım|mimari|analiz|incele|geliştir|hata|debug|implement|review|refactor|architect|security|bug|test|code/iu.test(
      text,
    );
  const cheap = mode === "economy" || (mode === "balanced" && !hard);
  if (mode !== "custom" && light(agent.model) === cheap) return agent;
  if (mode === "custom" && hard) return agent;
  const pick = same.find((choice) => (mode === "custom" || light(choice.model) === cheap) && available(choice.model));
  return pick ? { ...agent, model: pick.model, reasoningEffort: pick.reasoningEffort ?? agent.reasoningEffort } : agent;
}
