const { By, until } = require("selenium-webdriver");
const { buildDriver } = require("./utils/driver");
const { takeScreenshot } = require("./utils/screenshot");
const { login } = require("./utils/auth");
const { pace } = require("./utils/pace");
const { fillPlayerForm } = require("./utils/players");

const BASE_URL = "http://localhost:3000";

describe("HU-02: Crear jugador", () => {
  let driver;

  beforeEach(async () => {
    driver = await buildDriver();
    await login(driver, BASE_URL);
  });

  afterEach(async () => {
    await driver.quit();
  });

  test("Camino feliz: crear jugador con datos válidos lo agrega al listado", async () => {
    await driver.get(`${BASE_URL}/players/new`);
    await fillPlayerForm(driver, {
      nombre: "Juan Pérez",
      edad: "24",
      pais: "República Dominicana",
      estatura: "190",
      posicion: "Central"
    });
    await driver.findElement(By.id("save-player")).click();

    await driver.wait(until.urlContains("/players"), 5000);
    await driver.wait(
      until.elementLocated(By.xpath("//td[contains(text(),'Juan Pérez')]")),
      5000
    );
    await pace(driver);
    await takeScreenshot(driver, "02-crear-feliz");

    const nombres = await driver.findElements(By.css(".col-nombre"));
    const textos = await Promise.all(nombres.map((el) => el.getText()));
    expect(textos).toContain("Juan Pérez");
  });

  test("Prueba negativa: edad no numérica muestra error y no crea el jugador", async () => {
    await driver.get(`${BASE_URL}/players/new`);
    await fillPlayerForm(driver, {
      nombre: "Prueba Invalida",
      edad: "abc",
      pais: "DO",
      estatura: "180",
      posicion: "Central"
    });
    await driver.findElement(By.id("save-player")).click();

    const errorEl = await driver.wait(until.elementLocated(By.id("form-errors")), 5000);
    const errorText = await errorEl.getText();
    await pace(driver);
    await takeScreenshot(driver, "02-crear-negativo");

    expect(errorText).toContain("número");
  });

  test("Prueba de límites: edad fuera de rango (46) muestra error de validación", async () => {
    await driver.get(`${BASE_URL}/players/new`);
    await fillPlayerForm(driver, {
      nombre: "Prueba Limite",
      edad: "46",
      pais: "DO",
      estatura: "180",
      posicion: "Central"
    });
    await driver.findElement(By.id("save-player")).click();

    const errorEl = await driver.wait(until.elementLocated(By.id("form-errors")), 5000);
    const errorText = await errorEl.getText();
    await pace(driver);
    await takeScreenshot(driver, "02-crear-limite");

    expect(errorText).toContain("entre 16 y 45");
  });
});
