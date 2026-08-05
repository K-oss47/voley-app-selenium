const { By, until } = require("selenium-webdriver");
const { buildDriver } = require("./utils/driver");
const { takeScreenshot } = require("./utils/screenshot");
const { pace } = require("./utils/pace");

const BASE_URL = "http://localhost:3000";

describe("HU-01: Iniciar sesión", () => {
  let driver;

  beforeEach(async () => {
    driver = await buildDriver();
  });

  afterEach(async () => {
    await driver.quit();
  });

  test("Camino feliz: login con credenciales válidas redirige a /players", async () => {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id("usuario")).sendKeys("admin");
    await pace(driver);
    await driver.findElement(By.id("password")).sendKeys("admin123");
    await pace(driver);
    await driver.findElement(By.id("login-submit")).click();

    await driver.wait(until.urlContains("/players"), 5000);
    await pace(driver);
    await takeScreenshot(driver, "01-login-feliz");

    const url = await driver.getCurrentUrl();
    expect(url).toContain("/players");
  });

  test("Prueba negativa: login con credenciales incorrectas muestra error", async () => {
    await driver.get(`${BASE_URL}/login`);
    await driver.findElement(By.id("usuario")).sendKeys("usuario_invalido");
    await pace(driver);
    await driver.findElement(By.id("password")).sendKeys("claveIncorrecta");
    await pace(driver);
    await driver.findElement(By.id("login-submit")).click();

    const errorEl = await driver.wait(until.elementLocated(By.id("login-error")), 5000);
    const errorText = await errorEl.getText();
    await pace(driver);
    await takeScreenshot(driver, "01-login-negativo");

    expect(errorText.toLowerCase()).toContain("incorrectos");
  });

  test("Prueba de límites: envío con campos vacíos no permite iniciar sesión", async () => {
    await driver.get(`${BASE_URL}/login`);
    await pace(driver);
    await driver.findElement(By.id("login-submit")).click();
    await pace(driver);
    await takeScreenshot(driver, "01-login-limite");

    const url = await driver.getCurrentUrl();
    expect(url).toContain("/login");
  });
});
