/**
 * ANTI-04B Verification Test Suite
 *
 * Verifies First-Time User Guidance & Form Clarity for WanderIndia Smart Trip Planner V2:
 * 1. Contingency Cushion Percentage guidance (no default, user must enter, exact text)
 * 2. All 6 expense category descriptions (exact required descriptions)
 * 3. Amount (₹) helper text and placeholder ("Enter total amount")
 * 4. Status explanations for all 4 canonical values (estimated, user_entered, published, unavailable)
 * 5. Notes helper text and placeholder ("Example: 2 rooms for 4 nights")
 * 6. Source helper text and placeholder ("Example: Hotel website, booking confirmation")
 * 7. Engine and schema integrity (no engine modifications, canonical status values preserved)
 */

const fs = require("fs");
const path = require("path");
const assert = require("assert");

console.log("================================================================");
console.log("  WANDERINDIA V2 - TICKET ANTI-04B VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

let passedCount = 0;
let failedCount = 0;

function runTest(testName, fn) {
  try {
    fn();
    console.log(`[PASS] ${testName}`);
    passedCount++;
  } catch (err) {
    console.error(`[FAIL] ${testName}`);
    console.error(`       Error: ${err.message}`);
    failedCount++;
  }
}

const htmlPath = path.resolve(__dirname, "../frontend/planner.html");
const cssPath = path.resolve(__dirname, "../frontend/styles/planner.css");
const htmlContent = fs.readFileSync(htmlPath, "utf-8");
const cssContent = fs.readFileSync(cssPath, "utf-8");

// -----------------------------------------------------------------------------
// 1. Contingency Cushion Percentage Guidance
// -----------------------------------------------------------------------------
runTest("Contingency Cushion Percentage contains required helper text and no silent default", () => {
  const expectedText = "Extra budget kept aside for unexpected expenses. Example: 10% means an additional 10% of your known expenses.";
  assert.ok(
    htmlContent.includes(expectedText),
    `Contingency hint must contain: "${expectedText}"`
  );

  const contingencyInputMatch = htmlContent.match(/<input[^>]+id=["']contingency-percentage["'][^>]*>/i);
  assert.ok(contingencyInputMatch, "Must find input #contingency-percentage");
  const tag = contingencyInputMatch[0];
  assert.ok(!tag.includes('value="'), "Contingency input must not have a default value attribute");
});

// -----------------------------------------------------------------------------
// 2. Expense Category Descriptions
// -----------------------------------------------------------------------------
runTest("All six expense categories contain their exact required descriptions", () => {
  const expectedDescriptions = [
    { cat: "intercityTransport", desc: "Travel cost to reach your destination, such as train, bus or flight." },
    { cat: "accommodation", desc: "Total hotel or stay cost for your trip." },
    { cat: "food", desc: "Expected total cost of meals and drinks." },
    { cat: "localTransport", desc: "Auto, taxi, bus or other travel within the destination." },
    { cat: "activities", desc: "Entry tickets, tours and other activities." },
    { cat: "miscellaneous", desc: "Other expenses such as shopping, tips or extra charges." }
  ];

  expectedDescriptions.forEach(({ cat, desc }) => {
    assert.ok(
      htmlContent.includes(desc),
      `Category '${cat}' must display description: "${desc}"`
    );
  });
});

// -----------------------------------------------------------------------------
// 3. Amount (₹) Helper Text and Placeholder
// -----------------------------------------------------------------------------
runTest("Amount fields have required helper text and placeholder='Enter total amount'", () => {
  const expectedHelper = "Enter the total expected cost for this category, not the per-person amount.";
  assert.ok(htmlContent.includes(expectedHelper), `Must contain amount helper text: "${expectedHelper}"`);

  const categories = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  categories.forEach(cat => {
    const regex = new RegExp(`<input[^>]+id=["']expense-${cat}-amount["'][^>]*>`, "i");
    const match = htmlContent.match(regex);
    assert.ok(match, `Must find amount input for '${cat}'`);
    assert.ok(
      match[0].includes('placeholder="Enter total amount"'),
      `Amount input for '${cat}' must have placeholder="Enter total amount"`
    );
  });
});

// -----------------------------------------------------------------------------
// 4. Status Explanations for all 4 Canonical Options
// -----------------------------------------------------------------------------
runTest("Status guide and options explain all 4 canonical statuses without modifying values", () => {
  const statusDefinitions = [
    { status: "estimated", explanation: "An approximate price, not yet confirmed." },
    { status: "user_entered", explanation: "An amount manually entered by you." },
    { status: "published", explanation: "A price confirmed from an official published source." },
    { status: "unavailable", explanation: "The price is not known yet." }
  ];

  statusDefinitions.forEach(({ status, explanation }) => {
    assert.ok(htmlContent.includes(status), `Must contain canonical status '${status}'`);
    assert.ok(
      htmlContent.includes(explanation),
      `Must contain explanation for '${status}': "${explanation}"`
    );
  });

  // Verify status legend bar exists in HTML and is styled in CSS
  assert.ok(htmlContent.includes('class="status-legend-bar"'), "Must contain .status-legend-bar");
  assert.ok(cssContent.includes('.status-legend-bar'), "Must have styles for .status-legend-bar");
});

// -----------------------------------------------------------------------------
// 5. Notes Helper Text and Placeholder
// -----------------------------------------------------------------------------
runTest("Notes fields have required helper text and placeholder='Example: 2 rooms for 4 nights'", () => {
  const expectedHelper = "Add a short detail about what this expense includes.";
  assert.ok(htmlContent.includes(expectedHelper), `Must contain notes helper text: "${expectedHelper}"`);

  const categories = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  categories.forEach(cat => {
    const regex = new RegExp(`<input[^>]+id=["']expense-${cat}-notes["'][^>]*>`, "i");
    const match = htmlContent.match(regex);
    assert.ok(match, `Must find notes input for '${cat}'`);
    assert.ok(
      match[0].includes('placeholder="Example: 2 rooms for 4 nights"'),
      `Notes input for '${cat}' must have placeholder="Example: 2 rooms for 4 nights"`
    );
  });
});

// -----------------------------------------------------------------------------
// 6. Source Helper Text and Placeholder
// -----------------------------------------------------------------------------
runTest("Source fields have required helper text and placeholder='Example: Hotel website, booking confirmation'", () => {
  const expectedHelper = "Where did you get this price?";
  assert.ok(htmlContent.includes(expectedHelper), `Must contain source helper text: "${expectedHelper}"`);

  const categories = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  categories.forEach(cat => {
    const regex = new RegExp(`<input[^>]+id=["']expense-${cat}-source["'][^>]*>`, "i");
    const match = htmlContent.match(regex);
    assert.ok(match, `Must find source input for '${cat}'`);
    assert.ok(
      match[0].includes('placeholder="Example: Hotel website, booking confirmation"'),
      `Source input for '${cat}' must have placeholder="Example: Hotel website, booking confirmation"`
    );
  });
});

// -----------------------------------------------------------------------------
// 7. Calculation Engines & Canonical Contracts Remain Strictly Untouched
// -----------------------------------------------------------------------------
runTest("Engines and public APIs remain completely intact", () => {
  const budgetEngine = require("../frontend/scripts/planner-budget-engine.js");
  const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");

  assert.deepStrictEqual(
    budgetEngine.VALID_STATUSES,
    ["estimated", "user_entered", "published", "unavailable"]
  );
  assert.deepStrictEqual(
    budgetEngine.CATEGORIES,
    ["intercityTransport", "accommodation", "food", "localTransport", "activities", "miscellaneous"]
  );
  assert.strictEqual(typeof travellerEngine.calculateSuggestedRooms, "function");
  assert.strictEqual(typeof travellerEngine.calculateAccommodationExpense, "function");
  assert.strictEqual(typeof travellerEngine.calculateFoodExpense, "function");
});

// -----------------------------------------------------------------------------
// Summary
// -----------------------------------------------------------------------------
console.log("\n================================================================");
console.log(`  TEST RESULTS: ${passedCount} PASSED, ${failedCount} FAILED    `);
console.log("================================================================\n");

if (failedCount > 0) {
  process.exit(1);
}
