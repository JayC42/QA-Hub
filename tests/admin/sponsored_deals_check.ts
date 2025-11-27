// tests/admin/sponsored_deals_check.ts
// description: check sponsored deals
// npx ts-node tests/admin/sponsored_deals_check.ts

import { chromium } from 'playwright';
import { users, urllink } from '../../text/test-data';

async function run() {
  const browser = await chromium.launch({ headless: false }); // headless:false = show browser
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto(`${urllink.dev_redeem}/login`);
  await page.getByRole('textbox', { name: 'Email:' }).fill(users.pfunstore_admin.email);
  await page.getByRole('textbox', { name: 'Password:' }).fill(users.pfunstore_admin.password);
  await page.getByRole('button', { name: 'Login' }).click();
  await page.waitForLoadState('networkidle');
  await page.waitForTimeout(1000);
  await page.getByRole('link', { name: 'Gift' }).click();

  // pause for manual action
  console.log(`🔹 Manually change gift sponsored or deals status to continue...`);
  await page.pause();

  // you can choose to keep browser open or close after pause
  // await browser.close();
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
