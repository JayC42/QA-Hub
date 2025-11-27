// tests/join_pool/manual_join_pool.spec.ts
// description: login and join pool manually
// npx ts-node tests/join_pool/manual_join_pool.ts

import { chromium, Browser, Page } from 'playwright';
import fs from 'fs';
import path from 'path';
import { code, users, urllink } from '../../text/test-data';


async function runScenario(page: Page) {
  // Listen for window.prompt dialogs
  page.on('dialog', async (dialog) => {
    console.log(`Prompt detected: ${dialog.message()}`);
    await dialog.accept(code.passcode);
  });

    // Navigate to the login page
    // Note: Ensure that the URL is correct and accessible
    await page.goto(`${urllink.dev_frontend}/login`);
    console.log(`Navigated to ${urllink.dev_frontend}/login`);


    // for dismiss popup banner
    await page.waitForTimeout(2000); // Wait 1 second
    if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
        await page.getByRole('banner').getByRole('button').click();
    }

    // await page.pause();

    // Step 1: Fill Email (name="email")
    await page.locator('[name="email"]').click();
    await page.locator('[name="email"]').fill(users.pfunstore_user.email);
    await page.locator('[name="email"]').press('Tab');
    await page.waitForTimeout(1000); // Wait 1 second
    console.log(`Filled email: ${users.pfunstore_user.email}`);


    // Step 2: Fill Password (name="password")
    await page.locator('[name="password"]').click();
    await page.locator('[name="password"]').fill(users.pfunstore_user.password);
    await page.locator('[name="password"]').press('Tab');
    await page.waitForTimeout(1000); // Wait 1 second
    console.log(`Filled password for ${users.pfunstore_user.email}`);

    // Step 3: Click "Login" button
    // await page.getByRole('button', { name: 'Next' }).click();
    await page.getByRole('button', { name: 'Log In' }).click();
    await page.waitForTimeout(2000); // Wait 2 second //hide for repeat test
    console.log('Clicked "Log In" button'); 

    // await page.locator('button:has(svg.tabler-icon-xbox-x)').click();
    // await page.waitForTimeout(2000); // Wait 2 second
    // console.log('Closed any pop-up if present');

   
    //go to Pool Page https://development.pfunstore.com/pools
    await page.goto(`${urllink.dev_frontend}/pools`);
    // await page.waitForTimeout(5000); // Wait 5 second //hide for repeat test
    console.log(`Navigated to Pools Page: ${urllink.dev_frontend}/pools`);

    await page.waitForTimeout(10000); // Wait 10 second //hide for repeat test
    // Step 4: Click "Join" button
    // await page.waitForSelector(`'button', { name: 'Join' }`, { timeout: 30000 });
    // console.log(await page.content()); // log the page's HTML
    // console.log(await page.getByRole('button', { name: 'Join' })); // log the button element
    // await page.waitForSelector('button[name="Join"]', { timeout: 30000 });

    try{
    // check if Join Pool button is visible
    if (await page.getByRole('button', { name: 'Join' }).isVisible()) {
        console.log(`Join Pool button is visible for ${users.pfunstore_user.email}`);
    
    // Step 5: Click "Join Pool"
    await page.getByRole('button', { name: 'Join' }).click();
    await page.waitForTimeout(2000); // Wait 2 second
    console.log('Clicked "Join Pool" button');

    // Step 6: Insert pfun
    const pFun = 10; // You can change this value as needed
    await page.locator('[name="pFun"]').fill(`${pFun}`);
    await page.waitForTimeout(2000); // Wait 1 second
    console.log(`Inserted pFun: ${pFun}`);
    
    // Step 7: Click "termsOfService"
    try {
        await page.locator('input[name="termsOfService"]').check();
        await page.waitForTimeout(2000); // Wait 1 second
        console.log('Checked "termsOfService" checkbox');
    } catch (error) {
        await page.screenshot({ path: 'screenshot_error.png' });
        console.error('Error checking "termsOfService" checkbox:', error);
        process.exit(1); // Stop the test
    }
    
    // Step 8: Click "Join Now"
    if (await page.getByRole('button', { name: 'Join Now' }).isVisible()) {
        console.log(`Join Now button is visible for ${users.pfunstore_user.email}`);
        await page.getByRole('button', { name: 'Join Now' }).click();
        console.log('Clicked "Join Now" button');

        // Wait for Thank You for Participating, Good Luck! button or announcement video
        try {
        await page.getByRole('button', { name: 'Thank You for Participating, Good Luck!' }).waitFor({ state: 'visible', timeout: 30000 });
        console.log('Thank You for Participating, Good Luck! button is visible');
        await page.getByRole('button', { name: 'Thank You for Participating, Good Luck!' }).click();
        console.log('Clicked "Thank You for Participating, Good Luck!" button');
        } catch {
        // Announcement video is triggered, check if Skip button is visible
        if (await page.getByRole('button', { name: 'Skip' }).isVisible({timeout: 30000})) {
            console.log('Announcement video is visible, skipping...');
            await page.getByRole('button', { name: 'Skip' }).click();
            console.log('Clicked "Skip" button on video');
        } else {
            // Gift is no longer available, show error message
            console.log('Gift is no longer available');
            await page.screenshot({ path: `screenshots/gift_unavailable_${users.pfunstore_user.email}.png` });
        }
        }
    } else {
        // Join Now button is not visible, check for error messages
        if (await page.getByText('You Do Not Have Enough PFun').isVisible()) {
        console.log(`${users.pfunstore_user.email} does not have enough pFun to join the pool.`);
        await page.screenshot({ path: `screenshots/join_pool_error_${users.pfunstore_user.email}.png` });
        } else if (await page.getByText('Exceeds Required PFun').isVisible()) {
        console.log(`${users.pfunstore_user.email} exceeds the required pFun to join the pool.`);
        await page.screenshot({ path: `screenshots/join_pool_error_${users.pfunstore_user.email}.png` });
        } else {
        console.log('Unknown error, unable to join pool');
        await page.screenshot({ path: `screenshots/join_pool_error_${users.pfunstore_user.email}.png` });
        }
    }
    
    } else {
        console.log(`This pool is NOT able to Join for ${users.pfunstore_user.email}, Stopping Test.`);
        //pause for testing
        // await page.pause();
        return; // Skip to the next email in the loop
    }
} catch (error) {
    return;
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
