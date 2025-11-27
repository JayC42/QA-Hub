// tests/join_pool/login_join_specific_pool.spec.ts
// description: login and join specific pool
// npx playwright test tests/join_pool/login_join_specific_pool.spec.ts  --project=chromium --headed

import { test, expect, Page } from "@playwright/test";
import fs from "fs";
import path from "path";
import { code, users, pool, urllink } from "../../text/test-data";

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
  await page.waitForTimeout(delay);
}
// --- END HELPER FUNCTION ---

test.describe("General Test Bulk Login Join Specific Pool Test", () => {
  for (const email of emailList) {
    test(`Join Pool Test with ${email}`, async ({ page }) => {
      // Listen for the JS prompt triggered by window.prompt
      page.on("dialog", async (dialog) => {
        console.log(`Prompt detected: ${dialog.message()}`);
        await dialog.accept(code.passcode);
      });

      // Navigate to the login page
      // Note: Ensure that the URL is correct and accessible
      await page.goto(urllink.dev_frontend + "/login");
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
      await page.waitForTimeout(2000); // Wait 2 second
      console.log('Clicked "Log In" button');

      // await page.locator('button:has(svg.tabler-icon-xbox-x)').click();
      // await page.waitForTimeout(2000); // Wait 2 second
      // console.log('Closed any pop-up if present');

      // --- Random delay after button action and loading completion ---
      // await randomDelay(page, 0, 10); // Random delay between 0 and 10 seconds here!
      // --- END Random Delay ---

      // Step 4: Go to Pool Page Cookie999
      await page.goto(`${urllink.dev_frontend}/pools/${pool.poolid}`);
      // await page.getByText('Cookie999').click();
      await page.waitForTimeout(2000); // Wait 2 second
      console.log(
        `Navigated to Pool Page: ` +
          `${urllink.dev_frontend}/pools/${pool.poolid}`
      );

      // try catch Join Pool
      try {
        // check if Join Pool button is visible
        if (await page.getByRole("button", { name: "Join" }).isVisible()) {
          console.log(`Join Pool button is visible for ${email}`);

          // Step 5: Click "Join Pool"
          await page.getByRole("button", { name: "Join" }).click();
          await page.waitForTimeout(2000); // Wait 2 second
          console.log('Clicked "Join Pool" button');

          // Step 6: Insert pfun
          await page.locator('[name="pFun"]').fill(`${pool.pFunToJoin}`); // Use the pFunToJoin from test-data.ts
          await page.waitForTimeout(2000); // Wait 1 second
          console.log(`Inserted pFun: ${pool.pFunToJoin}`);

          // Step 7: Click "termsOfService"
          if (await page.locator('input[name="termsOfService"]').isVisible()) {
            await page.locator('input[name="termsOfService"]').check();
            await page.waitForTimeout(2000); // Wait 1 second
            console.log('Checked "termsOfService" checkbox');
          } else {
            console.log("termsOfService checkbox is not visible");
            //take screenshot
            await page.screenshot({
              path: `screenshots/termsOfService_not_visible_${email}.png`,
            });
          }

          // --- Random delay after button action and loading completion ---
          await randomDelay(page, 0, 10); // Random delay between 0 and 10 seconds here!
          // --- END Random Delay ---

          // Step 8: Click "Join Now"
          await page.getByRole("button", { name: "Join Now" }).click();
          console.log('Clicked "Join Now" button');
          console.log(
            "Waiting 2 seconds to see if announcement video appears..."
          );
          await page.waitForTimeout(2000); // Wait 2 second to see if triggered announcement video

          //check if have animation video show up
          if (
            await page
              .locator(
                "div:nth-child(4) > div > .m_9df02822 > .mantine-Modal-overlay"
              )
              .isVisible()
          ) {
            console.log(
              "Winner Announcement video is visible, waiting for it to finish..."
            );
            //wait for video to finish by checking if the Skip button is visible
            if (
              await page
                .getByRole("button", { name: "Skip" })
                .nth(1)
                .isVisible()
            ) {
              await page.getByRole("button", { name: "Skip" }).nth(1).click();
              console.log('Clicked "Skip" button on video');
              await page.waitForTimeout(2000); // Wait 2 second
            }
          } else {
            console.log("No Winner Announcement video detected, proceeding...");
          }

          // check if Thank You for Participating, Good Luck! button is visible
          if (
            await page
              .getByRole("button", {
                name: "Thank You for Participating, Good Luck!",
              })
              .isVisible()
          ) {
            // Step 9: Click "Thank You for Participating, Good Luck!"
            await page
              .getByRole("button", {
                name: "Thank You for Participating, Good Luck!",
              })
              .click();
            await page.waitForTimeout(2000); // Wait 2 second
            console.log(
              'Clicked "Thank You for Participating, Good Luck!" button'
            );
            console.log(`${email} joined the pool successfully`);
          } else {
            console.log(
              `${email} did not join the pool successfully or the button is not visible`
            );

            //wait for 2 seconds
            await page.waitForTimeout(2000); // Wait 2 second

            //click join button again to see if have text getByText('You Do Not Have Enough PFun') or getByText('Exceeds Required PFun')
            if (await page.getByRole("button", { name: "Join" }).isVisible()) {
              await page.getByRole("button", { name: "Join" }).click();
              await page.waitForTimeout(2000); // Wait 2 second
              console.log(
                'Clicked "Join Pool" button again to check for errors'
              );

              //take screenshot for debugging

              //case for not enough pFun or exceed required pFun

              if (
                await page.getByText("You Do Not Have Enough PFun").isVisible()
              ) {
                // await page.screenshot({ path: `join_pool_error_${email}.png` });
                console.log(
                  `${email} does not have enough pFun to join the pool.`
                );
              } else if (
                await page.getByText("Exceeds Required PFun").isVisible()
              ) {
                // await page.screenshot({ path: `join_pool_error_${email}.png` });
                console.log(
                  `${email} exceeds the required pFun to join the pool.`
                );
              } else if (
                await page
                  .locator(
                    "div:nth-child(4) > div > .m_9df02822 > .mantine-Modal-overlay"
                  )
                  .isVisible()
              ) {
                // await page.screenshot({ path: `join_pool_error_${email}.png` });
                console.log(
                  `Announcement video triggered before joining for ${email}`
                );
              } else {
                await page.screenshot({ path: `join_pool_error_${email}.png` });
                console.log(
                  `Could not determine why ${email} did not join the pool.`
                );
              }
              //pause for testing
              // await page.pause();
              return; // Skip to the next email in the loop
            }
          }
        } else {
          await page.screenshot({
            path: `screenshots/join_pool_error_${email}.png`,
          });
          console.log(
            `This pool is NOT able to Join for ${email}, Stopping Test.`
          );
          //pause for testing
          await page.pause();
          return; // Skip to the next email in the loop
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
    });
  }
});

// Run this test with the command:
// npx playwright test tests/general/login_join_specific_pool.spec.ts --project=chromium --headed
