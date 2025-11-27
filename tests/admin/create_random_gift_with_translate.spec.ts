// tests/admin/create_random_gift_with_translate.spec.ts
// description: create ramdom gift
// npx playwright test tests/admin/create_random_gift_with_translate.spec.ts --project=chromium --headed
// npx playwright test tests/admin/create_random_gift_with_translate.spec.ts --headed --project=chromium
// --------------------------------------
//// if random gift is not working, run:
//// tsc tests/utils/giftDataGenerator.ts && node tests/utils/giftDataGenerator.js
//// and test in
//// npx ts-node tests/scripts/generateNewGiftDataFile.ts
// --------------------------------------

import { test, expect } from "@playwright/test";
import * as path from "path";
import * as fs from "fs/promises";
import * as os from "os"; // To get temporary directory
import fetch from "node-fetch";
import { randomUUID } from "crypto"; // To generate a unique filename
const { generateDynamicGiftFields } = require("../utils/giftDataGenerator");
const NEW_GIFT_DATA_PATH = path.resolve(__dirname, "../../text/newgift.txt");
import { code, users, products, urllink } from "../../text/test-data";

// async function translateText(text: string, targetLang: string) {
//   const res = await fetch("https://libretranslate.de/translate", {
//     method: "POST",
//     headers: { "Content-Type": "application/json" },
//     body: JSON.stringify({
//       q: text,
//       source: "en",      // or "auto"
//       target: targetLang // "zh" (Simplified), "zh-TW" (Traditional), "ms" (Malay)
//     })
//   });
//   const data = await res.json() as { [key: string]: string };
//   return data.translatedText;
// }

// Declare a variable to store the path of the downloaded test image
// It will be set in beforeAll and used in the test.
let dynamicTestImagePath: string;

// Helper function to parse key-value lines from a string
function parseKeyValueData(dataString: string): { [key: string]: string } {
  const data: { [key: string]: string } = {};
  dataString.split("\n").forEach((line) => {
    const trimmedLine = line.trim();
    if (trimmedLine) {
      const parts = trimmedLine.split(/:(.*)/s); // Splits on first colon only
      if (parts.length >= 2) {
        const key = parts[0].trim();
        const value = parts[1].trim();
        data[key] = value;
      }
    }
  });
  return data;
}

// Helper function to format key-value pairs back to text
function formatDataToText(data: { [key: string]: string }): string {
  let formattedText = "";
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const value = data[key];
      if (key === "Description") {
        formattedText += `${key}: ${value.trim()}\n`;
      } else {
        formattedText += `${key}: ${value}\n`;
      }
    }
  }
  return formattedText.trim();
}

// test.use({
//   ignoreHTTPSErrors: true, // 👈 allows bypassing SSL errors
// });

test.describe("Admin Random Gift Creation Test", () => {
  let giftData: { [key: string]: string } = {}; // Changed to an object to store parsed data

  test.beforeAll(async () => {
    // 1. Read static/template gift data from newgift.txt first
    try {
      // const rawGiftDataContent = await fs.readFile(
      //   '../utils/giftDataGenerator',
      //   'utf-8',
      // );
      const rawGiftDataContent = await fs.readFile(NEW_GIFT_DATA_PATH, "utf-8");
      giftData = parseKeyValueData(rawGiftDataContent); // Initial population with static data
      // console.log(`Initial static gift data loaded from newgift.txt: ${giftData}`);
      console.log(
        "Initial static gift data loaded from newgift.txt: " +
          JSON.stringify(giftData, null, 2)
      );
    } catch (error: unknown) {
      // If newgift.txt doesn't exist or errors, provide default fixed values to continue
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        (error as { code: string }).code === "ENOENT"
      ) {
        // console.warn(`Warning: ${'../utils/giftDataGenerator'} not found. Using default fixed values.`);
        console.warn(
          `Warning: ../utils/giftDataGenerator not found. Using default fixed values.`
        );
        giftData = {
          // 'Category': '家居生活',
          PoolQuota: "10",
          Times: "500",
          AutoSelectWinner: "true",
          WinnerSelectionTime: "0",
        };
      } else {
        console.error(
          `CRITICAL ERROR: Failed to read newgift.txt for initial template:`,
          error
        );
        throw error;
      }
    }

    // 2. Generate the dynamic fields (GiftBrand, GiftModel, Description)
    const dynamicFields = await generateDynamicGiftFields(); // Call the utility function
    console.log("Dynamically generated fields: ", dynamicFields["GiftBrand"]);

    // 3. Merge dynamic fields into giftData (overwriting specific keys from newgift.txt)
    Object.assign(giftData, dynamicFields); // Dynamic fields will override template fields

    const finalGiftData: { [key: string]: string } = {
      ...giftData,
      ...dynamicFields,
    };
    console.log("Merged gift data for this test run");

    const formattedOutput = formatDataToText(finalGiftData);
    console.log(
      "Formatted output for newgift.txt:\n---\n",
      formattedOutput,
      "\n---"
    );

    try {
      console.log(`Attempting to write to ${NEW_GIFT_DATA_PATH}...`);
      const dir = path.dirname(NEW_GIFT_DATA_PATH);
      console.log(`Checking if directory exists: ${dir}`);
      await fs.mkdir(dir, { recursive: true });
      console.log(`Directory confirmed/created: ${dir}`);

      await fs.writeFile(NEW_GIFT_DATA_PATH, formattedOutput, "utf-8");
      console.log("Successfully wrote newgift.txt!");
    } catch (error: unknown) {
      console.error(
        "Error: CRITICAL ERROR: Failed to write to newgift.txt:",
        error
      );
      throw error;
    }
    console.log("Finished newgift.txt generation script successfully ---");
    // --- END AUTOMATIC DATA GENERATION AND MERGE ---

    // --- NEW: Download a random image for the test ---
    try {
      // Generate a unique temporary filename
      const tempDir = os.tmpdir();
      const filename = `random_gift_image_${randomUUID()}.jpg`;
      dynamicTestImagePath = path.join(tempDir, filename);

      // Download a random image from Lorem Picsum (e.g., 500x500 pixels)
      // Use global fetch for Node.js 18+ or the imported 'node-fetch' for older versions
      const response = await fetch("https://picsum.photos/500/500");
      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.statusText}`);
      }

      // Read response body as a Buffer and save to file
      const imageBuffer = await response.arrayBuffer();
      await fs.writeFile(dynamicTestImagePath, Buffer.from(imageBuffer));
      console.log(
        `Successfully downloaded random image to: ${dynamicTestImagePath}`
      );
    } catch (error) {
      console.error("Error downloading random image:", error);
      throw error; // Fail the test run if image download fails
    }
  });

  test.afterAll(async () => {
    // --- NEW: Clean up the downloaded temporary image ---
    try {
      if (dynamicTestImagePath) {
        await fs.unlink(dynamicTestImagePath);
        console.log(`Cleaned up temporary image: ${dynamicTestImagePath}`);
      }
    } catch (error) {
      console.error("Error cleaning up temporary image:", error);
    }
  });

  test(`Test with Random Brand Name`, async ({ page }) => {
    // Listen for the JS prompt triggered by window.prompt
    page.on("dialog", async (dialog) => {
      console.log(`Prompt detected: ${dialog.message()}`);
      await dialog.accept(code.passcode);
    });

    await page.goto(`${urllink.dev_admin}/login`, {
      timeout: 30000,
    });
    await expect(page).toHaveURL(`${urllink.dev_admin}/login`);
    console.log("Navigated to login page.");

    // wait 2 seconds for the page to load completely
    await page.waitForTimeout(1000);

    await page.getByLabel("電郵 *").fill(users.pfunstore_admin.email);

    await page.getByLabel("密碼 *").fill(users.pfunstore_admin.password);
    console.log("Filled in credentials.");

    await page.waitForTimeout(1000);

    await page.getByRole("button", { name: "登錄" }).click();
    console.log("Clicked login button.");

    console.log("Successfully logged in!");

    await page.getByRole("button", { name: "禮品" }).click();
    console.log('Clicked on the "禮品" (Gifts) navigation item.');

    const expectedGiftHeading = "禮品";

    // Check if the <h6> with text "禮品" is visible
    await expect(
      page.locator("h6", { hasText: expectedGiftHeading }).first() // Find any h6 that contains this text
    ).toBeVisible({ timeout: 15000 }); // Use a reasonable timeout

    // await expect(page.locator('h1')).toHaveText('禮品管理'); // Or whatever the main heading is
    console.log(
      `Navigated to the ${expectedGiftHeading} Gifts management page.`
    );

    await page.getByText("添加礼品").click();
    console.log('Clicked on "添加礼品" to open the create gift page.');

    const expectedHeadingStep1 = "添加禮品（一）：禮品名稱"; // Updated to the correct heading text

    //wait 2 seconds for the page to load completely
    await page.waitForTimeout(1000);

    // Wait for the heading to become visible, which confirms navigation
    await expect(
      page.locator("h6.MuiTypography-h6", { hasText: expectedHeadingStep1 })
    ).toBeVisible({ timeout: 10000 });

    console.log(
      `Successfully navigated to Create Gift step one, confirmed by heading: "${expectedHeadingStep1}".`
    );

    // Retrieve ALL gift data from the merged 'giftData' object
    const giftBrand = giftData["GiftBrand"];
    const giftModel = giftData["GiftModel"];
    const giftModelSC = giftData["GiftModelSC"];
    const giftModelTC = giftData["GiftModelTC"];
    const giftModelMS = giftData["GiftModelMS"];
    const giftModelEN = giftData["GiftModelEN"];
    const giftDescriptionContent = giftData["Description"];
    const giftCategory = giftData["Category"]; // Fixed from newgift.txt
    const poolQuotaValue = giftData["PoolQuota"]; // Fixed from newgift.txt
    const timesValue = giftData["Times"]; // Fixed from newgift.txt

    if (!giftBrand) throw new Error("GiftBrand missing in giftData");
    if (!giftModel) throw new Error("GiftModel missing in giftData");
    if (!giftDescriptionContent)
      throw new Error("Description missing in giftData");
    if (!giftCategory) throw new Error("Category missing in giftData");
    if (!poolQuotaValue) throw new Error("PoolQuota missing in giftData");

    //  ///do translations work
    //  await page.pause();
    //  return;

    ///// Simplified Chinese Start
    // For getByRole('tab', { name: '簡體中文' })
    // Fill Gift Brand
    // await page.pause(); // <-- ADD THIS LINE FOR DEBUGGING
    await page
      .getByRole("textbox", { name: "禮品品牌" })
      .click({ timeout: 10000 }); // Added timeout
    await page.getByRole("textbox", { name: "禮品品牌" }).fill(giftBrand);

    //wait for 1 seconds
    await page.waitForTimeout(1000);
    console.log(`Filled '禮品品牌' with: ${giftBrand}`);

    // Fill the '禮品型號' input field using its visible label
    await page
      .getByRole("textbox", { name: "禮品型號" })
      .click({ timeout: 10000 }); // Added timeout
    await page.getByRole("textbox", { name: "禮品型號" }).fill(giftModelSC);
    await page.waitForTimeout(1000);
    console.log(`Filled '禮品型號' with: ${giftModelSC}`);

    //locator('.tiptap').first()
    await page.locator(".tiptap").first().click(); // Click to focus the contenteditable div
    await page.locator(".tiptap").first().fill(giftDescriptionContent); // Fill the content
    console.log(
      `Filled '禮品詳細說明' with: "${giftDescriptionContent.substring(
        0,
        50
      )}..."`
    ); // Log a snippet
    await page.waitForTimeout(1000);
    ///// Simplified Chinese End

    ///// Traditional Chinese Start
    // Fill Gift Brand
    await page.getByRole("tab", { name: "繁體中文" }).click();
    // await page.pause(); // <-- ADD THIS LINE FOR DEBUGGING
    // await page
    //   .getByRole("textbox", { name: "禮品品牌" })
    //   .click({ timeout: 10000 }); // Added timeout
    // await page.getByRole("textbox", { name: "禮品品牌" }).fill(giftBrand);

    // //wait for 1 seconds
    // await page.waitForTimeout(1000);
    // console.log(`Filled '禮品品牌' with: ${giftBrand}`);

    // Fill the '禮品型號' input field using its visible label
    await page
      .getByRole("textbox", { name: "禮品型號" })
      .click({ timeout: 10000 }); // Added timeout
    await page.getByRole("textbox", { name: "禮品型號" }).fill(giftModelTC);
    await page.waitForTimeout(1000);
    console.log(`Filled '禮品型號' with: ${giftModelTC}`);

    // //locator('.tiptap').first()
    // await page.locator('.tiptap').first().click(); // Click to focus the contenteditable div
    // await page.locator('.tiptap').first().fill(giftDescriptionContent); // Fill the content
    // console.log(
    //     `Filled '禮品詳細說明' with: "${giftDescriptionContent.substring(
    //         0,
    //         50,
    //     )}..."`,
    //     ); // Log a snippet
    await page.waitForTimeout(1000);
    ///// Traditional Chinese End

    ///// English Start
    await page.getByRole("tab", { name: "英文" }).click();
    // Fill Gift Brand
    // await page.pause(); // <-- ADD THIS LINE FOR DEBUGGING
    // await page
    //   .getByRole("textbox", { name: "禮品品牌" })
    //   .click({ timeout: 10000 }); // Added timeout
    // await page.getByRole("textbox", { name: "禮品品牌" }).fill(giftBrand);
    // await page.waitForTimeout(1000);
    // console.log(`Filled '禮品品牌' with: ${giftBrand}`);

    // Fill the '禮品型號' input field using its visible label
    await page
      .getByRole("textbox", { name: "禮品型號" })
      .click({ timeout: 10000 }); // Added timeout
    await page.getByRole("textbox", { name: "禮品型號" }).fill(giftModelEN);
    console.log(`Filled '禮品型號' with: ${giftModelEN}`);

    // //locator('.tiptap').first()
    // await page.locator('.tiptap').first().click(); // Click to focus the contenteditable div
    // await page.locator('.tiptap').first().fill(giftDescriptionContent); // Fill the content
    // console.log(
    //     `Filled '禮品詳細說明' with: "${giftDescriptionContent.substring(
    //         0,
    //         50,
    //     )}..."`,
    //     ); // Log a snippet
    await page.waitForTimeout(1000);
    ///// English End

    ///// Malay Start
    await page.getByRole("tab", { name: "馬來文" }).click();
    // Fill Gift Brand
    // await page.pause(); // <-- ADD THIS LINE FOR DEBUGGING
    // await page
    //   .getByRole("textbox", { name: "禮品品牌" })
    //   .click({ timeout: 10000 }); // Added timeout
    // await page.getByRole("textbox", { name: "禮品品牌" }).fill(giftBrand);

    // //wait for 1 seconds
    // await page.waitForTimeout(1000);
    // console.log(`Filled '禮品品牌' with: ${giftBrand}`);

    // Fill the '禮品型號' input field using its visible label
    await page
      .getByRole("textbox", { name: "禮品型號" })
      .click({ timeout: 10000 }); // Added timeout
    await page.getByRole("textbox", { name: "禮品型號" }).fill(giftModelMS);
    await page.waitForTimeout(1000);
    console.log(`Filled '禮品型號' with: ${giftModelMS}`);

    // //locator('.tiptap').first()
    // await page.locator('.tiptap').first().click(); // Click to focus the contenteditable div
    // await page.locator('.tiptap').first().fill(giftDescriptionContent); // Fill the content
    // console.log(
    //     `Filled '禮品詳細說明' with: "${giftDescriptionContent.substring(
    //         0,
    //         50,
    //     )}..."`,
    //     ); // Log a snippet
    await page.waitForTimeout(1000);
    ///// Malay End

    // wait for 2 seconds
    await page.waitForTimeout(1000);

    // 9. Click the "下一步" (Next Step) button to proceed to the next form
    await page.getByRole("button", { name: "下一步" }).click();
    console.log('Clicked "下一步" to move to the next section.');

    //wait 1 second
    await page.waitForTimeout(1000);

    //test if can click on the dropdown
    await page.getByLabel("", { exact: true }).click({ timeout: 15000 });
    console.log("Clicked on the category dropdown to open options.");

    //wait 1 second
    await page.waitForTimeout(1000);

    if (!giftCategory) {
      await page.getByRole("option", { name: "尊貴禮品" }).click();
      console.log(
        `'Category' not found in newgift.txt. Seleted to '尊貴禮品'.`
      );
    } else {
      await page.getByRole("option", { name: giftCategory }).click();
      //wait for 1 second
      await page.waitForTimeout(1000);
      console.log(`Target category from newgift.txt: '${giftCategory}'`);
    }

    // Now for the 'poolQuota' number input field:
    if (!poolQuotaValue) {
      throw new Error("PoolQuota not found in newgift.txt. Please add it.");
    }

    // 14. Fill the 'poolQuota' input field with the value from newgift.txt (e.g., '10')
    // We can use the 'name' attribute for a robust selector here.
    await page.fill('input[name="poolQuota"]', poolQuotaValue);
    console.log(`Filled 'poolQuota' with: ${poolQuotaValue}`);

    // (Optional) Assert the value was set correctly
    await expect(page.locator('input[name="poolQuota"]')).toHaveValue(
      poolQuotaValue
    );
    console.log(`Verified 'poolQuota' value is '${poolQuotaValue}'.`);

    // 15. Conditionally fill the '次数' input field if a value is provided in newgift.txt
    if (timesValue) {
      await page.getByLabel("次数").fill(timesValue);
      console.log(`Filled '次数' with: ${timesValue}`);

      // (Optional) Assert the value was set correctly
      await expect(page.getByLabel("次数")).toHaveValue(timesValue);
      console.log(`Verified '次数' value is '${timesValue}'.`);
    } else {
      console.log(
        "'Times' not specified in newgift.txt. Default value (assuming 999) will be used."
      );
      // If you want to explicitly check the default is 999
      // await expect(page.getByLabel('次数')).toHaveValue('999');
    }

    // 16. Handle '自動選擇得獎者' (Auto Select Winner) checkbox and 'winnerSelectionTime' input
    // IMPORTANT: Verify the actual visible label for the checkbox (e.g., '自動選擇得獎者')
    const autoSelectWinnerCheckboxLocator = page.getByRole("checkbox", {
      name: "自動選擇贏家 當Pool達到P分上限時自動選擇贏家",
    }); // <--- CONFIRM THIS LABEL

    if (products.autoSelectWinner === true) {
      // Check if the string value from txt is 'true'
      // Click the checkbox to enable auto-selection
      await autoSelectWinnerCheckboxLocator.check();
      console.log('Checked "自動選擇得獎者" checkbox.');

      // If a specific time is provided, fill the winnerSelectionTime field
      await page
        .getByRole("spinbutton", { name: "贏家挑選時間（分鐘）" })
        .fill(products.autoSelectWinnerAfterMinutes.toString());
      console.log(
        `Filled 'winnerSelectionTime' with: ${products.autoSelectWinnerAfterMinutes}`
      );
      // (Optional) Assert the value was set correctly
      await expect(
        page.locator('input[name="winnerSelectionTime"]')
      ).toHaveValue(products.autoSelectWinnerAfterMinutes.toString());
      console.log(
        `Verified 'winnerSelectionTime' value is '${products.autoSelectWinnerAfterMinutes}'.`
      );
      // Optional: Assert default is 5 if auto-select is enabled but time not specified
      // await expect(page.locator('input[name="winnerSelectionTime"]')).toHaveValue('5');
    } else {
      console.log(
        ` Auto Select Winner not set to true. Default manual selection will be used.`
      );
    }

    //wait 1 seconds before moving to next step
    await page.waitForTimeout(1000);

    // 17. Click the "下一步" (Next Step) button to proceed to the next form/step
    await page.getByRole("button", { name: "下一步" }).click();
    console.log('Clicked "下一步" to move to the final section.');

    //wait 2 seconds for the page to load completely
    await page.waitForTimeout(1000);

    // 18. Assert that you've moved to the third step by checking the heading text
    const expectedHeading = "添加禮品（三）：獎池參與與兌換詳情";

    // Wait for the heading to become visible, which confirms navigation
    await page
      .locator("h6.MuiTypography-h6", { hasText: expectedHeading })
      .waitFor({ state: "visible", timeout: 10000 });

    // Further assert that the element exists and has the correct text
    await expect(
      page.locator("h6.MuiTypography-h6", { hasText: expectedHeading })
    ).toBeVisible();
    await expect(
      page
        .locator("h6.MuiTypography-h6")
        .filter({ hasText: expectedHeading })
        .first()
    ).toHaveText(expectedHeading); // More specific text check

    console.log(
      `Successfully navigated to step three, confirmed by heading: "${expectedHeading}".`
    );

    // //pause for manual inspection
    // await page.pause();

    // 19. Set the '公開時間' (Public Time) to now + addedDisplayTime
    const now = new Date();
    now.setMinutes(now.getMinutes() + products.addedDisplayTime);
    // Note: This format might need adjustment based on your application's exact expectation.
    // For example, some UIs expect MM/DD/YYYY or 24-hour vs 12-hour format with AM/PM.
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const day = String(now.getDate()).padStart(2, "0");
    const hours = String(now.getHours()).padStart(2, "0");
    const minutes = String(now.getMinutes()).padStart(2, "0");
    const seconds = String(now.getSeconds()).padStart(2, "0");

    const formattedDateTime = `${day}-${month}-${year} ${hours}:${minutes}:${seconds}`;
    console.log(`Calculated '公開時間' as: ${formattedDateTime}`);

    // Fill the '公開時間' input field
    await page.getByLabel("公開時間").fill(formattedDateTime);
    console.log(`Filled '公開時間' with: ${formattedDateTime}`);

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // (Optional) Press Enter to ensure the value is registered, sometimes needed for date/time pickers
    // await page.getByLabel('公開時間').press('Enter');

    // (Optional) Assert the value was set correctly
    await expect(page.getByLabel("公開時間")).toHaveValue(formattedDateTime);
    console.log(`Verified '公開時間' value is '${formattedDateTime}'.`);

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // 20. Set the '參與時間' (Participation Time) to now + addedParticipationTime
    const participationTime = new Date();
    participationTime.setMinutes(
      participationTime.getMinutes() + products.addedParticipationTime
    );

    // Format the date and time as DD-MM-YYYY hh:mm:ss (based on placeholder)
    const p_day = String(participationTime.getDate()).padStart(2, "0");
    const p_month = String(participationTime.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
    const p_year = participationTime.getFullYear();
    const p_hours = String(participationTime.getHours()).padStart(2, "0");
    const p_minutes = String(participationTime.getMinutes()).padStart(2, "0");
    const p_seconds = String(participationTime.getSeconds()).padStart(2, "0");

    const formattedParticipationTime = `${p_day}-${p_month}-${p_year} ${p_hours}:${p_minutes}:${p_seconds}`;
    console.log(`Calculated '參與時間' as: ${formattedParticipationTime}`);

    // Fill the '參與時間' input field
    await page.getByLabel("參與時間").fill(formattedParticipationTime);
    console.log(`Filled '參與時間' with: ${formattedParticipationTime}`);

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // (Optional) Press Enter to ensure the value is registered, sometimes needed for date/time pickers
    // await page.getByLabel('參與時間').press('Enter');

    // (Optional) Assert the value was set correctly
    await expect(page.getByLabel("參與時間")).toHaveValue(
      formattedParticipationTime
    );
    console.log(
      `Verified '參與時間' value is '${formattedParticipationTime}'.`
    );

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // Removal Time Settings Start
    //check if has_expiry is true
    if (products.has_expiry === true) {
      console.log(`Expiry set to true. expiry time will be set.`);
      const removalTime = new Date();
      console.log(`current time = ${removalTime} `);
      if (products.days_to_expiry > 0) {
        removalTime.setDate(removalTime.getDate() + products.days_to_expiry);
        //show removal time
        console.log(`added day ${products.days_to_expiry} =  ${removalTime}`);
      }
      if (products.hours_to_expiry > 0) {
        removalTime.setHours(removalTime.getHours() + products.hours_to_expiry);
        console.log(`added hour ${products.hours_to_expiry} =  ${removalTime}`);
      }
      if (products.minutes_to_expiry > 0) {
        removalTime.setMinutes(
          removalTime.getMinutes() + products.minutes_to_expiry
        );
        console.log(
          `added minutes ${products.minutes_to_expiry} =  ${removalTime}`
        );
      }

      // Format the date and time as DD-MM-YYYY hh:mm:ss (based on placeholder)
      const r_day = String(removalTime.getDate()).padStart(2, "0");
      const r_month = String(removalTime.getMonth() + 1).padStart(2, "0"); // Months are 0-indexed
      const r_year = removalTime.getFullYear();
      const r_hours = String(removalTime.getHours()).padStart(2, "0");
      const r_minutes = String(removalTime.getMinutes()).padStart(2, "0");
      const r_seconds = String(removalTime.getSeconds()).padStart(2, "0");

      const formattedRemovalTime = `${r_day}-${r_month}-${r_year} ${r_hours}:${r_minutes}:${r_seconds}`;
      console.log(`Calculated '移除時間' as: ${formattedRemovalTime}`);
      //insert removal time to getByRole('textbox', { name: '移除時間（可選）' })
      await page
        .getByRole("textbox", { name: "移除時間（可選）" })
        .fill(formattedRemovalTime);
      console.log(`Filled '移除時間' with: ${formattedRemovalTime}`);

      //wait for 1 seconds
      await page.waitForTimeout(1000);
    } else {
      console.log(`Expiry not set to true. expiry time will not be set.`);
    }
    // Removal Time Settings End

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // 21. Click the "下一步" (Next Step) button to proceed to the final step (likely review or submission)
    await page.getByRole("button", { name: "下一步" }).click();
    console.log(
      'Clicked "下一步" to move to the final review/submission section.'
    );

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // 22. Assert that you've moved to the fourth step by checking the heading text
    const expectedHeadingStep4 = "添加禮品（四）：配送方式";

    // Wait for the heading to become visible, which confirms navigation
    await page
      .locator("h6.MuiTypography-h6", { hasText: expectedHeadingStep4 })
      .waitFor({ state: "visible", timeout: 10000 });

    // Further assert that the element exists and has the correct text
    await expect(
      page.locator("h6.MuiTypography-h6", { hasText: expectedHeadingStep4 })
    ).toBeVisible();
    await expect(
      page
        .locator("h6.MuiTypography-h6")
        .filter({ hasText: expectedHeadingStep4 })
        .first()
    ).toHaveText(expectedHeadingStep4);

    console.log(
      `Successfully navigated to step four, confirmed by heading: "${expectedHeadingStep4}".`
    );

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // 23. Check the "自取" (Self-pickup) checkbox for delivery method
    // IMPORTANT: Confirm the actual visible label for this checkbox.
    // I'm assuming it's '自取' based on 'value="pickup"'.
    const pickupCheckboxLocator = page.getByRole("checkbox", { name: "自取" }); // <--- CONFIRM THIS LABEL

    await pickupCheckboxLocator.check();
    console.log('Checked the "自取" (Self-pickup) delivery method checkbox.');

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // (Optional) Assert that the checkbox is indeed checked
    await expect(pickupCheckboxLocator).toBeChecked();
    console.log('Verified "自取" checkbox is checked.');

    await page.pause();

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // 24. Click the "完成" (Complete) button to submit the gift creation
    await page.getByRole("button", { name: "完成" }).click();
    console.log('Clicked "完成" to submit the gift.');

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    const fileInputLocator = page.locator('input[type="file"]').first(); // Use .first() if multiple hidden inputs
    await fileInputLocator.waitFor({ state: "attached", timeout: 15000 }); // Wait for the input to be in DOM
    await fileInputLocator.setInputFiles(dynamicTestImagePath);
    console.log(`Provided image file from: ${dynamicTestImagePath}`);

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    //pause
    // await page.pause();

    // confirm upload image
    await page.getByRole("button", { name: "上傳", exact: true }).click();
    console.log('Clicked the *confirmation* "上傳" button.');

    //wait for 1 seconds
    await page.waitForTimeout(1000);

    // close image upload popup
    await page.getByRole("button", { name: "關閉" }).click();
    console.log('Clicked "關閉" to submit the gift.');

    await page.waitForTimeout(1000);

    console.log(`Finished creating gift ${giftModelEN}.`);
  });
});

// Notes:
// npx playwright test tests/admin/create_random_gift.spec.ts --headed --project=chromium
// npx playwright test tests/admin/create_random_gift.spec.ts --headed --project=chromium --debug
// npx playwright test tests/admin/create_random_gift.spec.ts --project=chromium
// npx playwright test tests/admin/create_random_gift.spec.ts --project=chromium --reporter=list
