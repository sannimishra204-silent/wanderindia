/**
 * WanderIndia V2 - ANTI-01 Verification Test Suite
 * File: tests/test-anti-01.js
 *
 * Verifies Ticket ANTI-01:
 * 1. Correct browser script loading order in planner.html:
 *    - data/discovery.js (preserved existing dependency)
 *    - data/planner-rates.js
 *    - planner-budget-engine.js
 *    - planner-traveller-engine.js
 *    - planner.js
 * 2. Proper exposure of browser global namespaces on window object.
 * 3. End-to-end mathematical compatibility across modules.
 * 4. UI Shell Additions in planner.html:
 *    - Trip days & Accommodation nights separate inputs
 *    - Adults, Children, and Infants separate inputs
 *    - Suggested rooms & manually selected rooms
 *    - 6 canonical expense categories (Amount, Status, Notes, Source)
 *    - Explicit contingency percentage input (0-100%, no preselected value)
 *    - Accessible warning and error containers with appropriate aria-live attributes
 */

const fs = require("fs");
const path = require("path");
const assert = require("assert");

let totalTests = 0;
let passedTests = 0;

function runTest(testName, testFn) {
  totalTests++;
  try {
    testFn();
    console.log(`[PASS] Test ${totalTests}: ${testName}`);
    passedTests++;
  } catch (err) {
    console.error(`[FAIL] Test ${totalTests}: ${testName}`);
    console.error("       Error:", err.message);
    if (err.stack) {
      console.error("       Stack:", err.stack.split("\n").slice(1, 4).join("\n"));
    }
  }
}

console.log("================================================================");
console.log("  WANDERINDIA V2 - TICKET ANTI-01 VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

const htmlPath = path.resolve(__dirname, "../frontend/planner.html");
const htmlContent = fs.readFileSync(htmlPath, "utf8");

// -----------------------------------------------------------------------------
// 1. Script Loading Order Verification in planner.html
// -----------------------------------------------------------------------------
runTest("planner.html contains all 5 scripts in the exact required sequence", () => {
  const scriptRegex = /<script\s+src=["']([^"']+)["']><\/script>/gi;
  const scriptSources = [];
  let match;
  while ((match = scriptRegex.exec(htmlContent)) !== null) {
    scriptSources.push(match[1]);
  }

  const expectedOrder = [
    "data/discovery.js",
    "data/planner-rates.js",
    "scripts/planner-budget-engine.js",
    "scripts/planner-traveller-engine.js",
    "scripts/planner.js"
  ];

  assert.strictEqual(scriptSources.length, 5, `Expected 5 scripts, found: ${scriptSources.length}`);
  expectedOrder.forEach((expectedSrc, idx) => {
    assert.strictEqual(scriptSources[idx], expectedSrc, `Script at index ${idx} must be '${expectedSrc}', received: '${scriptSources[idx]}'`);
  });
});

// -----------------------------------------------------------------------------
// 2. Physical File Existence on Disk
// -----------------------------------------------------------------------------
runTest("All referenced script files physically exist on disk", () => {
  const scripts = [
    "data/discovery.js",
    "data/planner-rates.js",
    "scripts/planner-budget-engine.js",
    "scripts/planner-traveller-engine.js",
    "scripts/planner.js"
  ];

  scripts.forEach(scriptRel => {
    const absPath = path.resolve(__dirname, "..", "frontend", scriptRel);
    assert.strictEqual(fs.existsSync(absPath), true, `File must exist: ${absPath}`);
  });
});

// -----------------------------------------------------------------------------
// 3. Simulated Browser Global Exposure
// -----------------------------------------------------------------------------
runTest("Simulated browser execution defines all 3 V2 global namespaces", () => {
  const simulatedWindow = {};
  global.window = simulatedWindow;

  const ratesCode = fs.readFileSync(path.resolve(__dirname, "../frontend/data/planner-rates.js"), "utf8");
  const budgetCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner-budget-engine.js"), "utf8");
  const travellerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner-traveller-engine.js"), "utf8");

  const vm = require("vm");
  const context = vm.createContext({ window: simulatedWindow, console: console });

  vm.runInContext(ratesCode, context);
  assert.ok(simulatedWindow.WANDERINDIA_PLANNER_RATES, "window.WANDERINDIA_PLANNER_RATES must be defined");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_PLANNER_RATES.getDailyRates, "function");

  vm.runInContext(budgetCode, context);
  assert.ok(simulatedWindow.WANDERINDIA_BUDGET_ENGINE, "window.WANDERINDIA_BUDGET_ENGINE must be defined");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_BUDGET_ENGINE.calculateItemizedBudget, "function");

  vm.runInContext(travellerCode, context);
  assert.ok(simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE, "window.WANDERINDIA_TRAVELLER_ENGINE must be defined");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE.calculateSuggestedRooms, "function");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE.calculateAccommodationExpense, "function");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE.calculateFoodExpense, "function");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE.validateTripDuration, "function");
  assert.strictEqual(typeof simulatedWindow.WANDERINDIA_TRAVELLER_ENGINE.adaptLegacyV1Trip, "function");

  delete global.window;
});

// -----------------------------------------------------------------------------
// 4. Inter-Module Pipeline Sanity Check
// -----------------------------------------------------------------------------
runTest("V2 engines interoperate without error or floating-point drift", () => {
  const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");
  const budgetEngine = require("../frontend/scripts/planner-budget-engine.js");

  const roomsSugg = travellerEngine.calculateSuggestedRooms(2, 1, 0);
  assert.strictEqual(roomsSugg.suggestedRooms, 1);

  const accExp = travellerEngine.calculateAccommodationExpense(1, 3, 4000);
  assert.strictEqual(accExp.expense.amount, 12000);

  const foodExp = travellerEngine.calculateFoodExpense(
    { adults: 2, children: 1, infants: 0 },
    { adultDailyRate: 1000, childDailyRate: 500, infantDailyRate: 0 },
    4
  );
  assert.strictEqual(foodExp.expense.amount, 10000);

  const budgetResult = budgetEngine.calculateItemizedBudget({
    expenses: {
      accommodation: accExp.expense,
      food: foodExp.expense,
      intercityTransport: null,
      localTransport: null,
      activities: null,
      miscellaneous: null
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 1, infants: 0 }
  });

  assert.strictEqual(budgetResult.success, true);
  assert.strictEqual(budgetResult.data.summary.knownSubtotal, 22000);
  assert.strictEqual(budgetResult.data.summary.contingencyAmount, 2200);
  assert.strictEqual(budgetResult.data.summary.knownTotal, 24200);
  assert.strictEqual(budgetResult.data.isComplete, false, "Incomplete because 4 categories are unavailable");
});

// -----------------------------------------------------------------------------
// 5. UI Shell: Duration Inputs (Trip Days & Accommodation Nights)
// -----------------------------------------------------------------------------
runTest("planner.html contains separate inputs for trip days and accommodation nights", () => {
  assert.ok(htmlContent.includes('id="duration-number"'), "Trip days input (#duration-number) must exist");
  assert.ok(htmlContent.includes('id="nights-number"'), "Accommodation nights input (#nights-number) must exist");
  assert.ok(htmlContent.includes('id="nights-minus"'), "Accommodation nights minus button must exist");
  assert.ok(htmlContent.includes('id="nights-plus"'), "Accommodation nights plus button must exist");
  assert.ok(htmlContent.includes('id="nights-error"'), "Accommodation nights error container (#nights-error) must exist");
  assert.ok(htmlContent.includes('id="nights-warning"'), "Accommodation nights warning container (#nights-warning) must exist");
});

// -----------------------------------------------------------------------------
// 6. UI Shell: Travellers (Adults, Children, Infants)
// -----------------------------------------------------------------------------
runTest("planner.html contains separate inputs for adults, children, and infants with min=0 on adults", () => {
  assert.ok(htmlContent.includes('id="adults-count"'), "Adults input (#adults-count) must exist");
  assert.ok(htmlContent.includes('id="children-count"'), "Children input (#children-count) must exist");
  assert.ok(htmlContent.includes('id="infants-count"'), "Infants input (#infants-count) must exist");
  assert.ok(htmlContent.includes('id="infants-minus"'), "Infants minus button must exist");
  assert.ok(htmlContent.includes('id="infants-plus"'), "Infants plus button must exist");
  assert.ok(htmlContent.includes('id="travellers-error"'), "Travellers error container must exist");
  assert.ok(htmlContent.includes('id="travellers-warning"'), "Travellers warning container must exist");

  // Verify Adults input has min="0" and preserves default value="2"
  const adultsMatch = htmlContent.match(/<input[^>]+id=["']adults-count["'][^>]*>/i);
  assert.ok(adultsMatch, "Must find input with id='adults-count'");
  const adultsTag = adultsMatch[0];
  assert.ok(adultsTag.includes('min="0"'), "Adults input must have min='0'");
  assert.ok(adultsTag.includes('value="2"'), "Adults input must preserve default value='2'");
});

// -----------------------------------------------------------------------------
// 7. UI Shell: Room Allocation (Suggested & Manually Selected)
// -----------------------------------------------------------------------------
runTest("planner.html contains suggested rooms and manually selected rooms controls", () => {
  assert.ok(htmlContent.includes('id="suggested-rooms"'), "Suggested rooms element (#suggested-rooms) must exist");
  assert.ok(htmlContent.includes('id="suggested-rooms-badge"'), "Suggested rooms badge (#suggested-rooms-badge) must exist");
  assert.ok(htmlContent.includes('id="rooms-count"'), "Selected rooms input (#rooms-count) must exist");
  assert.ok(htmlContent.includes('id="rooms-minus"'), "Rooms minus button must exist");
  assert.ok(htmlContent.includes('id="rooms-plus"'), "Rooms plus button must exist");
  assert.ok(htmlContent.includes('id="rooms-error"'), "Rooms error container (#rooms-error) must exist");
  assert.ok(htmlContent.includes('id="rooms-advisory"'), "Rooms advisory container (#rooms-advisory) must exist");
});

// -----------------------------------------------------------------------------
// 8. UI Shell: Six Canonical Expense Categories (Amount, Status, Notes, Source)
// -----------------------------------------------------------------------------
runTest("planner.html contains all 6 itemized categories with amount, status, notes, and source", () => {
  const categories = [
    { key: "intercity", label: "Intercity Transport" },
    { key: "accommodation", label: "Accommodation" },
    { key: "food", label: "Food & Dining" },
    { key: "local", label: "Local Transport" },
    { key: "activities", label: "Activities" },
    { key: "miscellaneous", label: "Miscellaneous" }
  ];

  categories.forEach(cat => {
    assert.ok(htmlContent.includes(`id="expense-${cat.key}-amount"`), `Amount input for ${cat.key} must exist`);
    assert.ok(htmlContent.includes(`id="expense-${cat.key}-status"`), `Status dropdown for ${cat.key} must exist`);
    assert.ok(htmlContent.includes(`id="expense-${cat.key}-notes"`), `Notes input for ${cat.key} must exist`);
    assert.ok(htmlContent.includes(`id="expense-${cat.key}-source"`), `Source input for ${cat.key} must exist`);
  });

  assert.ok(htmlContent.includes('id="expenses-error"'), "Expenses error container must exist");
  assert.ok(htmlContent.includes('id="expenses-warning"'), "Expenses warning container must exist");
});

// -----------------------------------------------------------------------------
// 9. UI Shell: Explicit Contingency Percentage Input (0-100%, No Preselected Value)
// -----------------------------------------------------------------------------
runTest("planner.html contains an explicit contingency input without silent preselected value", () => {
  assert.ok(htmlContent.includes('id="contingency-percentage"'), "Contingency input (#contingency-percentage) must exist");
  assert.ok(htmlContent.includes('id="contingency-error"'), "Contingency error container must exist");
  assert.ok(htmlContent.includes('min="0"'), "Contingency input must have min=0");
  assert.ok(htmlContent.includes('max="100"'), "Contingency input must have max=100");

  // Verify that value is NOT preselected on #contingency-percentage
  const contingencyTagMatch = htmlContent.match(/<input[^>]+id=["']contingency-percentage["'][^>]*>/i);
  assert.ok(contingencyTagMatch, "Must find input with id='contingency-percentage'");
  const tagStr = contingencyTagMatch[0];
  assert.strictEqual(/value=["'][^"']*["']/i.test(tagStr), false, "Contingency percentage must NOT have a preselected value attribute");
});

// -----------------------------------------------------------------------------
// 10. UI Shell: Accessible Warning & Error Containers with ARIA Attributes
// -----------------------------------------------------------------------------
runTest("Warning and error containers use appropriate role and aria-live attributes", () => {
  const advisories = ["rooms-advisory", "travellers-warning", "nights-warning", "expenses-warning"];
  advisories.forEach(advId => {
    const hasRoleStatus = htmlContent.includes(`id="${advId}"`) && htmlContent.includes('role="status"') && htmlContent.includes('aria-live="polite"');
    assert.ok(hasRoleStatus, `Container #${advId} must have role='status' and aria-live='polite'`);
  });

  const errors = ["nights-error", "rooms-error", "contingency-error", "expenses-error", "travellers-error"];
  errors.forEach(errId => {
    const hasRoleAlert = htmlContent.includes(`id="${errId}"`) && htmlContent.includes('role="alert"');
    assert.ok(hasRoleAlert, `Container #${errId} must have role='alert'`);
  });
});

console.log("\n================================================================");
console.log(`  TEST RESULTS: ${passedTests} PASSED, ${totalTests - passedTests} FAILED    `);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
