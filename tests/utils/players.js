const { By, until } = require("selenium-webdriver");
const { Select } = require("selenium-webdriver/lib/select");

async function fillPlayerForm(driver, { nombre, edad, pais, estatura, posicion }) {
  await driver.wait(until.elementLocated(By.id("nombre")), 8000);

  if (nombre !== undefined) await driver.findElement(By.id("nombre")).sendKeys(nombre);
  if (edad !== undefined) await driver.findElement(By.id("edad")).sendKeys(edad);
  if (pais !== undefined) await driver.findElement(By.id("pais")).sendKeys(pais);
  if (estatura !== undefined) await driver.findElement(By.id("estatura")).sendKeys(estatura);
  if (posicion !== undefined) {
    const select = new Select(await driver.findElement(By.id("posicion")));
    await select.selectByVisibleText(posicion);
  }
}

module.exports = { fillPlayerForm };
