const { By, until } = require("selenium-webdriver");
const { pace } = require("./pace");

async function login(driver, baseUrl) {
  await driver.get(`${baseUrl}/login`);
  await driver.findElement(By.id("usuario")).sendKeys("admin");
  await pace(driver);
  await driver.findElement(By.id("password")).sendKeys("admin123");
  await pace(driver);
  await driver.findElement(By.id("login-submit")).click();
  await driver.wait(until.urlContains("/players"), 5000);
  await pace(driver);
}

module.exports = { login };
