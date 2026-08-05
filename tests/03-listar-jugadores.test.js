const { By, until } = require("selenium-webdriver");
const { buildDriver } = require("./utils/driver");
const { takeScreenshot } = require("./utils/screenshot");
const { login } = require("./utils/auth");
const { pace } = require("./utils/pace");
const { fillPlayerForm } = require("./utils/players");

const BASE_URL = "http://localhost:3000";

describe("HU-03: Ver listado de jugadores", () => {
  let driver;

  beforeEach(async () => {
    driver = await buildDriver();
  });

  afterEach(async () => {
    await driver.quit();
  });

  test("Camino feliz: usuario autenticado ve la tabla con los jugadores", async () => {
    await login(driver, BASE_URL);
    await driver.get(`${BASE_URL}/players`);

    const table = await driver.wait(until.elementLocated(By.id("players-table")), 5000);
    await pace(driver);
    await takeScreenshot(driver, "03-listar-feliz");

    expect(await table.isDisplayed()).toBe(true);
    const rows = await driver.findElements(By.css('[data-testid="player-row"]'));
    expect(rows.length).toBeGreaterThan(0);
  });

  test("Prueba negativa: usuario sin sesión es redirigido al login al intentar ver la lista", async () => {
    await driver.get(`${BASE_URL}/players`);
    await driver.wait(until.urlContains("/login"), 5000);
    await pace(driver);
    await takeScreenshot(driver, "03-listar-negativo");

    const url = await driver.getCurrentUrl();
    expect(url).toContain("/login");
  });

  test("Prueba de límites: lista vacía muestra el mensaje de estado vacío", async () => {
    await login(driver, BASE_URL);
    await driver.get(`${BASE_URL}/players`);

    const rows = await driver.findElements(By.css('[data-testid="player-row"]'));
    const jugadoresOriginales = [];
    for (const row of rows) {
      jugadoresOriginales.push({
        nombre: await row.findElement(By.css(".col-nombre")).getText(),
        edad: await row.findElement(By.css(".col-edad")).getText(),
        pais: await row.findElement(By.css(".col-pais")).getText(),
        estatura: await row.findElement(By.css(".col-estatura")).getText(),
        posicion: await row.findElement(By.css(".col-posicion")).getText()
      });
    }

    // Eliminamos todos los jugadores existentes, sin asumir una cantidad fija
    // (otras pruebas de la suite pueden haber dejado jugadores adicionales).
    let deleteButtons = await driver.findElements(By.css(".btn-delete"));
    while (deleteButtons.length > 0) {
      await deleteButtons[0].click();
      await driver.wait(until.urlContains("/players"), 5000);
      deleteButtons = await driver.findElements(By.css(".btn-delete"));
    }

    const empty = await driver.wait(until.elementLocated(By.id("empty-state")), 5000);
    await pace(driver);
    await takeScreenshot(driver, "03-listar-limite");
    expect(await empty.getText()).toContain("No hay jugadores");

    for (const j of jugadoresOriginales) {
      await driver.get(`${BASE_URL}/players/new`);
      await fillPlayerForm(driver, j);
      await driver.findElement(By.id("save-player")).click();
      await driver.wait(until.urlContains("/players"), 5000);
    }
  });
});
