// Resets the database to fresh sample data: `npm run seed` (asks first) or `npm run seed -- --yes`.
import { spawnSync } from "node:child_process";

const args = process.argv.slice(2).join(" ");
const result = spawnSync(`uv run python -m accountable.reset ${args}`, {
  shell: true,
  stdio: "inherit",
  env: { ...process.env, PYTHONPATH: "backend" },
});
process.exit(result.status ?? 1);
