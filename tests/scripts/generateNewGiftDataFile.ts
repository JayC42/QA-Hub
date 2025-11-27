// tests/scripts/generateNewGiftDataFile.ts
// description: generate new gift data
// run script with:
// npx ts-node tests/scripts/generateNewGiftDataFile.ts
// view output file at text/newgift.txt
// then run the create_gift.spec.ts test to use the new data file

const fs = require('fs/promises');
const path = require('path');
// --- CRITICAL PATH ADJUSTMENT HERE ---
// Corrected path: from 'tests/scripts/' to 'tests/utils/' is '../utils/'
const { generateDynamicGiftFields } = require('../utils/giftDataGenerator'); // PATH FIXED

const NEW_GIFT_DATA_PATH = path.resolve(__dirname, '../../text/newgift.txt');

function parseKeyValueData(dataString: string): { [key: string]: string } {
  const data: { [key: string]: string } = {};
  dataString.split('\n').forEach((line: string) => {
    const trimmedLine = line.trim();
    if (trimmedLine) {
      const parts = trimmedLine.split(/:(.*)/s);
      if (parts.length >= 2) {
        data[parts[0].trim() as string] = parts[1].trim();
      }
    }
  });
  return data;
}

function formatDataToText(data: { [key: string]: string }): string {
  let formattedText = '';
  for (const key in data) {
    if (Object.prototype.hasOwnProperty.call(data, key)) {
      const value = data[key];
      if (key === 'Description') {
        formattedText += `${key}: ${value.trim()}\n`;
      } else {
        formattedText += `${key}: ${value}\n`;
      }
    }
  }
  return formattedText.trim();
}

async function main() {
  console.log('--- Starting newgift.txt generation script ---');
  console.log(`Working directory: ${process.cwd()}`);
  console.log(`__dirname (script location): ${__dirname}`);
  console.log(`Resolved NEW_GIFT_DATA_PATH: ${NEW_GIFT_DATA_PATH}`);

  let staticData: { [key: string]: string } = {};

  try {
    console.log('Step 1: Attempting to read existing newgift.txt...');
    const rawContent = await fs.readFile(NEW_GIFT_DATA_PATH, 'utf-8');
    staticData = parseKeyValueData(rawContent);
    console.log('Step 1: Existing static data loaded:', staticData);
  } catch (error: unknown) {
    if (typeof error === 'object' && error !== null && 'code' in error && (error as { code: string }).code === 'ENOENT') {
      console.warn(`Step 1: Warning: ${NEW_GIFT_DATA_PATH} not found. Providing default fixed values.`);
      staticData = {
        // 'Category': '尊貴禮品',
        'PoolQuota': '10',
        'Times': '500',
      };
      console.log('Step 1: Default fixed data initialized.');
    } else {
      console.error('Step 1: CRITICAL ERROR: Failed to read newgift.txt for initial template:', error);
      throw error;
    }
  }

  console.log('Step 2: Generating dynamic fields from utils/giftDataGenerator.ts...');
  const dynamicFields = await generateDynamicGiftFields();
  console.log('Step 2: Dynamically generated fields:', dynamicFields);

  const finalGiftData: { [key: string]: string } = { ...staticData, ...dynamicFields };
  console.log('Step 3: Merged final gift data:');

  const formattedOutput = formatDataToText(finalGiftData);
  // console.log('Step 4: Formatted output for newgift.txt:\n---\n', formattedOutput, '\n---');
  console.log('Step 4: Written formatted output to newgift.txt');

  try {
    console.log(`Step 5: Attempting to write to ${NEW_GIFT_DATA_PATH}...`);
    const dir = path.dirname(NEW_GIFT_DATA_PATH);
    console.log(`Step 6: Checking if directory exists: ${dir}`);
    await fs.mkdir(dir, { recursive: true });
    console.log(`Step 7: Directory confirmed/created: ${dir}`);

    await fs.writeFile(NEW_GIFT_DATA_PATH, formattedOutput, 'utf-8');
    console.log('Step 8: Successfully wrote newgift.txt!');
  } catch (error: unknown) {
    console.error('Error: CRITICAL ERROR: Failed to write to newgift.txt:', error);
    throw error;
  }
  console.log('--- Finished newgift.txt generation script successfully ---');
}

main().catch((error: unknown) => {
  console.error('\n!!! SCRIPT FAILED UNEXPECTEDLY !!!');
  if (error instanceof Error) {
    console.error('Error message:', error.message);
    console.error('Error stack:', error.stack);
  } else {
    console.error('Unknown error:', error);
  }
  process.exit(1);
});


//run script with:
// npx ts-node tests/scripts/generateNewGiftDataFile.ts
// view output file at text/newgift.txt
// then run the create_gift.spec.ts test to use the new data file
