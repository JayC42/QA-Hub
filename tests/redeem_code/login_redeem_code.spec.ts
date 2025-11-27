// tests/redeem_code/login_redeem_code.spec.ts
// description: login and redeem non-reusable code
// npx playwright test tests/redeem_code/login_redeem_code.spec.ts  --project=chromium --headed --debug

import { test, expect } from '@playwright/test';
import fs from 'fs';
import path from 'path';
import { code, users, urllink } from '../../text/test-data';

// Read emails from the file
const emailFilePath = path.resolve(__dirname, '../../text/emails.txt');
const emailList = fs.readFileSync(emailFilePath, 'utf-8')
  .split('\n')
  .map(email => email.trim())
  .filter(email => email.length > 0);

// --- Read Redeem Codes from codes.txt ---
const codeFilePath = path.resolve(__dirname, '../../text/codes.txt');
const rawCodes = fs.readFileSync(codeFilePath, 'utf-8');
// const codeList = fs.readFileSync(codeFilePath, 'utf-8')
//   .split(',') // Codes are separated by comma
//   .map(codeStr => codeStr.trim())
//   .filter(codeStr => codeStr.length > 0);

// Accept comma or newline separated codes
const codeList = rawCodes
  .split(/[,|\n]/)
  .map(codeStr => codeStr.trim())
  .filter(codeStr => codeStr.length > 0);

// Fisher–Yates shuffle
function shuffleArray<T>(arr: T[]) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Shared randomized pool of codes (pop from this as we attempt)
let remainingCodes = shuffleArray(codeList);

test.describe('Bulk Non-Reusable Redeem Code Redemption Test (randomized)', () => {
  test.setTimeout(1200000);
  for (const email of emailList) {
    test(`Signup and attempt redeem for ${email}`, async ({ page }) => {
      
      // Listen for the JS prompt triggered by window.prompt
      page.on('dialog', async (dialog) => {
          console.log(`Prompt detected: ${dialog.message()}`);
          await dialog.accept(code.passcode);
      });

      // Navigate to the login page
      // Note: Ensure that the URL is correct and accessible
      await page.goto(`${urllink.dev_frontend}/login`);

      // for dismiss popup banner
      await page.waitForTimeout(1000); // Wait 1 second
    if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
      await page.getByRole('banner').getByRole('button').click();
    }

      // Step 1: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').type(email, { delay: 100 });
      console.log(`Filled email: ${email}`);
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
      await page.waitForTimeout(5000); // Wait 5 second
      
      // Step 4: Go to Redeem Code Page
      await page.goto(`${urllink.dev_frontend}/redeemCodes`);
      await page.waitForTimeout(2000); // Wait 2 second
      console.log(`Navigated to ${urllink.dev_frontend}/redeemCodes`);

      // Initialize a flag to track if any code was redeemed successfully
      let codeRedeemedSuccessfully = false; // Flag to track if any code was redeemed

      // Keep trying until we redeem successfully or the pool is exhausted
      while (!codeRedeemedSuccessfully && remainingCodes.length > 0) {
      await page.goto(`${urllink.dev_frontend}/redeemCodes`);

        const currentCode = remainingCodes.pop() as string; // pop from randomized pool
        console.log(`Attempting to redeem code: ${currentCode} (remaining: ${remainingCodes.length})`);


      ///////
      // for (const currentCode of codeList) {
      //   console.log(`Attempting to redeem code: ${currentCode}`);

        // Step 5: Fill in the code
        await page.waitForTimeout(1000); // Wait 1 second
        await page.locator('[name="code"]').fill(''); // Clear the field first for re-attempts
        await page.waitForTimeout(1000); // Wait 1 second
        await page.locator('[name="code"]').type(currentCode, { delay: 100 });
        console.log(`Filled code: ${currentCode}`);
        await page.waitForTimeout(3000); // Wait 3 second

        const redeemButtonLocator = page.locator('button.mantine-Button-root:has-text("Redeem")');
        // Step 6: Click "Redeem" button
        //try catch check if redeem button is visible
        try {
          await expect(redeemButtonLocator).toBeVisible();
          await redeemButtonLocator.click({timeout: 5000});
          await page.waitForTimeout(5000);
          console.log('Clicked "Redeem" button');
        } catch (error) {
          console.log(`Error: Redeem button not visible. Code ${currentCode}. ${email} test is Stopping.`);
          //screenshot
          await page.screenshot({ path: `screenshots/redeem_button_not_visible_${email}_${currentCode}.png` });
          return; // Move to the next code if the button is not visible
        }

        // Adjust the timeout if your loading typically takes longer.
        try {
          await expect(redeemButtonLocator).not.toBeDisabled({ timeout: 10000 }); // Wait up to 10 seconds for loading to finish
          console.log('Redeem button loading completed.');
        } catch (error) {
          console.log(`Error: Redeem button remained disabled or loading indicator persisted for too long after click. Code ${currentCode}. Moving to next code.`);
          continue; // Move to the next code if loading itself timed out
        }

        // Check for used-message (English / Chinese) or for success indicator
        const usedENVisible = await page.getByText('This redeem code has already').isVisible().catch(() => false);
        const usedCNVisible = await page.getByText('此兑换码已被使用').isVisible().catch(() => false);
        const usedTCVisible = await page.getByText('此兌換碼已被使用').isVisible().catch(() => false);
        const doneENVisible = await page.locator('text=Done').isVisible().catch(() => false);
        const doneCNVisible = await page.getByRole('button', { name: '完成' }).isVisible().catch(() => false);

        // Evaluate the result of the redemption attempt
        if (usedENVisible || usedCNVisible || usedTCVisible) {
          console.log(`Code ${currentCode} is already used or not successful for ${email}. Continuing with next random code...`);
          // continue to next code (the loop pops next one)
        } else {

        // If no error message, assume success (e.g., 'Done' button should be visible)
          console.log(`Success: Redeem code ${currentCode} used successfully for ${email}!`);
          codeRedeemedSuccessfully = true;

          // Step 7: Click "Done" (this should appear on successful redemption)
          const doneButton = page.locator('text=Done'); // More robust locator for 'Done'
          await expect(doneButton).toBeVisible(); // Ensure it's visible before clicking
          await doneButton.click();
          // Or a more specific wait: await expect(doneButton).not.toBeVisible();

          break; // Exit the inner loop, as we've successfully redeemed a code
        }
      } // End while

      if (!codeRedeemedSuccessfully) {
        console.log(`Final Result: All provided redeem codes were already used or failed for ${email}. This test will now fail.`);
        // Explicitly fail the test if no code was successfully redeemed after all attempts
        expect(codeRedeemedSuccessfully).toBe(true);
      } else {
        console.log(`Finished redemption process for ${email}. Test passed.`);
        expect(codeRedeemedSuccessfully).toBe(true);
        // Step 7: Click "Done"
        await page.click('text=Done', { force: true });
        console.log('Clicked "Done" button');
        await page.waitForTimeout(5000); // Wait 5 second
      }
    });
  }
});

// Run this test with the command:
// npx playwright test tests/general/login_redeem_code.spec.ts --project=chromium --headed