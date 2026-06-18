const { spawn } = require("child_process");
const http = require("http");
const { exec } = require("child_process");

const PORT = process.env.PORT || 3000;
const URL = `http://localhost:${PORT}`;

function waitForServer(retries = 30) {
  return new Promise((resolve, reject) => {
    let attempts = 0;
    const check = () => {
      http
        .get(`${URL}/api/health`, (res) => {
          resolve();
        })
        .on("error", () => {
          attempts++;
          if (attempts >= retries) {
            reject(new Error("Server failed to start"));
            return;
          }
          setTimeout(check, 1000);
        });
    };
    check();
  });
}

function openBrowser() {
  const platform = process.platform;
  const cmd =
    platform === "win32"
      ? `start ${URL}`
      : platform === "darwin"
        ? `open ${URL}`
        : `xdg-open ${URL}`;
  exec(cmd);
}

console.log("Starting Local AI Workspace...");
console.log(`Server will be available at ${URL}`);

const isDev = process.argv.includes("--dev");
const cmd = isDev ? "npm" : "npm";
const args = isDev ? ["run", "dev"] : ["run", "start"];

const child = spawn(cmd, args, {
  stdio: "inherit",
  shell: true,
  cwd: __dirname + "/..",
});

waitForServer()
  .then(() => {
    console.log("Server ready. Opening browser...");
    openBrowser();
  })
  .catch(() => {
    console.log("Server is starting... open", URL, "in your browser.");
  });

process.on("SIGINT", () => {
  child.kill();
  process.exit();
});
