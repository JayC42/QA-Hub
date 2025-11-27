// fill_pickup_form.ts
// description: fill pickup form
// npx ts-node tests/winner_form/fill_pickup_form.ts --headed --project=chromium --debug

import { chromium, Browser, Page } from "playwright";
import { code, users, urllink } from "../../text/test-data";

//functions
// Function to generate a random Malaysian IC
function generateRandomIC(): string {
  // Random date between 1970–2010
  const start = new Date(1970, 0, 1);
  const end = new Date(2010, 11, 31);
  const dob = new Date(
    start.getTime() + Math.random() * (end.getTime() - start.getTime())
  );

  const yy = String(dob.getFullYear()).slice(-2);
  const mm = String(dob.getMonth() + 1).padStart(2, "0");
  const dd = String(dob.getDate()).padStart(2, "0");

  // Random state code (use 01–16, 21–29, 71 for valid ranges)
  const stateCodes = [
    "01",
    "02",
    "03",
    "04",
    "05",
    "06",
    "07",
    "08",
    "09",
    "10",
    "11",
    "12",
    "13",
    "14",
    "15",
    "16",
    "21",
    "22",
    "23",
    "24",
    "25",
    "26",
    "27",
    "28",
    "29",
    "71",
  ];
  const state = stateCodes[Math.floor(Math.random() * stateCodes.length)];

  // Random serial 4 digits
  const serial = String(Math.floor(1000 + Math.random() * 9000));

  return `${yy}${mm}${dd}${state}${serial}`;
}

// Function to generate a random 11-digit Malaysian phone number
function generateRandomMalaysianPhoneNumber(): string {
  let phoneNumber = "1"; // All Malaysian mobile numbers start with '01'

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

async function runScenario(page: Page) {
  // Listen for window.prompt dialogs
  page.on("dialog", async (dialog) => {
    console.log(`Prompt detected: ${dialog.message()}`);
    await dialog.accept(code.passcode);
  });

  await page.goto(`${urllink.dev_frontend}/login`);
  await page.fill('[name="email"]', users.pfunstore_user.email);
  await page.fill('[name="password"]', users.pfunstore_user.password);
  await page.click('button:has-text("Log In")');

  // Navigate to main page
  // await page.goto(urllink.dev_frontend);

  // for dismiss popup banner
  try {
    await page.waitForTimeout(2000); // Wait 1 second
    if (
      await page
        .getByRole("banner")
        .getByRole("button")
        .isVisible({ timeout: 3000 })
    ) {
      await page.getByRole("banner").getByRole("button").click();
      console.log('Clicked "Dismiss" button for popup banner');
    }
  } catch {
    console.log("No popup banner");
  }

  // Click game record icon button
  try {
    await page.locator(".mantine-focus-auto").first().click();
    console.log("Clicked game record icon button");
  } catch {
    console.log("No game record icon button");
  }

  // Click win list
  await page.getByRole("radiogroup").getByText("Success").click();
  console.log("Clicked win list");

  // wait until can click getByRole('link', { name: 'Fill Out the Form' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByRole("link", { name: "Fill Out the Form" })
    .isVisible({ timeout: 3000 });
  await page.getByRole("link", { name: "Fill Out the Form" }).click();
  console.log('Clicked "Fill Out the Form" button');

  // Step 2: Fill Display Name (name="name")
  let displayName = users.pfunstore_user.email.split("@")[0];
  // Remove symbols, keep only alphanumeric
  displayName = displayName.replace(/[^a-zA-Z0-9]/g, "");

  // fill if can fill for name with page.getByRole('textbox', { name: 'Name on Identity Card' })
  try {
    await page.waitForTimeout(1000); // Wait 1 second
    await page
      .getByRole("textbox", { name: "Name on Identity Card" })
      .isVisible({ timeout: 3000 });
    await page
      .getByRole("textbox", { name: "Name on Identity Card" })
      .fill(displayName);
    console.log(`Filled name: ${displayName}`);
  } catch {
    console.log("Failed to fill name, skip this step");
  }

  // fill if can fill for ic with page.getByRole('textbox', { name: 'Identity Card Number' })
  try {
    await page.waitForTimeout(1000); // Wait 1 second
    await page
      .getByRole("textbox", { name: "Identity Card Number" })
      .isVisible({ timeout: 3000 });
    const icNumber = generateRandomIC();
    await page
      .getByRole("textbox", { name: "Identity Card Number" })
      .fill(icNumber);
    console.log(`Filled ic: ${icNumber}`);
  } catch {
    console.log("Failed to fill ic, skip this step");
  }

  // fill if can fill for email with page.getByRole('textbox', { name: 'Email' })
  try {
    await page.waitForTimeout(1000); // Wait 1 second
    await page
      .getByRole("textbox", { name: "Email" })
      .isVisible({ timeout: 3000 });
    await page
      .getByRole("textbox", { name: "Email" })
      .fill(users.pfunstore_user.email);
    console.log(`Filled email: ${users.pfunstore_user.email}`);
  } catch {
    console.log("Failed to fill email, skip this step");
  }

  // fill if can fill for phone with page.getByRole('textbox', { name: '1 (702) 123-' })
  try {
    await page.waitForTimeout(1000); // Wait 1 second
    await page
      .getByRole("textbox", { name: "1 (702) 123-" })
      .isVisible({ timeout: 3000 });
    await page
      .getByRole("textbox", { name: "1 (702) 123-" })
      .type(PHONE_NUMBER);
    console.log(`Filled phone: ${PHONE_NUMBER}`);
  } catch {
    console.log("Failed to fill phone, skip this step");
  }

  // click to open timeslot dropdown to select time for page.getByRole('textbox', { name: 'Please Select a Time Slot' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByRole("textbox", { name: "Please Select a Time Slot" })
    .isVisible({ timeout: 3000 });
  await page
    .getByRole("textbox", { name: "Please Select a Time Slot" })
    .click();
  console.log('Clicked "Please Select a Time Slot" button');

  // select option with page.getByRole('option', { name: ':00-11:00' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByRole("option", { name: ":00-11:00" })
    .isVisible({ timeout: 3000 });
  await page.getByRole("option", { name: ":00-11:00" }).click();
  console.log('Selected ":00-11:00" option');

  // click on submit button for page.getByRole('button', { name: 'Submit' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByRole("button", { name: "Submit" })
    .isVisible({ timeout: 3000 });
  await page.getByRole("button", { name: "Submit" }).click();
  console.log('Clicked "Submit" button');

  // check consent box on page.getByRole('checkbox', { name: 'I’ve read and understand all' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByRole("checkbox", { name: "I’ve read and understand all" })
    .isVisible({ timeout: 3000 });
  await page
    .getByRole("checkbox", { name: "I’ve read and understand all" })
    .check();
  console.log('Checked "I’ve read and understand all" checkbox');

  // Click on submit button on page.getByLabel('Appointment Details').getByRole('button', { name: 'Submit' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page
    .getByLabel("Appointment Details")
    .getByRole("button", { name: "Submit" })
    .isVisible({ timeout: 3000 });
  await page
    .getByLabel("Appointment Details")
    .getByRole("button", { name: "Submit" })
    .click();
  console.log('Clicked "Submit" button');

  // Click on done buton on page.getByRole('link', { name: 'Done' })
  await page.waitForTimeout(1000); // Wait 1 second
  await page.getByRole("link", { name: "Done" }).isVisible({ timeout: 3000 });
  await page.getByRole("link", { name: "Done" }).click();
  console.log('Clicked "Done" button');
  await page.waitForTimeout(2000); // Wait 2 second
}

(async () => {
  const browser = await chromium.launch({ headless: false });
  let counter = 1;

  while (true) {
    console.log(`\n--- Iteration #${counter} ---\n`);

    // new context but already logged in
    // const context = await browser.newContext({ storageState: '../../text/storageState.json' }); // loop with logged in
    const context = await browser.newContext(); // loop without logged in
    const page = await context.newPage();

    await runScenario(page);

    await context.close();
    console.log(`\n--- Finished iteration #${counter} ---\n`);
    counter++;

    await new Promise((r) => setTimeout(r, 2000)); // wait 2s before next loop
  }
})();
