// npx ts-node tests/auth/auth.setup.ts
import path from 'path';
import { chromium } from 'playwright';
import { users, urllink,code} from '../../text/test-data';

(async () => {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Listen for the JS prompt triggered by window.prompt
        page.on('dialog', async (dialog) => {
            console.log(`Prompt detected: ${dialog.message()}`);
            await dialog.accept(code.passcode);
        });
  

  await page.goto(`${urllink.dev_frontend}/login`);
  await page.fill('[name="email"]', users.pfunstore_user.email!);
  await page.fill('[name="password"]', users.pfunstore_user.password!);
  await page.click('button:has-text("Log In")');
//   await page.waitForURL(urllink.dev_frontend); 
  await page.waitForLoadState('networkidle');

  const storageStatePath = path.resolve(__dirname, '../../text/storageState.json');
  await context.storageState({ path: storageStatePath });
  await browser.close();
})();
