import { spawnSync } from "node:child_process";
import process from "node:process";

const image =
  "ghcr.io/gitleaks/gitleaks@sha256:c00b6bd0aeb3071cbcb79009cb16a60dd9e0a7c60e2be9ab65d25e6bc8abbb7f";

const result = spawnSync(
  "docker",
  [
    "run",
    "--rm",
    "--volume",
    `${process.cwd()}:/repo`,
    "--workdir",
    "/repo",
    image,
    "git",
    "--pre-commit",
    "--staged",
    "--redact",
    "--no-banner",
  ],
  { stdio: "inherit" },
);

if (result.error) {
  process.stderr.write("Unable to run the staged secret scan. Check that Docker is available.\n");
  process.exitCode = 1;
} else {
  process.exitCode = result.status ?? 1;
}
