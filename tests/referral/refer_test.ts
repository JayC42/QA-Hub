// tests/referral/refer_test.spec.ts
// description: refer test
// npx playwright test tests/referral/refer_test.spec.ts --headed --project=chromium

// refer_test.ts
// Run with:
// npx ts-node tests/referral/refer_test.ts

import { chromium } from 'playwright';
import { expect } from '@playwright/test';

// import { test, expect } from '@playwright/test';
import { code, users, urllink, pool} from '../../text/test-data';
import { referral_users } from './refer_account';

//Function Zone Start

// Function to generate a random 11-digit Malaysian phone number
function generateRandomMalaysianPhoneNumber(): string {
  let phoneNumber = '01'; // All Malaysian mobile numbers start with '01'

  // Generate the third digit (common mobile prefixes: 1, 2, 3, 4, 6, 7, 8, 9)
  const thirdDigitOptions = ['1', '2', '3', '4', '6', '7', '8', '9'];
  phoneNumber += thirdDigitOptions[Math.floor(Math.random() * thirdDigitOptions.length)];

  // Generate the remaining 8 digits randomly
  for (let i = 0; i < 8; i++) {
    phoneNumber += Math.floor(Math.random() * 10);
  }

  return phoneNumber;
}
// Declare PHONE_NUMBER using the generated random number
const PHONE_NUMBER = generateRandomMalaysianPhoneNumber();
let displayNameReferer = referral_users.referrer.email.split('@')[0];
let displayNameReferee = referral_users.referree.email.split('@')[0];



//Function Zone End

// test.describe('Referral Test', () => {
//     test('Referral Test', async ({ page }) => {
async function run() {
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

await page.context().addInitScript(() => {
    Object.defineProperty(navigator, 'webdriver', {
    get: () => false,
    });
});

await page.setExtraHTTPHeaders({
    'User-Agent':
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/118.0.5993.117 Safari/537.36',
});


// Listen for the JS prompt triggered by window.prompt
page.on('dialog', async (dialog) => {
    console.log(`Prompt detected: ${dialog.message()}`);
    await dialog.accept(code.passcode);
});

// Step 1: Register referrer account
try{
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('a:has-text("Sign up now")').click();
displayNameReferer = displayNameReferer.replace(/[^a-zA-Z0-9]/g, '');
if (displayNameReferer.length < 3) {
    displayNameReferer = displayNameReferer.padEnd(3, 'x');  // pad with 'x' to reach minimum length
} else if (displayNameReferer.length > 20) {
    displayNameReferer = displayNameReferer.substring(0, 20);  // trim to 20 characters
}
await page.locator('[name="name"]').fill(displayNameReferer);
console.log(`Referral:\nDisplay name: ${displayNameReferer}`);
await page.locator('[name="email"]').fill(referral_users.referrer.email);
console.log(`Email: ${referral_users.referrer.email}`);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.locator('[name="passwordRepeat"]').fill(users.pfunstore_user.password);
await page.locator('input[name="consentPrivacy"]').check();
await page.locator('input[name="consentAge"]').check();
await page.screenshot({ path: `tests/referral/screenshots/step1_referrer_form_${displayNameReferer}.png` });
await page.locator('button:has-text("next")').click();
await page.locator('[name="phone"]').type(PHONE_NUMBER);
console.log(`Phone number: ${PHONE_NUMBER}`);
await page.getByRole('button', { name: 'next' }).click();
await page.locator('button:has-text("Confirm & Sign Up")').click();
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step1_referrer_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 1 Error: ${error}`);
}

// Step 2: Verify referrer account
try{
await page.goto(`${urllink.yopmail}`);
await page.locator('[id="login"]').fill(displayNameReferer);
await page.pause();
}
catch(error){
    console.log(`Step 2 Error: ${error}`);
}

// Step 3: Check current referrer pfun point
try{
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('[name="email"]').fill(referral_users.referrer.email);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.getByRole('button', { name: 'Log In' }).click();
console.log(`Redirecting to profile page to continue...`);
await page.waitForTimeout(3000);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.waitForTimeout(5000);

// await page.goto(`${urllink.dev_frontend}/profile`);
await page.screenshot({ path: `tests/referral/screenshots/step3_referrer_pfun_point_${displayNameReferer}.png` });
    }
catch(error){
    console.log(`Step 3 Error: ${error}`);
}

// Step 4: Get referrer Code
try{
await page.getByText('Refer Friends').click();
try {
    await page.getByRole('button', { name: 'Done' }).click();
} 
catch{
    await page.waitForTimeout(1000);
}
await page.locator('.m_8bffd616 > div:nth-child(2) > .mantine-focus-auto.mantine-active').click();  
let clipboardContent = await page.evaluate('navigator.clipboard.readText()');
console.log(`Referrer Code: ${clipboardContent}`);
}
catch(error){
    console.log(`Step 4 Error: ${error}`);
}
// console.log(`Referrer Code: ${clipboardContent}`);
let clipboardContent2 = await page.evaluate('navigator.clipboard.readText()');
console.log(`Referrer Code: ${clipboardContent2}`); //is empty?
// await page.pause();
// return;

// Step 5: Register referee account
try{
console.log(`Logging out...`);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.getByRole('button', { name: 'Logout' }).click();
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('a:has-text("Sign up now")').click();
displayNameReferee = displayNameReferee.replace(/[^a-zA-Z0-9]/g, '');
if (displayNameReferee.length < 3) {
    displayNameReferee = displayNameReferee.padEnd(3, 'x');  // pad with 'x' to reach minimum length
} else if (displayNameReferee.length > 20) {
    displayNameReferee = displayNameReferee.substring(0, 20);  // trim to 20 characters
}
await page.locator('[name="name"]').fill(displayNameReferee);
console.log(`Referree:\nDisplay name: ${displayNameReferee}`);
await page.locator('[name="email"]').fill(referral_users.referree.email);
console.log(`Email: ${referral_users.referree.email}`);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.locator('[name="passwordRepeat"]').fill(users.pfunstore_user.password);
await page.locator('[name="code"]').fill(clipboardContent2 as string);
console.log(`Referrer Code: ${clipboardContent2}`);
await page.locator('input[name="consentPrivacy"]').check();
await page.locator('input[name="consentAge"]').check();
await page.screenshot({ path: `tests/referral/screenshots/step1_referree_${displayNameReferee}.png` });
await page.locator('button:has-text("next")').click();
await page.locator('[name="phone"]').type(PHONE_NUMBER);
console.log(`Phone number: ${PHONE_NUMBER}`);        
await page.getByRole('button', { name: /^next$/i }).click();
await page.locator('button:has-text("Confirm & Sign Up")').click();
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step5_referree_${displayNameReferee}.png` });
}
catch(error){
    console.log(`Step 5 Error: ${error}`);
}

// Step 6: Verify referee account
try{
await page.goto(`${urllink.yopmail}`);
// let displayNameReferee = referral_users.referree.email.split('@')[0];
await page.locator('[id="login"]').fill(displayNameReferee);
await page.pause();
}
catch(error){
    console.log(`Step 6 Error: ${error}`);
}

// Step 7: Login referrer account and Check current referrer pfun point
try{
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('[name="email"]').fill(referral_users.referrer.email);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.getByRole('button', { name: 'Log In' }).click();
console.log(`Redirecting to profile page to continue...`);
await page.waitForTimeout(3000);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step7_referrer_pfun_point_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 7 Error: ${error}`);
}

// Step 8: Login referee account and Check current referee pfun point
try{
console.log(`Logging out...`);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.getByRole('button', { name: 'Logout' }).click();
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('[name="email"]').fill(referral_users.referree.email);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.getByRole('button', { name: 'Log In' }).click();
console.log(`Redirecting to profile page to continue...`);
await page.waitForTimeout(3000);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step8_referree_pfun_point_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 8 Error: ${error}`);
}

// Step 9: Referee join pool with 1 pfun point
try{
await page.goto(`${urllink.dev_frontend}/pools`);
console.log(`Loading pools...`);
//wait page to load product cards
await page.waitForSelector('div.mantine-Paper-root[style*="cursor: pointer"]');
const allProductCards = page.locator('div.mantine-Paper-root[style*="cursor: pointer"]');
await expect(allProductCards.first()).toBeVisible({timeout: 10000});
const productCardCount = await allProductCards.count();
const maxClickableIndex = Math.min(productCardCount - 1, 9); // Max index is 9 (for 10th card), or actual count - 1
if (maxClickableIndex < 0) {
console.error('Error: No product cards found to click.');
expect(productCardCount).toBeGreaterThan(0); // Fail the test if no cards are found
return; // Exit the test
}
const randomIndex = Math.floor(Math.random() * (maxClickableIndex + 1)); // +1 because Math.random() is exclusive of 1
await allProductCards.nth(randomIndex).click();
await page.getByRole('button', { name: 'Join' }).click();
await page.locator('[name="pFun"]').fill(`${pool.pFunToJoin}`);
await page.locator('input[name="termsOfService"]').check();
await page.getByRole('button', { name: 'Join Now' }).click();
await page.getByRole('button', { name: 'Thank You for Participating, Good Luck!' }).click()
// await page.getByRole('button', { name: 'Skip' }).click();
await page.waitForTimeout(3000);
await page.screenshot({ path: `tests/referral/screenshots/step9_referee_join_pool_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 9 Error: ${error}`);
}

// Step 10: Check Referee current pfun point
try{
    console.log(`Redirecting to profile page to continue...`);
    await page.waitForTimeout(3000);
    await page.goto(`${urllink.dev_frontend}/profile`);
    await page.waitForTimeout(5000);
    await page.screenshot({ path: `tests/referral/screenshots/step10_referree_pfun_point_${displayNameReferee}.png` });
}
catch(error){
    console.log(`Step 10 Error: ${error}`);
}

// Step 11: Logout from referee account
try{
console.log(`Logging out...`);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.getByRole('button', { name: 'Logout' }).click();
}
catch(error){
    console.log(`Step 11 Error: ${error}`);
}

// Step 12: Login referrer account and Check current referrer pfun point
try{
await page.goto(`${urllink.dev_frontend}/login`);
// for dismiss popup banner
await page.waitForTimeout(1000); // Wait 1 second
if(await page.getByRole('banner').getByRole('button').isVisible({timeout: 3000})){ 
    await page.getByRole('banner').getByRole('button').click();
}
await page.locator('[name="email"]').fill(referral_users.referrer.email);
await page.locator('[name="password"]').fill(users.pfunstore_user.password);
await page.getByRole('button', { name: 'Log In' }).click();
console.log(`Redirecting to profile page to continue...`);
await page.waitForTimeout(3000);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step12_referrer_pfun_point_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 12 Error: ${error}`);
}

// Step 13: Click Referral Friend Page to view referral list
try{
await page.getByText('Refer Friends').click();
await page.waitForTimeout(3000);
await page.screenshot({ path: `tests/referral/screenshots/step13_referrer_referral_list_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 13 Error: ${error}`);
}

// Step 14: Click claim button on referral page
try{
//wait for page fully loaded
// await page.waitForLoadState('networkidle');
await page.waitForTimeout(3000);
await page.screenshot({ path: `tests/referral/screenshots/step14_referrer_done_button_${displayNameReferer}.png` });
const button = await page.getByRole('button', { name: 'Done', exact: true });

if (await button.isVisible()) {
await button.click({ timeout: 1000 });
} else {
console.log(`Step 14 "Done" button not found`);
}

await page.getByRole('button', { name: 'Claim', exact: true }).click();
await page.waitForTimeout(3000);
await page.screenshot({ path: `tests/referral/screenshots/step14_referrer_claim_button_${displayNameReferer}.png` });

await page.getByRole('button', { name: 'Done', exact: true }).click();
await page.waitForTimeout(3000);
await page.screenshot({ path: `tests/referral/screenshots/step14_referrer_claimed_done_button_${displayNameReferer}.png` });


}
catch(error){
    console.log(`Step 14 Error: ${error}`);
}

// Step 15: Check referer current pfun point
try{
//wait for page fully loaded
await page.waitForLoadState('networkidle');
await page.getByRole('button', { name: 'Done' }).click();
console.log(`Redirecting to profile page to continue...`);
await page.waitForTimeout(3000);
await page.goto(`${urllink.dev_frontend}/profile`);
await page.waitForTimeout(5000);
await page.screenshot({ path: `tests/referral/screenshots/step15_referrer_pfun_point_${displayNameReferer}.png` });
}
catch(error){
    console.log(`Step 15 Error: ${error}`);
}
process.exit(1);

}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
