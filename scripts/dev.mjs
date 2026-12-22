// Starts the backend and the frontend together: `npm run dev`.
// Stops with a clear message if either port is taken, so the address never changes.
import { spawn } from "node:child_process";
import net from "node:net";

const BACKEND_PORT = 8000;
const FRONTEND_PORT = 5173;

function portIsFree(port) {
  return new Promise((resolve) => {
    const server = net.createServer();
    server.once("error", () => resolve(false));
    server.once("listening", () => server.close(() => resolve(true)));
    server.listen(port, "127.0.0.1");
  });
}

function start(name, command, extraEnv = {}) {
  const child = spawn(command, {
    shell: true,
    stdio: "inherit",
    env: { ...process.env, ...extraEnv },
  });
  child.on("exit", (code) => {
    if (!stopping) {
      console.error(`\n${name} stopped (exit code ${code}). Stopping Accountable.`);
      stopAll(code ?? 1);
    }
  });
  return child;
}

let stopping = false;
const children = [];
function stopAll(code = 0) {
  stopping = true;
  for (const child of children) child.kill();
  process.exit(code);
}

for (const [port, what] of [
  [BACKEND_PORT, "backend"],
  [FRONTEND_PORT, "frontend"],
]) {
  if (!(await portIsFree(port))) {
    console.error(
      `Port ${port} (the ${what}) is already in use. Close whatever is using it, ` +
        `for example another copy of Accountable, and run npm run dev again.`,
    );
    process.exit(1);
  }
}

children.push(
  start(
    "The backend",
    `uv run uvicorn accountable.main:app --app-dir backend --host 127.0.0.1 --port ${BACKEND_PORT}`,
  ),
);
children.push(
  start("The frontend", `npm --workspace frontend run dev -- --port ${FRONTEND_PORT} --strictPort`, {
    ACCOUNTABLE_API_PORT: String(BACKEND_PORT),
  }),
);

setTimeout(() => {
  console.log(`\n  Accountable is running. Open http://localhost:${FRONTEND_PORT} in your browser.`);
  console.log("  Press Ctrl+C to stop.\n");
}, 2500);

process.on("SIGINT", () => stopAll(0));
process.on("SIGTERM", () => stopAll(0));
