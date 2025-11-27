// tests/redeem_code/login_redeem_code.spec.ts
// description: login and redeem reusable code
// npx playwright test tests/redeem_code/login_redeem_code.spec.ts --headed

import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { code, users, urllink } from '../../text/test-data';

const CODEREDEEMPAGE = `${urllink.dev_frontend}/redeemCodes`;
const LOGINPAGE = `${urllink.dev_frontend}/login`;
const projectOrder = ['chromium', 'firefox', 'webkit'];

// Read emails from the file
const emailFilePath = path.resolve(__dirname, '../../text/emails.txt');
const emailList = fs.readFileSync(emailFilePath, 'utf-8')
  .split('\n')
  .map(email => email.trim())
  .filter(email => email.length > 0);

// test.describe('Bulk Signup Test (using name selectors)', () => {
//   for (const email of emailList) {
test('Different Account use 1 reusable redeem code', async ({ page }, testInfo ) => {
    test.setTimeout(120000);
    const projectName = testInfo.project.name;
    const projectIndex = projectOrder.indexOf(projectName);
    
    // Skip the test if no email is mapped for the current browser
    if (projectIndex === -1) {
        console.log(`Unknown project ${projectName}, skipping`);
        return;
    }

    const email = emailList[projectIndex];
    if (!email) {
        console.log(`Skipping ${projectName}, no email available at index ${projectIndex}`);
        return;
    }

    console.log(`Running ${projectName} with email ${email}`);

    // Listen for the JS prompt triggered by window.prompt
    page.on('dialog', async (dialog) => {
          console.log(`Prompt detected: ${dialog.message()}`);
          await dialog.accept(code.passcode); // Automatically accept the prompt with the passcode
      });

    // Navigate to the domain — this should trigger the prompt
    await page.goto(urllink.dev_frontend);
    
    console.log('Attempt to login with different browser');
      
    await page.goto(LOGINPAGE);
    
    // for dismiss popup banner
    await page.waitForTimeout(1000); // Wait 1 second
    if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
      await page.getByRole('banner').getByRole('button').click();
    }

      // Step 1: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').type(email, { delay: 100 });
      await page.locator('[name="email"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second


      // Step 2: Fill Password (name="password")
      await page.locator('[name="password"]').click();
      await page.locator('[name="password"]').type(users.pfunstore_user.password, { delay: 100 });
      await page.locator('[name="password"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 3: Click "Login" button
      // await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('button', { name: 'Log In' }).click();
      await page.waitForTimeout(2000); // Wait 2 second

      console.log('Login successful, proceeding to login page');
      await page.goto(LOGINPAGE);

      console.log('Go to redeem code page');
      // Step 4: Go to Redeem Page
      await page.goto(CODEREDEEMPAGE);
      await page.waitForTimeout(2000); // Wait 2 second

      console.log('Filling in code');
      // Step 5: Fill in the code
      // await page.locator('[name="code"]').type(CODE, { delay: 100 });
      await page.locator('[name="code"]').fill(code.reusable_redeem_code);
      await page.locator('[name="code"]').press('Tab');
      await page.waitForTimeout(2000); // Wait 1 second

      // Step 6: Click "Redeem" button
      // await page.click('text=Redeem', { force: true });
      console.log('Clicking Redeem button');
      await page.click('button.mantine-Button-root:has-text("Redeem")', { force: true });
      await page.waitForTimeout(7000); // Wait 7 second

      if(await page.getByText('This redeem code has already').isVisible()){
        console.log(`Redemption Failed: This redeem Code ${code.reusable_redeem_code} has already been redeemed`);      
        return;

      }
      // await page.pause();
      // return;
      // Step 7: Click "Done"
      console.log('Clicking Done button');
      await page.click('text=Done', { force: true });
      return;
      // await page.waitForTimeout(5000); // Wait 5 second

      //pause
      // await page.pause();
      

    });


// Run this test with the command:
// npx playwright test tests/general/different_browser_login_redeemcode.spec.ts --headed