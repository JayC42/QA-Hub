// tests/login/openAndLogin.spec.ts
// description: open and login page
// npx playwright test tests/login/openAndLogin.spec.ts --headed --project=chromium

import { test, expect } from '@playwright/test';
import { code, users, urllink } from '../../text/test-data';

test.describe('Login and do manual testing', () => {
  test.setTimeout(1200000);
  test('Open login page and login', async ({ page }) => {      
      // Listen for the JS prompt triggered by window.prompt
      page.on('dialog', async (dialog) => {
          console.log(`Prompt detected: ${dialog.message()}`);
          await dialog.accept(code.passcode);
      });

      // Navigate to the login page
      // Note: Ensure that the URL is correct and accessible
      await page.goto(`${urllink.dev_frontend}/login`);

      // //test screenshot../../screenshots/
      // await page.screenshot({ path: 'screenshots/login_page_screenshot.png' });
      // return;

      // Step 1: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').type(users.pfunstore_user.email, { delay: 100 });
      console.log(`Filled email: ${users.pfunstore_user.email}`);
      await page.locator('[name="email"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second


      // Step 2: Fill Password (name="password")
      await page.locator('[name="password"]').click();
      await page.locator('[name="password"]').type(users.pfunstore_user.password, { delay: 100 });
      console.log(`Filled password`);
      await page.locator('[name="password"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 3: Click "Login" button
      // await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('button', { name: 'Log In' }).click();
      console.log('Clicked "Login" button');
      await page.waitForTimeout(2000); // Wait 2 second

      // 5. PAUSE the test here for manual inspection!
      console.log('\n--- Test Paused ---');
      console.log('You are now logged in and can interact with the application manually.');
      console.log('To resume/end the test, use the Playwright Inspector.');

      //pause
      await page.pause();
      return;
       

    });
  
});

// npx playwright test tests/general/openAndLogin.spec.ts --project=chromium --headed
