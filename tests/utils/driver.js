const { Builder } = require("selenium-webdriver");
const chrome = require("selenium-webdriver/chrome");
const chromedriverPath = require("chromedriver").path;

async function buildDriver() {
  const options = new chrome.Options();
  // Descomenta la siguiente línea para correr sin ventana visible.
  // Para el video demostrativo, déjala comentada: necesitas ver el navegador.
  // options.addArguments("--headless=new");
  options.addArguments("--window-size=1280,900");

  const service = new chrome.ServiceBuilder(chromedriverPath);

  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .setChromeService(service)
    .build();

  return driver;
}

module.exports = { buildDriver };
