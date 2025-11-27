// tests/join_pool/login_join_random_pool.spec.ts
// description: login and join random pool
// npx playwright test tests/join_pool/login_join_random_pool.spec.ts --project=chromium --headed

import { test, expect, Page } from "@playwright/test";
import fs from "fs";
import path from "path";
import { code, users, urllink } from "../../text/test-data";

// Read emails from the file
const emailFilePath = path.resolve(__dirname, "../../text/emails.txt");
const emailList = fs
  .readFileSync(emailFilePath, "utf-8")
  .split("\n")
  .map((email) => email.trim())
  .filter((email) => email.length > 0);

// --- HELPER FUNCTION: Random Delay ---
async function randomDelay(page: Page, minSeconds: number, maxSeconds: number) {
  const delay =
    Math.floor(Math.random() * (maxSeconds - minSeconds + 1) + minSeconds) *
    1000; // Convert to milliseconds
  console.log(
    `Waiting randomly for ${delay / 1000} seconds before next step...`
  );
  await page.waitForTimeout(delay); //hide for repeat test
}
// --- END HELPER FUNCTION ---

test.describe.serial("Bulk Login Join Any Pool Test", () => {
  for (const email of emailList) {
    test(`Login with ${email}`, async ({ page }) => {
      // Listen for the JS prompt triggered by window.prompt
      page.on("dialog", async (dialog) => {
        console.log(`Prompt detected: ${dialog.message()}`);
        await dialog.accept(code.passcode);
      });

      // Navigate to the login page
      // Note: Ensure that the URL is correct and accessible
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

      // await page.pause();

      // Step 1: Fill Email (name="email")
      await page.locator('[name="email"]').click();
      await page.locator('[name="email"]').type(email, { delay: 100 });
      await page.locator('[name="email"]').press("Tab");
      await page.waitForTimeout(1000); // Wait 1 second
      console.log(`Filled email: ${email}`);

      // Step 2: Fill Password (name="password")
      await page.locator('[name="password"]').click();
      await page
        .locator('[name="password"]')
        .type(users.pfunstore_user.password, { delay: 100 });
      await page.locator('[name="password"]').press("Tab");
      await page.waitForTimeout(1000); // Wait 1 second
      console.log(`Filled password for ${email}`);

      // Step 3: Click "Login" button
      // await page.getByRole('button', { name: 'Next' }).click();
      await page.getByRole("button", { name: "Log In" }).click();
      await page.waitForTimeout(2000); // Wait 2 second //hide for repeat test
      console.log('Clicked "Log In" button');

      // await page.locator('button:has(svg.tabler-icon-xbox-x)').click();
      // await page.waitForTimeout(2000); // Wait 2 second
      // console.log('Closed any pop-up if present');

      // --- Random delay after button action and loading completion ---
      await randomDelay(page, 0, 10); // Random delay between 0 and 10 seconds here!
      // --- END Random Delay ---

      //go to Pool Page https://development.pfunstore.com/pools
      await page.goto(`${urllink.dev_frontend}/pools`);
      await page.waitForTimeout(5000); // Wait 5 second //hide for repeat test
      console.log(`Navigated to Pools Page: ${urllink.dev_frontend}/pools`);

      // Select all product cards on the page
      const allProductCards = page.locator(
        'div.mantine-Paper-root[style*="cursor: pointer"]'
      );

      // Ensure at least one product card is present and visible
      await expect(allProductCards.first()).toBeVisible({ timeout: 10000 });
      console.log("Product card(s) found on the page.");

      // Get the total number of detected product cards
      const productCardCount = await allProductCards.count();
      console.log(`Total ${productCardCount} product cards detected.`);

      // Determine the maximum index we can click (0-indexed)
      // We want to click between the 1st and 10th card, so index 0 to 9.
      // But also ensure we don't try to click an index that doesn't exist if there are less than 10 cards.
      const maxClickableIndex = Math.min(productCardCount - 1, 9); // Max index is 9 (for 10th card), or actual count - 1

      if (maxClickableIndex < 0) {
        console.error("Error: No product cards found to click.");
        expect(productCardCount).toBeGreaterThan(0); // Fail the test if no cards are found
        return; // Exit the test
      }

      // Generate a random index between 0 and maxClickableIndex
      const randomIndex = Math.floor(Math.random() * (maxClickableIndex + 1)); // +1 because Math.random() is exclusive of 1
      const clickedCardNumber = randomIndex + 1; // For logging, to say 1st, 2nd, etc.

      console.log(
        `Clicking on the randomly selected ${clickedCardNumber}${
          clickedCardNumber === 1
            ? "st"
            : clickedCardNumber === 2
            ? "nd"
            : clickedCardNumber === 3
            ? "rd"
            : "th"
        } product card (index: ${randomIndex})...`
      );

      // Click the randomly selected product card
      await allProductCards.nth(randomIndex).click();
      console.log("Clicked on a product card.");
      await page.waitForTimeout(5000); // Wait 5 seconds after clicking

      // check if Join Pool button is visible
      if (await page.getByRole("button", { name: "Join" }).isVisible()) {
        console.log(`Join Pool button is visible for ${email}`);

        // Step 5: Click "Join Pool"
        try {
          await page.getByRole("button", { name: "Join" }).click();
          await page.waitForTimeout(2000); // Wait 2 second
          console.log('Clicked "Join Pool" button');
        } catch (error) {
          await page.screenshot({
            path: "screenshots/screenshot_error_line129.png",
          });
          console.error('Error clicking "Join Pool" button:', error);
          process.exit(1); // Stop the test
        }

        // Step 6: Insert pfun
        try {
          const pFun = 10; // You can change this value as needed
          await page.locator('[name="pFun"]').fill(`${pFun}`);
          await page.waitForTimeout(2000); // Wait 1 second
          console.log(`Inserted pFun: ${pFun}`);
        } catch (error) {
          await page.screenshot({
            path: "screenshots/screenshot_error_line140.png",
          });
          console.error("Error inserting pFun:", error);
          process.exit(1); // Stop the test
        }

        // Step 7: Click "termsOfService"
        try {
          await page.locator('input[name="termsOfService"]').check();
          await page.waitForTimeout(2000); // Wait 1 second
          console.log('Checked "termsOfService" checkbox');
        } catch (error) {
          await page.screenshot({
            path: "screenshots/screenshot_error_line152.png",
          });
          process.exit(1); // Stop the test
        }

        // Step 8: Click "Join Now"
        try {
          if (
            await page.getByRole("button", { name: "Join Now" }).isVisible()
          ) {
            console.log(`Join Now button is visible for ${email}`);
            try {
              await page.getByRole("button", { name: "Join Now" }).click();
              console.log('Clicked "Join Now" button');
            } catch (error) {
              await page.screenshot({
                path: "screenshots/screenshot_error_line165.png",
              });
              console.error('Error clicking "Join Now" button:', error);
              process.exit(1); // Stop the test
            }
            // Wait for Thank You for Participating, Good Luck! button or announcement video
            try {
              await page
                .getByRole("button", {
                  name: "Thank You for Participating, Good Luck!",
                })
                .waitFor({ state: "visible", timeout: 30000 });
              console.log(
                "Thank You for Participating, Good Luck! button is visible"
              );
              await page
                .getByRole("button", {
                  name: "Thank You for Participating, Good Luck!",
                })
                .click();
              console.log(
                'Clicked "Thank You for Participating, Good Luck!" button'
              );
            } catch {
              // Announcement video is triggered, check if Skip button is visible
              try {
                if (
                  await page
                    .getByRole("button", { name: "Skip" })
                    .isVisible({ timeout: 30000 })
                ) {
                  console.log("Announcement video is visible, skipping...");
                  await page.getByRole("button", { name: "Skip" }).click();
                  console.log('Clicked "Skip" button on video');
                } else {
                  // Gift is no longer available, show error message
                  console.log("Gift is no longer available");
                  await page.screenshot({
                    path: `screenshots/gift_unavailable_${email}_line186.png`,
                  });
                }
              } catch (error) {
                await page.screenshot({
                  path: "screenshots/screenshot_error_line186.png",
                });
                console.error('Error clicking "Skip" button on video:', error);
                process.exit(1); // Stop the test
              }
            }
          } else {
            // Join Now button is not visible, check for error messages
            if (
              await page.getByText("You Do Not Have Enough PFun").isVisible()
            ) {
              console.log(
                `${email} does not have enough pFun to join the pool.`
              );
              await page.screenshot({
                path: `screenshots/join_pool_error_${email}_line192.png`,
              });
            } else if (
              await page.getByText("Exceeds Required PFun").isVisible()
            ) {
              console.log(
                `${email} exceeds the required pFun to join the pool.`
              );
              await page.screenshot({
                path: `screenshots/join_pool_error_${email}_line195.png`,
              });
            } else {
              console.log("Unknown error, unable to join pool");
              await page.screenshot({
                path: `screenshots/join_pool_error_${email}_line199.png`,
              });
            }
          }
        } catch (error) {
          //take screenshot
          await page.screenshot({
            path: `screenshots/join_pool_error_${email}.png`,
          });
          console.error("Error:", error);
          //pause for testing
          await page.pause();
          return; // Skip to the next email in the loop
        }
      } else {
        console.log(
          `This pool is NOT able to Join for ${email}, Stopping Test.`
        );
        //pause for testing
        // await page.pause();
        return; // Skip to the next email in the loop
      }
    });
  }
});

// Run this test with the command:
// npx playwright test tests/general/login_join_random_pool.spec.ts --project=chromium --headed
