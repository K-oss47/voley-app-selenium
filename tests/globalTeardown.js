const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

const PID_FILE = path.join(__dirname, ".server.pid");

module.exports = async () => {
  if (!fs.existsSync(PID_FILE)) return;

  const pid = Number(fs.readFileSync(PID_FILE, "utf8"));

  try {
    if (process.platform === "win32") {
      execSync(`taskkill /PID ${pid} /T /F`);
    } else {
      process.kill(-pid);
    }
  } catch (e) {
    // El proceso ya no existe o no se pudo matar por PID de grupo; se ignora.
  }

  fs.unlinkSync(PID_FILE);
};
