// tests/admin/delete_item.ts
// description: delete item
// run with: npx ts-node tests/admin/delete_item.ts

import { chromium, Page } from 'playwright';
import { code, users, urllink } from '../../text/test-data';

async function runScenario(page: Page) {
  // Listen for the JS prompt triggered by window.prompt
  page.on('dialog', async (dialog) => {
    console.log(`Prompt detected: ${dialog.message()}`);
    await dialog.accept(code.passcode);
  });

  await page.goto(`${urllink.dev_admin}/login`, { timeout: 30000 });
  console.log('Navigated to login page.');

  await page.waitForTimeout(1000);

  await page.getByLabel('電郵 *').fill(users.pfunstore_admin.email);
  await page.getByLabel('密碼 *').fill(users.pfunstore_admin.password);
  console.log('Filled in credentials.');

  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: '登錄' }).click();
  console.log('Clicked login button.');
  console.log('Successfully logged in!');

  await page.getByRole('button', { name: '禮品' }).click();
  console.log('Clicked on the "禮品" navigation item.');

  const expectedGiftHeading = '禮品';
  await page.locator('h6', { hasText: expectedGiftHeading }).first().waitFor({ state: 'visible', timeout: 15000 });
  console.log(`Navigated to the ${expectedGiftHeading} Gifts management page.`);

  try {
    // Example action (delete flow)
    await page.getByRole('textbox', { name: "請輸入'delete'以確認刪除" }).fill('delete');
    await page.getByRole('button', { name: '刪除' }).click();
    console.log("Item delete attempted.");
  } catch (e) {
    console.log("Error during delete flow:", e);
  }
}

async function main() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  let counter = 1;
  while (true) {
    console.log(`\n--- Starting iteration #${counter} ---\n`);
    await runScenario(page);
    console.log(`\n--- Finished iteration #${counter} ---\n`);

    counter++;
    await page.waitForTimeout(2000); // short delay between runs
  }

  // If you ever want it to auto-close after loop ends (currently infinite):
  // await browser.close();
}

main().catch((err) => {
  console.error("Fatal error:", err);
  process.exit(1);
});
