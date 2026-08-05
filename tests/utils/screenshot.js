const fs = require("fs");
const path = require("path");

const SCREENSHOTS_DIR = path.resolve(__dirname, "..", "..", "screenshots");

if (!fs.existsSync(SCREENSHOTS_DIR)) {
  fs.mkdirSync(SCREENSHOTS_DIR, { recursive: true });
}

async function takeScreenshot(driver, name) {
  const image = await driver.takeScreenshot();
  const filePath = path.join(SCREENSHOTS_DIR, `${name}.png`);
  fs.writeFileSync(filePath, image, "base64");
  return filePath;
}

module.exports = { takeScreenshot };
