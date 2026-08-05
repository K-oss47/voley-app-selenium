const { By, until } = require("selenium-webdriver");

async function login(driver, baseUrl) {
  await driver.get(`${baseUrl}/login`);
  await driver.findElement(By.id("usuario")).sendKeys("admin");
  await driver.findElement(By.id("password")).sendKeys("admin123");
  await driver.findElement(By.id("login-submit")).click();
  await driver.wait(until.urlContains("/players"), 5000);
}

module.exports = { login };
