const { defineConfig } = require("@playwright/test");
module.exports = defineConfig({
  testDir: "tests",
  workers: 1,
  use: {
    baseURL: "http://127.0.0.1:3214",
    channel: process.env.CHROME_CHANNEL || undefined,
  },
  webServer: {
    command: "npm run start -- -p 3214",
    url: "http://127.0.0.1:3214",
    reuseExistingServer: true,
  },
  projects: [
    { name: "desktop", use: { viewport: { width: 1440, height: 960 } } },
    { name: "mobile", use: { viewport: { width: 375, height: 812 } } },
  ],
});
