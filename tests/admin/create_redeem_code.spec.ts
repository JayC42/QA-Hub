// tests/admin/create_redeem_code.spec.ts
// description: create redeem code
// npx playwright test tests/admin/create_redeem_code.spec.ts --project=chromium --headed

import { test, expect } from '@playwright/test';
import { code, users, urllink, redeemCodeForm} from '../../text/test-data';


test('Admin account create redeem code', async ({ page }, testInfo ) => {
    test.setTimeout(120000);
    const projectName = testInfo.project.name;

    // Listen for the JS prompt triggered by window.prompt
    page.on('dialog', async (dialog) => {
          console.log(`Prompt detected: ${dialog.message()}`);
          await dialog.accept(code.passcode); // Automatically accept the prompt with the passcode
      });

    // Navigate to the domain — this should trigger the prompt
    await page.goto(urllink.dev_redeem);
    console.log('Navigated to redeem site, loading to login page');

      // Step 1: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').fill(users.pfunstore_admin.email);
      console.log('Filled in admin email');
      await page.locator('[name="email"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second


      // Step 2: Fill Password (name="password")
      await page.locator('[name="password"]').click();
      await page.locator('[name="password"]').fill(users.pfunstore_admin.password);
      console.log('Filled in admin password');
      await page.locator('[name="password"]').press('Tab');
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 3: Click "Login" button
      // await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole('button', { name: 'Login' }).click();
      console.log('Clicked Login button, waiting for navigation to redeem code page');
      await page.waitForTimeout(1000); // Wait 1 second

      console.log('Login successful, proceeding to redeem code page');
      
      // Redeem code form
      const today = new Date();
      const dateString = today.toLocaleDateString('en-GB'); // e.g., "05/09/2025"

      // Generate a cleaner timestamp for the automation tag
      const timestamp = today.toLocaleString('en-GB', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      });
      const cleanTimestamp = timestamp.replace(/[\/, :]/g, '');

      // Randomly decide which title to use
      const randomNumber = Math.random(); // Gives a number between 0 (inclusive) and 1 (exclusive)
      let title: string;

      if (randomNumber < 0.5) {
        title = `Redeem Code Created by Automation ${cleanTimestamp}`;
      } else {
        title = `Automation Code Creation ${dateString}`;
      }

      console.log(`Filling in redeem code title/description: ${title}`);
      await page
        .getByPlaceholder('Company Anniversary, Lucky Draw Event...')
        .fill(`${title}`);
      console.log('Filled title/description');
      await page.waitForTimeout(1000); // Wait 1 seconds
        
      // if numberOfCopies have value, fill it, else default is 50
      if (redeemCodeForm.numberOfCopies && redeemCodeForm.numberOfCopies > 0) {
        await page.getByPlaceholder('200').fill(redeemCodeForm.numberOfCopies.toString());
        console.log(`Filled number of copies: ${redeemCodeForm.numberOfCopies}`);
      } else {
      console.log('Using default number of copies of 50');
      }
      await page.waitForTimeout(2000); // Wait 1 second

      //if pFunPerCopy have value, fill it, else default is 10
      if (redeemCodeForm.pfunPerCopy && redeemCodeForm.pfunPerCopy > 0) {
        await page.getByPlaceholder('50').fill(redeemCodeForm.pfunPerCopy.toString());
        console.log(`Filled pFun per copy: ${redeemCodeForm.pfunPerCopy}`);
      } else {
      console.log('Using default pFun per copy of 10');
      }
      await page.waitForTimeout(2000); // Wait 1 second

      // Configure Resuable or Non-Reusable Settings
      console.log('Configuring Reusable or Non-Reusable settings');
      // Toggle reusable switch if needed     
      if (redeemCodeForm.reusable===true) {
      // Check if want to create Reusable codes
      const myCheckbox = page.locator('label').filter({ hasText: 'Create Many Non-Reusable Codes' }).locator('span').first();
      await myCheckbox.click({ force: true });     
      await page.waitForTimeout(1000); // Wait 1 second
      console.log('Checked to create Reusable codes');
      
      if (redeemCodeForm.setsuffix===true){
      //check if have suffix length to set
        if (redeemCodeForm.suffixlength && redeemCodeForm.suffixlength > 0) {
          console.log(`Setting suffix length to ${redeemCodeForm.suffixlength}`);
          const suffixInput = page.locator('div').filter({ hasText: /^Suffix \(optional\):Random's Length:$/ }).getByLabel('Random\'s Length:');
          await suffixInput.click();
          await suffixInput.fill(redeemCodeForm.suffixlength.toString());
          console.log('Filled suffix length');
          await page.waitForTimeout(1000); // Wait 1 second
          
        } else {
          //default is 6
          console.log('Using default suffix length of 6');
        }

        // Click suffix dice icon to generate random suffix
          const suffixDice = page.locator('div').filter({ hasText: /^Suffix \(optional\):$/ }).getByRole('button');
          await suffixDice.click();
          console.log('Clicked to generate random suffix');
          await page.waitForTimeout(1000); // Wait 1 second
      }
                  
      }
      else {
        // Check if want to create Non-Reusable codes
        console.log('Checked to create Non-Reusable codes');
               
      }      
    //check if have prefix length to set
        if (redeemCodeForm.prefixlength && redeemCodeForm.prefixlength > 0) {
          console.log(`Setting prefix length to ${redeemCodeForm.prefixlength}`);
          const prefixInput = page.locator('div').filter({ hasText: /^Prefix:Random's Length:$/ }).getByLabel('Random\'s Length:');
          await prefixInput.click();
          await prefixInput.fill(redeemCodeForm.prefixlength.toString());
          console.log('Filled prefix length');
          await page.waitForTimeout(1000); // Wait 1 second
        } else {
          //default is 6
          console.log('Using default prefix length of 6');
        }  

      await page.waitForTimeout(1000); // Wait 1 second

      // Click prefix dice icon to generate random prefix
      const numberInput = page.locator('div').filter({ hasText: /^Prefix:$/ }).getByRole('button');
      await numberInput.click();
      console.log('Clicked to generate random prefix');
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 4: Click "Create" button
      await page.getByRole('button', { name: 'Generate Code' }).click();
      console.log('Redeem code created successfully');
      await page.waitForTimeout(1000); // Wait 1 second

      // click to view code history getByRole('tab', { name: 'History' })
      await page.getByRole('tab', { name: 'active' }).click();
      console.log('Navigated to Active tab to view created codes');
      await page.waitForTimeout(1000); // Wait 1 second

      // remain this page for user to manually copy the codes from history
      console.log('Test completed, please manually copy the codes from history if needed.');
      console.log('You can close the browser when done.');
      console.log('Test project name:', projectName);
      
      //pause
      // await page.waitForEvent('close');      
      await page.pause();
      return;

    });


// Run this test with the command:
// npx playwright test tests/admin/create_redeem_code.spec.ts --project=chromium --headed