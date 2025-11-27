// tests/login/passcode.spec.ts
// description: passcode prompt
// npx playwright test tests/login/passcode.spec.ts --headed --project=chromium

// This playwright test script listens for a JavaScript prompt dialog and automatically accepts it with the specified passcode.
// Make sure to replace the `PASSCODE` variable with the actual passcode you want to use.
// 

import { test, expect } from '@playwright/test';
import { code, urllink } from '../../text/test-data';

test('Handle Passcode Prompt', async ({ page }) => {
    // Listen for the JS prompt triggered by window.prompt
    page.on('dialog', async (dialog) => {
        console.log(`Prompt detected: ${dialog.message()}`);
        await dialog.accept(code.passcode); // Automatically accept the prompt with the passcode
    });

    // Navigate to the domain — this should trigger the prompt
    await page.goto(urllink.dev_frontend);

    // Optional: Confirm that the prompt was bypassed
    await expect(page).not.toHaveURL('https://www.youtube.com/watch?v=dQw4w9WgXcQ'); // lol
    
    // Go to next page or perform further actions
    await page.goto(`${urllink.dev_frontend}/login`); // Replace with actual next page URL

    //pause for manual inspection if needed
    await page.pause();
});

// To run this test, use the command:
// npx playwright test tests/general/passcode.spec.ts --project=chromium --headed

