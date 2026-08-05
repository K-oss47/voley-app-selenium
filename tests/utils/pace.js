async function pace(driver) {
  const delay = Number(process.env.SLOWMO || 0);
  if (delay > 0) {
    await driver.sleep(delay);
  }
}

module.exports = { pace };
