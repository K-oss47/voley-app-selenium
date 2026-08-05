const { By, until } = require("selenium-webdriver");
const { buildDriver } = require("./utils/driver");
const { takeScreenshot } = require("./utils/screenshot");
const { login } = require("./utils/auth");
const { pace } = require("./utils/pace");
const { fillPlayerForm } = require("./utils/players");

const BASE_URL = "http://localhost:3000";

async function crearJugadorDePrueba(driver, nombre) {
  await driver.get(`${BASE_URL}/players/new`);
  await fillPlayerForm(driver, {
    nombre,
    edad: "20",
    pais: "DO",
    estatura: "175",
    posicion: "Líbero"
  });
  await driver.findElement(By.id("save-player")).click();
  await driver.wait(until.urlContains("/players"), 5000);
}

describe("HU-05: Eliminar jugador", () => {
  let driver;

  beforeEach(async () => {
    driver = await buildDriver();
    await login(driver, BASE_URL);
  });

  afterEach(async () => {
    await driver.quit();
  });

  test("Camino feliz: eliminar un jugador lo quita de la lista", async () => {
    await crearJugadorDePrueba(driver, "Jugador Eliminar Feliz");

    const fila = await driver.wait(
      until.elementLocated(By.xpath("//tr[td[contains(text(),'Jugador Eliminar Feliz')]]")),
      5000
    );
    await fila.findElement(By.css(".btn-delete")).click();
    await driver.wait(until.urlContains("/players"), 5000);
    await pace(driver);
    await takeScreenshot(driver, "05-eliminar-feliz");

    const filas = await driver.findElements(
      By.xpath("//tr[td[contains(text(),'Jugador Eliminar Feliz')]]")
    );
    expect(filas.length).toBe(0);
  });

  test("Prueba negativa: eliminar un ID inexistente no rompe la aplicación (404)", async () => {
    const status = await driver.executeAsyncScript((callback) => {
      fetch("/players/999999/delete", { method: "POST", credentials: "include" })
        .then((res) => callback(res.status))
        .catch(() => callback(-1));
    });
    expect(status).toBe(404);

    await driver.get(`${BASE_URL}/players`);
    const heading = await driver.wait(until.elementLocated(By.css("h1")), 5000);
    await pace(driver);
    await takeScreenshot(driver, "05-eliminar-negativo");
    expect(await heading.getText()).toContain("Equipo de Voleibol");
  });

  test("Prueba de límites: eliminar reduce el conteo total exactamente en 1", async () => {
    await crearJugadorDePrueba(driver, "Jugador Conteo Limite");

    const filasAntes = await driver.findElements(By.css('[data-testid="player-row"]'));
    const totalAntes = filasAntes.length;

    const fila = await driver.findElement(
      By.xpath("//tr[td[contains(text(),'Jugador Conteo Limite')]]")
    );
    await fila.findElement(By.css(".btn-delete")).click();
    await driver.wait(until.urlContains("/players"), 5000);
    await pace(driver);
    await takeScreenshot(driver, "05-eliminar-limite");

    const filasDespues = await driver.findElements(By.css('[data-testid="player-row"]'));
    expect(filasDespues.length).toBe(totalAntes - 1);
  });
});
