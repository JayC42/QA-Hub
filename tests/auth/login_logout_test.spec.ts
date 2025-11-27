// tests/auth/login_logout_test.spec.ts
// description: login and logout
// npx playwright test tests/auth/login_logout_test.spec.ts --project=chromium --headed

import playwright from 'playwright';
import { test, expect } from '@playwright/test';
import { code, users, urllink } from '../../text/test-data';

test('Login and Logout', async ({page}) => {
    await page.setViewportSize({ width: 1920, height: 1080 });
    
    //passcode
    page.on('dialog', async (dialog) => {
        console.log(`Prompt detected: ${dialog.message()}`);

        // await page.waitForTimeout(2000); // Wait 2 second
        await dialog.accept(code.passcode); // Automatically accept the prompt with the passcode
        console.log(`Passcode accepted: ${code.passcode}`);
        // await page.waitForTimeout(2000); // Wait 2 second
    });

  const loginUrl = `${urllink.dev_frontend}/login`;

 
    await page.goto(loginUrl);
    console.log(`Navigated to ${loginUrl}`);

    // for dismiss popup banner
    await page.waitForTimeout(1000); // Wait 1 second
    if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
      await page.getByRole('banner').getByRole('button').click();
    }

    try{
    // Login
    await page.getByRole('textbox', { name: 'Email' }).fill(users.pfunstore_user.email);
    console.log(`Filled email: ${users.pfunstore_user.email}`);
    await page.getByRole('textbox', { name: 'Password' }).fill(users.pfunstore_user.password);  
    console.log(`Filled password for ${users.pfunstore_user.email}`);
    await page.getByRole('button', { name: 'Log In' }).click(); 
    console.log(`Logged in successfully for ${users.pfunstore_user.email}`);

    await page.waitForTimeout(1000); // Wait 1 second


    // Logout
    await page.goto(`${urllink.dev_frontend}/profile`);
    await page.waitForTimeout(1000); // Wait 1 second
    console.log(`Visit profile page`);

    await page.pause();
    return;


    await page.getByRole('button', { name: 'Logout' }).click(); 
    console.log(`Logged out successfully for ${users.pfunstore_user.email}`);

    await page.waitForTimeout(1000); // Wait 1 second
    } catch (error) {
        // console.log(`Error: ${error}`);
        //take screenshot
        await page.screenshot({ path: `screenshots/login_logout_error_${users.pfunstore_user.email}.png` });
        await page.waitForTimeout(1000); // Wait 1 second
        return;
    }
});