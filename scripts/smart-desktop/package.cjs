const { execFileSync } = require("node:child_process");
const { join } = require("node:path");
const { Arch } = require("electron-builder");

module.exports = async ({ electronPlatformName, appOutDir, arch }) => {
  if (electronPlatformName !== "linux") return;
  if (process.platform !== "linux" || Arch[arch] !== process.arch) {
    throw new Error("Ses tanıma paketi hedef Linux mimarisinde derlenmelidir.");
  }
  const cwd = join(appOutDir, "resources", "smart-desktop");
  const run = (args) => execFileSync("/usr/bin/python3", args, { cwd, stdio: "inherit" });
  run([
    "-I",
    "-m",
    "pip",
    "install",
    "--disable-pip-version-check",
    "--no-deps",
    "--no-compile",
    "--require-hashes",
    "--target",
    ".",
    "-r",
    join(__dirname, "requirements.txt"),
  ]);
  run(["-B", "-S", "-c", "from pocketsphinx import Decoder; Decoder(kws='keywords.txt', samprate=16000)"]);
};
