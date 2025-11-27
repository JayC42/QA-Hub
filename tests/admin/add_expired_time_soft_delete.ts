// add_expired_time_soft_delete.ts
// Run with:
// npx ts-node tests/admin/add_expired_time_soft_delete.ts


import { chromium, Browser, Page } from 'playwright';
import { code, users, urllink } from '../../text/test-data';

async function runScenario(page: Page) {
  // Listen for window.prompt dialogs
  page.on('dialog', async (dialog) => {
    console.log(`Prompt detected: ${dialog.message()}`);
    await dialog.accept(code.passcode);
  });

  await page.goto(`${urllink.dev_admin}/login`, { timeout: 30000 });
  console.log('Navigated to login page.');

  await page.waitForTimeout(1000);

  await page.getByLabel('電郵 *').fill(users.pfunstore_admin.email);
  await page.getByLabel('密碼 *').fill(users.pfunstore_admin.password);
  console.log('Filled credentials.');

  await page.waitForTimeout(1000);
  await page.getByRole('button', { name: '登錄' }).click();
  console.log('Clicked login, waiting for dashboard...');

  await page.getByRole('button', { name: '禮品' }).click();
  console.log('Navigated to 禮品.');

  await page.waitForSelector('h6:has-text("禮品")', { timeout: 15000 });

  try {
    await page.getByRole('heading', { name: '添加禮品（一）：禮品名稱' })
      .waitFor({ state: 'visible', timeout: 30000 });

    await page.waitForTimeout(1000);

    await page.getByRole('button', { name: '下一步' }).click();
    await page.getByRole('button', { name: '下一步' }).click();

    const removalTime = new Date();
    removalTime.setMinutes(removalTime.getMinutes() + 5);

    const formatted = `${String(removalTime.getDate()).padStart(2, '0')}-${String(removalTime.getMonth() + 1).padStart(2, '0')}-${removalTime.getFullYear()} ${String(removalTime.getHours()).padStart(2, '0')}:${String(removalTime.getMinutes()).padStart(2, '0')}:${String(removalTime.getSeconds()).padStart(2, '0')}`;
    console.log(`移除時間: ${formatted}`);

    await page.getByRole('textbox', { name: '移除時間（可選）' }).fill(formatted);

    await page.getByRole('button', { name: '下一步' }).click();
    await page.getByRole('button', { name: '完成' }).click();

    console.log('Gift flow completed successfully.');
  } catch (err) {
    console.error('Error during scenario:', err);
  }
}

(async () => {
  const browser = await chromium.launch({ headless: false }); // change to true if you don’t want UI
  let counter = 1;

  while (true) {
    console.log(`\n--- Iteration #${counter} ---\n`);
    const context = await browser.newContext();
    const page = await context.newPage();

    await runScenario(page);

    await context.close();
    console.log(`\n--- Finished iteration #${counter} ---\n`);

    counter++;
    await new Promise(r => setTimeout(r, 2000)); // wait 2s before next loop
  }
})();
