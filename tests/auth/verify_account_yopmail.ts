// tests/auth/verify_account_yopmail.ts
// run with:
// npx ts-node tests/auth/verify_account_yopmail.ts

import { chromium } from "playwright";
import fs from "fs";
import path from "path";
import { urllink } from "../../text/test-data";

// Read emails from the file
const emailFilePath = path.resolve(__dirname, "../../text/emails.txt");
const emailList = fs
  .readFileSync(emailFilePath, "utf-8")
  .split("\n")
  .map((email) => email.trim())
  .filter((email) => email.length > 0);

async function run() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  for (const email of emailList) {
    console.log(`\n--- Verifying account for: ${email} ---\n`);

    await page.context().addInitScript(() => {
      Object.defineProperty(navigator, "webdriver", {
        get: () => false,
      });
    });

    await page.setExtraHTTPHeaders({
      "User-Agent":
        "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.5993.117 Safari/537.36",
    });

    await page.goto(`${urllink.yopmail}`);
    await page.waitForTimeout(500);

    await page.mouse.move(200, 200);
    await page.mouse.move(400, 400);

    const displayName = email.split("@")[0];
    await page.locator('[id="login"]').click();
    await page.locator('[id="login"]').fill(displayName);
    await page.waitForTimeout(1000);

    console.log(`Paused for manual check on: ${displayName}`);
    await page.pause();
    // return;
  }

  // await browser.close(); // optional
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
