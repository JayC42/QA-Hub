// GenerateEmails.js
// Generate a batch of emails
// Usage: node generateEmails.js [count] [startIndex]
// node tests/scripts/generateEmails.js 6 0

const fs = require("fs");
const path = require("path");

// Config files
const EMAIL_FILE = path.resolve("text/emails.txt");
const INDEX_FILE = path.resolve("text/last_index_for_emails_generator.txt");

// Format today’s date into MMDD
function getDateCode() {
  const now = new Date();
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const dd = String(now.getDate()).padStart(2, "0");
  return mm + dd;
}

// Generate a batch of emails
function generateEmails(count, startIndex) {
  const mmdd = getDateCode();
  const emails = [];
  for (let i = 0; i < count; i++) {
    const idx = String(startIndex + i).padStart(2, "0");
    const email = `pfs${mmdd}${idx}@yopmail.com`;
    emails.push(email);
  }
  return emails;
}

// Main runner
function run() {
  const args = process.argv.slice(2);
  const count = parseInt(args[0], 10) || 5; // default 5 emails
  let startIndex;

  if (args[1] !== undefined) {
    // If user passed starting index
    startIndex = parseInt(args[1], 10);
  } else {
    // Otherwise, try to read from file
    if (fs.existsSync(INDEX_FILE)) {
      startIndex = parseInt(fs.readFileSync(INDEX_FILE, "utf-8"), 10) + 1;
    } else {
      startIndex = 0;
    }
  }

  const emails = generateEmails(count, startIndex);

  // Save to emails.txt
  fs.writeFileSync(EMAIL_FILE, emails.join("\n"), "utf-8");

  // Save the last used index to last_index.txt
  const lastIndex = startIndex + count - 1;
  fs.writeFileSync(INDEX_FILE, String(lastIndex), "utf-8");

  console.log(`✅ Generated ${count} emails starting from index ${startIndex}`);
  console.log(`📂 Saved to ${EMAIL_FILE}`);
  console.log(emails);
}

run();
