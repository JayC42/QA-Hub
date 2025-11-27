// repeat_login_logout.js
// run the login_logout_test.spec.ts test 10 times
// use this to check if the test is stable
// run
// node tests/repeat_tests/repeat_login_logout.js


const { exec } = require('child_process');

const testFile = './tests/auth/login_logout_test.spec.ts --project=chromium';
const testCount = 10; // number of times to run the test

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


