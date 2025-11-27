// test-data.ts

// Import and configure dotenv to load variables from .env file
// Note: This line should typically be at the very top of your application entry point
// or your Playwright config if you want the variables available globally.
// For a data file like this, it's safer if you ensure dotenv is loaded BEFORE this file is imported.
// However, for demonstration, we can put it here.
import "dotenv/config"; // Loads .env variables directly

export const users = {
  pfunstore_user: {
    email: process.env.PFUNSTORE_USER_EMAIL || "",
    password: process.env.PFUNSTORE_USER_PASSWORD || "",
  },
  pfunstore_admin: {
    // Read from environment variables!
    email:
      process.env.PFUNSTORE_ADMIN_EMAIL || "default_admin_email@example.com",
    password: process.env.PFUNSTORE_ADMIN_PASSWORD || "default_admin_password",

    // for setup admin .env file with below values
    // .env file should be in the root directory of the project
    // PFUNSTORE_ADMIN_EMAIL=your_admin_email
    // PFUNSTORE_ADMIN_PASSWORD=your_admin_password
  },
};

export const products = {
  addedDisplayTime: 1, // in minutes
  addedParticipationTime: 1, // in minutes
  has_expiry: true, // true or false
  days_to_expiry: 0, // 0 means no expiry
  hours_to_expiry: 0, // 0 means no expiry
  minutes_to_expiry: 3, // 0 means no expiry
  autoSelectWinner: false, // true or false
  autoSelectWinnerAfterMinutes: 0, // 0 means immediate announcement
  poolQuota: 15, // PFun Maximum for the pool
  poolRepeatCount: 3, // Number of times to repeat the pool creation
};

export const code = {
  reusable_redeem_code: "JODWBW",
  usecode_reusable: true,
  referral: "pfs091900", //pfs091900's KOL referral code that will get '91900' points and self should get '100' points
  // referral: "ZUSME52O", //pfs091900's personal referral code
  phoneNumber: "01212345678",
  passcode: "exact7ly",
};

export const urllink = {
  // dev_frontend: "https://development.pfunstore.com",
  dev_frontend: "http://localhost:5173",
  dev_admin: "https://development.admin.pfunstore.com",
  // dev_admin: 'http://localhost:3000',
  dev_redeem: "https://redeem.dev.pfunstore.com",
  // dev_redeem: 'http://localhost:3001',
  yopmail: "https://yopmail.com",
};

export const redeemCodeForm = {
  numberOfCopies: 1000,
  pfunPerCopy: 100,
  reusable: true,
  prefixlength: 0, // 0 means default length of 6
  setsuffix: false,
  suffixlength: 0, // 0 means default length of 6
};

export const pool = {
  poolid: "0d820b3c-59ee-49c5-aeee-d3d82b87914b",
  pFunToJoin: "50",
};

export const browser = {
  chromium: "chromium",
  firefox: "firefox",
  webkit: "webkit",
  edge: "edge",
  projectOrder: ["chromium", "firefox", "webkit"],
};
