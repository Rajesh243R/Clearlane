const { spawn } = require("node:child_process");
const path = require("node:path");

const root = path.resolve(__dirname, "..");
const npmCommand = process.platform === "win32" ? "npm.cmd start" : "npm start";
const apps = [
  { name: "backend", cwd: path.join(root, "backend") },
  { name: "frontend", cwd: path.join(root, "frontend") },
];

const children = apps.map((app) => {
  const child = spawn(npmCommand, {
    cwd: app.cwd,
    stdio: "inherit",
    shell: true,
  });

  child.on("error", (error) => {
    console.error(`Failed to start ${app.name}: ${error.message}`);
  });

  child.on("exit", (code, signal) => {
    if (signal) {
      console.log(`${app.name} stopped (${signal}).`);
    } else if (code !== 0) {
      console.error(`${app.name} exited with code ${code}.`);
    }
  });

  return child;
});

const stopChildren = () => {
  for (const child of children) {
    if (!child.pid) continue;
    if (process.platform === "win32") {
      spawn("taskkill", ["/pid", String(child.pid), "/T", "/F"], {
        stdio: "ignore",
      });
    } else {
      child.kill();
    }
  }
};

process.on("SIGINT", stopChildren);
process.on("SIGTERM", stopChildren);
