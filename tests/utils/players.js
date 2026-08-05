const { By, until } = require("selenium-webdriver");
const { Select } = require("selenium-webdriver/lib/select");
const { pace } = require("./pace");

async function fillPlayerForm(driver, { nombre, edad, pais, estatura, posicion }) {
  await driver.wait(until.elementLocated(By.id("nombre")), 8000);

  if (nombre !== undefined) {
    await driver.findElement(By.id("nombre")).sendKeys(nombre);
    await pace(driver);
  }
  if (edad !== undefined) {
    await driver.findElement(By.id("edad")).sendKeys(edad);
    await pace(driver);
  }
  if (pais !== undefined) {
    await driver.findElement(By.id("pais")).sendKeys(pais);
    await pace(driver);
  }
  if (estatura !== undefined) {
    await driver.findElement(By.id("estatura")).sendKeys(estatura);
    await pace(driver);
  }
  if (posicion !== undefined) {
    const select = new Select(await driver.findElement(By.id("posicion")));
    await select.selectByVisibleText(posicion);
    await pace(driver);
  }
}

module.exports = { fillPlayerForm };
