const { spawn } = require("child_process");
const http = require("http");
const fs = require("fs");
const path = require("path");

const PID_FILE = path.join(__dirname, ".server.pid");
const APP_URL = "http://localhost:3000/login";

function waitForServer(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    const start = Date.now();
    (function check() {
      http
        .get(url, (res) => {
          res.resume();
          resolve();
        })
        .on("error", () => {
          if (Date.now() - start > timeoutMs) {
            reject(
              new Error(
                'El servidor no respondio a tiempo. Verifica que "node server.js" funcione manualmente y que el puerto 3000 este libre.'
              )
            );
          } else {
            setTimeout(check, 300);
          }
        });
    })();
  });
}

module.exports = async () => {
  const serverProcess = spawn("node", ["server.js"], {
    cwd: path.resolve(__dirname, ".."),
    stdio: "ignore",
    detached: process.platform !== "win32"
  });

  fs.writeFileSync(PID_FILE, String(serverProcess.pid));

  await waitForServer(APP_URL, 15000);
};
