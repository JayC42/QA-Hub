// tests/signup/signup.spec.ts
// description: bulk sign up
// npx playwright test tests/signup/signup.spec.ts --headed --project=chromium
// npx playwright test tests/signup/signup.spec.ts --project=chromium

import { test, expect } from "@playwright/test";
import fs from "fs";
import path from "path";
import { code, users, urllink } from "../../text/test-data";

// Function to generate a random 11-digit Malaysian phone number
function generateRandomMalaysianPhoneNumber(): string {
  let phoneNumber = "01"; // All Malaysian mobile numbers start with '01'

  // Generate the third digit (common mobile prefixes: 1, 2, 3, 4, 6, 7, 8, 9)
  const thirdDigitOptions = ["1", "2", "3", "4", "6", "7", "8", "9"];
  phoneNumber +=
    thirdDigitOptions[Math.floor(Math.random() * thirdDigitOptions.length)];

  // Generate the remaining 8 digits randomly
  for (let i = 0; i < 8; i++) {
    phoneNumber += Math.floor(Math.random() * 10);
  }

  return phoneNumber;
}

// Declare PHONE_NUMBER using the generated random number
const PHONE_NUMBER = generateRandomMalaysianPhoneNumber();

import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read emails from the file
const emailFilePath = path.resolve(__dirname, "../../text/emails.txt");
const emailList = fs
  .readFileSync(emailFilePath, "utf-8")
  .split("\n")
  .map((email) => email.trim())
  .filter((email) => email.length > 0);

test.describe("Bulk Sign Up Test (using name selectors)", () => {
  for (const email of emailList) {
    test(`Signup with ${email}`, async ({ page }) => {
      // Listen for the JS prompt triggered by window.prompt
      page.on("dialog", async (dialog) => {
        console.log(`Prompt detected: ${dialog.message()}`);
        await dialog.accept(code.passcode);
      });

      // Navigate to the domain — this should trigger the prompt
      await page.goto(`${urllink.dev_frontend}/login`);
      console.log(`Navigated to ${urllink.dev_frontend}/login`);

      // for dismiss popup banner
      await page.waitForTimeout(1000); // Wait 1 second
      if (
        await page
          .getByRole("banner")
          .getByRole("button")
          .isVisible({ timeout: 3000 })
      ) {
        await page.getByRole("banner").getByRole("button").click();
      }

      // Step 1: Click "Sign Up Now"
      await page.locator('a:has-text("Sign up now")').click();
      console.log('Clicked "Sign up now"');

      // Step 2: Fill Display Name (name="name")
      let displayName = email.split("@")[0];

      // Remove symbols, keep only alphanumeric
      displayName = displayName.replace(/[^a-zA-Z0-9]/g, "");

      // Ensure length is between 3 and 20 characters
      if (displayName.length < 3) {
        displayName = displayName.padEnd(3, "x"); // pad with 'x' to reach minimum length
      } else if (displayName.length > 20) {
        displayName = displayName.substring(0, 20); // trim to 20 characters
      }

      // await page.locator('[name="name"]').click();
      // await page.locator('[name="name"]').fill(displayName);
      await page.locator('[name="name"]').type(displayName, { delay: 100 });
      await page.locator('[name="name"]').press("Tab");
      console.log(`Filled display name: ${displayName}`);
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 3: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').type(email, { delay: 100 });
      // await page.locator('[name="email"]').fill(email);
      await page.locator('[name="email"]').press("Tab");
      console.log(`Filled email: ${email}`);
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 4: Fill Password (name="password")
      await page.locator('[name="password"]').click();
      await page
        .locator('[name="password"]')
        .type(users.pfunstore_user.password, { delay: 100 });
      await page.locator('[name="password"]').press("Tab");
      console.log(`Filled password`);
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 5: Fill Confirm Password (name="confirmPassword")
      await page.locator('[name="passwordRepeat"]').click();
      await page
        .locator('[name="passwordRepeat"]')
        .type(users.pfunstore_user.password, { delay: 100 });
      await page.locator('[name="passwordRepeat"]').press("Tab");
      console.log(`Filled confirm password`);
      await page.waitForTimeout(1000); // Wait 1 second

      // Step 6: Fill Referral Code (name="referralCode")
      await page.locator('[name="code"]').click();
      await page.locator('[name="code"]').type(code.referral, { delay: 100 });
      await page.locator('[name="code"]').press("Tab");
      console.log(`Filled referral code: ${code.referral}`);
      await page.waitForTimeout(1000); // Wait 1 second

      // await page.getByRole('checkbox', { name: 'consentPrivacy' }).check();
      // or
      await page.locator('input[name="consentPrivacy"]').check();
      console.log("Checked consentPrivacy checkbox");
      await page.waitForTimeout(1000); // Wait 1 second

      // await page.getByRole('checkbox', { name: 'consentAge' }).check();
      // or
      await page.locator('input[name="consentAge"]').check();
      console.log("Checked consentAge checkbox");
      await page.waitForTimeout(1000); // Wait 1 second

      //pause here
      // await page.pause();

      // Step 7: Click "Next"
      //   await page.getByRole('button', { name: 'Next' }).click();
      await page.locator('button:has-text("next")').click();
      console.log('Clicked "Next" button');
      await page.waitForTimeout(2000); // Wait 2 second

      // Step 8: Fill Phone Number (name="phoneNumber")
      await page.locator('[name="phone"]').type(PHONE_NUMBER, { delay: 100 });
      console.log(`Filled phone number: ${PHONE_NUMBER}`);
      await page.waitForTimeout(2000); // Wait 2 second

      // Step 9: Click "Next"
      await page.getByRole("button", { name: /^next$/i }).click();
      console.log('Clicked "Next" button for phone number');
      await page.waitForTimeout(2000); // Wait 2 second

      // Step 10: Click "Confirm & Sign Up"
      await page.locator('button:has-text("Confirm & Sign Up")').click();
      console.log('Clicked "Confirm & Sign Up" button');
      await page.waitForTimeout(5000); // Wait 2 second
      // await page.pause();

      const goToLoginButton = page.locator('button:has-text("Go to Login")');
      const userExistsMessage = page.locator("text=User Already Exists");
      if (
        (await userExistsMessage.isVisible()) &&
        !(await goToLoginButton.isVisible())
      ) {
        console.log(`Signup failed: User Already Exists for ${email}`);
        await page.screenshot({
          path: `../../screenshots/signup_error_${email}.png`,
        });
      } else if (await goToLoginButton.isVisible()) {
        // Step 11: Click "Go to Login"
        //   await page.getByRole('button', { name: 'Go to Login' }).click();
        await page.locator('button:has-text("Go to Login")').click();
        console.log('Clicked "Go to Login" button');
        await page.waitForTimeout(2000); // Wait 2 second
        console.log(`Signup process completed for ${email}`);
      } else {
        console.log(
          `Signup may have failed for ${email}, "Go to Login" button not found.`
        );
        await page.screenshot({
          path: `../../screenshots/signup_error_${email}.png`,
        });
        return; // Skip to the next email in the loop
      }
    });
  }
});

// Run this test with the command:
// npx playwright test tests/signup/signup.spec.ts --project=chromium --headed
