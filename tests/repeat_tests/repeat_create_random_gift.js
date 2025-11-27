// repeat_create_random_gift.js
// run the login_join_random_pool.spec.ts test multiple times
// use this to check if the test is stable
// run
// node tests/repeat_tests/repeat_create_random_gift.js


const { exec } = require('child_process');

const testFile = './tests/admin/create_random_gift_with_translate.spec.ts --project=chromium';
const testCount = 6; // number of times to run the test

for (let i = 0; i < testCount; i++) {
  console.log(`Running test ${i + 1} of ${testCount}`);
  exec(`npx playwright test ${testFile}`, (error, stdout, stderr) => {
    if (error) {
      console.error(`Error running test: ${error}`);
    } else {
      console.log(`Test ${i + 1} completed successfully`);
    }
  });
}


// remove await page.waitForTimeout(2000); in spec.ts if want to run node tests/repeat_tests/repeat_login_logout.js


