const puppeteer = require('puppeteer');
(async () => {
  const browser = await puppeteer.launch();
  const page = await browser.newPage();
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  await page.goto('http://localhost:5173/playground.html');
  await page.waitForTimeout(2000);
  await page.click('jedify-button[variant="default"]');
  await page.waitForTimeout(1000);
  await browser.close();
})();
