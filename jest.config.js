module.exports = {
  testEnvironment: "node",
  testMatch: ["**/tests/**/*.test.js"],
  globalSetup: "./tests/globalSetup.js",
  globalTeardown: "./tests/globalTeardown.js",
  maxWorkers: 1,
  testTimeout: 30000,
  reporters: [
    "default",
    [
      "jest-html-reporters",
      {
        publicPath: "./report",
        filename: "index.html",
        pageTitle: "Reporte de Pruebas - Voley App",
        includeConsoleLog: true
      }
    ]
  ]
};
