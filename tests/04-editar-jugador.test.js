const { By, until } = require("selenium-webdriver");
const { buildDriver } = require("./utils/driver");
const { takeScreenshot } = require("./utils/screenshot");
const { login } = require("./utils/auth");
const { fillPlayerForm } = require("./utils/players");
const { pace } = require("./utils/pace");

const BASE_URL = "http://localhost:3000";

async function crearJugadorDePrueba(driver, nombre) {
  await driver.get(`${BASE_URL}/players/new`);
  await fillPlayerForm(driver, {
    nombre,
    edad: "22",
    pais: "DO",
    estatura: "185",
    posicion: "Receptor"
  });
  await driver.findElement(By.id("save-player")).click();
  await driver.wait(until.urlContains("/players"), 5000);

  const fila = await driver.wait(
    until.elementLocated(By.xpath(`//tr[td[contains(text(),'${nombre}')]]`)),
    5000
  );
  return fila.findElement(By.css(".btn-edit"));
}

describe("HU-04: Editar jugador", () => {
  let driver;

  beforeEach(async () => {
    driver = await buildDriver();
    await login(driver, BASE_URL);
  });

  afterEach(async () => {
    await driver.quit();
  });

  test("Camino feliz: editar con datos válidos actualiza el jugador en la lista", async () => {
    const editLink = await crearJugadorDePrueba(driver, "Editar Original");
    await editLink.click();

    await driver.wait(until.elementLocated(By.id("player-form")), 5000);
    const nombreInput = await driver.findElement(By.id("nombre"));
    await nombreInput.clear();
    await nombreInput.sendKeys("Editar Actualizado");
    await pace(driver);
    await driver.findElement(By.id("save-player")).click();

    await driver.wait(until.urlContains("/players"), 5000);
    await driver.wait(
      until.elementLocated(By.xpath("//td[contains(text(),'Editar Actualizado')]")),
      5000
    );
    await pace(driver);
    await takeScreenshot(driver, "04-editar-feliz");

    const nombres = await driver.findElements(By.css(".col-nombre"));
    const textos = await Promise.all(nombres.map((el) => el.getText()));
    expect(textos).toContain("Editar Actualizado");
  });

  test("Prueba negativa: editar con estatura no numérica muestra error y no aplica el cambio", async () => {
    const editLink = await crearJugadorDePrueba(driver, "Editar Negativo");
    await editLink.click();

    await driver.wait(until.elementLocated(By.id("player-form")), 5000);
    const estaturaInput = await driver.findElement(By.id("estatura"));
    await estaturaInput.clear();
    await estaturaInput.sendKeys("xyz");
    await pace(driver);
    await driver.findElement(By.id("save-player")).click();

    const errorEl = await driver.wait(until.elementLocated(By.id("form-errors")), 5000);
    const errorText = await errorEl.getText();
    await pace(driver);
    await takeScreenshot(driver, "04-editar-negativo");

    expect(errorText).toContain("número");
  });

  test("Prueba de límites: editar con estatura fuera de rango (231) muestra error", async () => {
    const editLink = await crearJugadorDePrueba(driver, "Editar Limite");
    await editLink.click();

    await driver.wait(until.elementLocated(By.id("player-form")), 5000);
    const estaturaInput = await driver.findElement(By.id("estatura"));
    await estaturaInput.clear();
    await estaturaInput.sendKeys("231");
    await pace(driver);
    await driver.findElement(By.id("save-player")).click();

    const errorEl = await driver.wait(until.elementLocated(By.id("form-errors")), 5000);
    const errorText = await errorEl.getText();
    await pace(driver);
    await takeScreenshot(driver, "04-editar-limite");

    expect(errorText).toContain("230");
  });
});
