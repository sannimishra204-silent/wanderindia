/**
 * WanderIndia V2 - ANTI-03 Verification Test Suite
 * File: tests/test-anti-03.js
 *
 * Verifies Ticket ANTI-03 (V2 Saved-Trip Validation & Restore Integrity):
 * 1. A valid V2 payload with all six valid expense categories.
 * 2. All six categories present and correctly validated.
 * 3. Missing expense category (rejection).
 * 4. Missing canonical field (rejection).
 * 5. Invalid amount type (rejection).
 * 6. Negative amount (rejection).
 * 7. NaN and Infinity (rejection).
 * 8. Explicit zero amount (valid).
 * 9. Null amount with unavailable status (valid).
 * 10. Numeric amount with unavailable status (rejection).
 * 11. Null amount with a known status (rejection).
 * 12. Invalid expense status (rejection).
 * 13. Invalid currency (rejection).
 * 14. Invalid notes/source types (rejection).
 * 15. Invalid contingency values (rejection).
 * 16. Null contingency (valid).
 * 17. Invalid V2 payload is rejected on restoration.
 * 18. Invalid V2 localStorage content remains byte-for-byte unchanged.
 * 19. Valid V2 payload restores without mutation.
 * 20. Existing V1 compatibility and explicit-save behavior remain intact.
 * 21. Lowercase currency is rejected (exact canonical match required).
 * 22. Whitespace-padded currency is rejected (no .trim() normalization).
 * 23. Uppercase status is rejected (exact canonical match required).
 * 24. Whitespace-padded status is rejected (no .trim() normalization).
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
console.log("  WANDERINDIA V2 - TICKET ANTI-03 VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

// Load modules
const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");
const budgetEngine = require("../frontend/scripts/planner-budget-engine.js");
const plannerModule = require("../frontend/scripts/planner.js");

// -----------------------------------------------------------------------------
// Helper: Generator for a canonical base valid V2 payload
// -----------------------------------------------------------------------------
function createBaseValidV2Payload() {
  return {
    schema_version: "2.0",
    savedAt: "2026-11-05T10:00:00.000Z",
    departureCity: "Mumbai",
    destination: "goa",
    duration: 5,
    tripDays: 5,
    accommodationNights: 4,
    adults: 2,
    children: 1,
    infants: 0,
    travellers: { adults: 2, children: 1, infants: 0, total: 3 },
    rooms: { suggested: 1, selected: 1 },
    contingencyPercentage: 10,
    expenses: {
      intercityTransport: { amount: 6000, currency: "INR", status: "user_entered", notes: "Train bookings", source: "IRCTC" },
      accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      food: { amount: 4000, currency: "INR", status: "estimated", notes: "Daily dining", source: null },
      localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      activities: { amount: 2500, currency: "INR", status: "published", notes: "Boat cruise", source: "Goa Tourism" },
      miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
    },
    totalBudget: "40000",
    interests: ["culture", "food"],
    travelStyle: "balanced"
  };
}

// -----------------------------------------------------------------------------
// Helper: Simulated browser environment factory
// -----------------------------------------------------------------------------
function createSimulatedEnv(initialStorage = {}) {
  const store = Object.assign({}, initialStorage);
  const setItemCalls = [];
  const removeItemCalls = [];

  const localStorageMock = {
    getItem: (key) => (key in store ? store[key] : null),
    setItem: (key, val) => {
      setItemCalls.push({ key, val });
      store[key] = String(val);
    },
    removeItem: (key) => {
      removeItemCalls.push(key);
      delete store[key];
    },
    clear: () => {
      Object.keys(store).forEach(k => delete store[k]);
    },
    _getStore: () => store,
    _getSetItemCalls: () => setItemCalls,
    _getRemoveItemCalls: () => removeItemCalls
  };

  const elements = {};
  function makeElement(id, tag = "div", initialProps = {}) {
    const el = {
      id: id,
      tagName: tag.toUpperCase(),
      value: "",
      textContent: "",
      innerHTML: "",
      hidden: false,
      checked: false,
      attributes: {},
      classList: {
        classes: new Set(),
        add: function(c) { this.classes.add(c); },
        remove: function(c) { this.classes.delete(c); },
        contains: function(c) { return this.classes.has(c); },
        toggle: function(c, force) {
          if (force !== undefined) {
            if (force) this.classes.add(c); else this.classes.delete(c);
          } else {
            if (this.classes.has(c)) this.classes.delete(c); else this.classes.add(c);
          }
        }
      },
      listeners: {},
      addEventListener: function(event, handler) {
        if (!this.listeners[event]) this.listeners[event] = [];
        this.listeners[event].push(handler);
      },
      click: function() {
        if (this.listeners["click"]) {
          this.listeners["click"].forEach(fn => fn({ preventDefault: () => {} }));
        }
      },
      setAttribute: function(k, v) { this.attributes[k] = String(v); },
      getAttribute: function(k) { return this.attributes[k] || null; },
      removeAttribute: function(k) { delete this.attributes[k]; },
      reset: function() { this.value = ""; },
      scrollIntoView: function() {},
      focus: function() {}
    };
    Object.assign(el, initialProps);
    elements[id] = el;
    return el;
  }

  const formEl = makeElement("planner-form", "form");
  makeElement("departure-city", "input", { value: "Mumbai" });
  makeElement("planner-destination", "select", { value: "goa" });
  makeElement("duration-range", "input", { value: "5" });
  makeElement("duration-number", "input", { value: "5" });
  makeElement("duration-badge", "span", { textContent: "5 Days" });

  makeElement("nights-number", "input", { value: "4" });
  makeElement("nights-minus", "button");
  makeElement("nights-plus", "button");
  makeElement("nights-badge", "span", { textContent: "4 Nights" });

  makeElement("adults-count", "input", { value: "2" });
  makeElement("adults-minus", "button");
  makeElement("adults-plus", "button");
  makeElement("children-count", "input", { value: "0" });
  makeElement("children-minus", "button");
  makeElement("children-plus", "button");
  makeElement("infants-count", "input", { value: "0" });
  makeElement("infants-minus", "button");
  makeElement("infants-plus", "button");

  makeElement("rooms-count", "input", { value: "1" });
  makeElement("rooms-minus", "button");
  makeElement("rooms-plus", "button");
  makeElement("suggested-rooms", "input", { value: "1" });
  makeElement("suggested-rooms-badge", "span", { textContent: "1 Room Suggested" });

  makeElement("contingency-percentage", "input", { value: "" });
  makeElement("total-budget", "input", { value: "" });
  makeElement("budget-preview", "div");
  makeElement("destination-preview-pill", "div", { hidden: true });
  makeElement("btn-reset", "button");

  makeElement("planner-empty-state", "div", { hidden: false });
  makeElement("planner-output", "div", { hidden: true });
  makeElement("btn-save-trip", "button");
  makeElement("btn-print-trip", "button");
  makeElement("btn-regenerate", "button");
  makeElement("save-status-msg", "div");

  makeElement("saved-trip-alert", "aside", { hidden: true });
  makeElement("saved-trip-summary", "span");
  makeElement("btn-dismiss-saved-alert", "button");
  makeElement("btn-clear-saved", "button");

  makeElement("destination-error", "p", { hidden: true });
  makeElement("departure-city-error", "p", { hidden: true });
  makeElement("duration-error", "p", { hidden: true });
  makeElement("travellers-error", "p", { hidden: true });

  const expensePrefixes = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  expensePrefixes.forEach(prefix => {
    makeElement(`expense-${prefix}-amount`, "input");
    makeElement(`expense-${prefix}-status`, "select", { value: "unavailable" });
    makeElement(`expense-${prefix}-notes`, "input");
    makeElement(`expense-${prefix}-source`, "input");
  });

  const interestsList = ["culture", "nature", "food", "adventure", "beaches", "wellness"];
  const interestCheckboxes = interestsList.map(val => {
    const el = makeElement(`interest-${val}`, "input", { value: val, checked: ["culture", "nature", "food"].includes(val) });
    el.name = "interests";
    return el;
  });

  const travelStyles = ["budget", "balanced", "premium"];
  const travelStyleRadios = travelStyles.map(val => {
    const el = makeElement(`style-${val}`, "input", { value: val, checked: val === "balanced" });
    el.name = "travelStyle";
    return el;
  });

  const docMock = {
    addEventListener: (event, fn) => {
      if (event === "DOMContentLoaded") {
        fn();
      }
    },
    querySelector: (sel) => {
      if (sel.startsWith("#")) {
        return elements[sel.slice(1)] || null;
      }
      if (sel === 'input[name="travelStyle"]:checked') {
        return travelStyleRadios.find(r => r.checked) || null;
      }
      if (sel.startsWith('input[name="travelStyle"][value=')) {
        const valMatch = sel.match(/value="([^"]+)"/);
        const val = valMatch ? valMatch[1] : null;
        return travelStyleRadios.find(r => r.value === val) || null;
      }
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === 'input[name="interests"]:checked') {
        return interestCheckboxes.filter(b => b.checked);
      }
      if (sel === 'input[name="interests"]') {
        return interestCheckboxes;
      }
      return [];
    }
  };

  const windowMock = {
    localStorage: localStorageMock,
    document: docMock,
    location: { search: "" },
    innerWidth: 1024,
    print: () => {},
    WANDERINDIA_PLANNER_RATES: require("../frontend/data/planner-rates.js"),
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine
  };

  return {
    window: windowMock,
    document: docMock,
    localStorage: localStorageMock,
    elements: elements,
    interestCheckboxes: interestCheckboxes,
    travelStyleRadios: travelStyleRadios
  };
}

// -----------------------------------------------------------------------------
// 1. A valid V2 payload with all six valid expense categories
// -----------------------------------------------------------------------------
runTest("Test 1: A valid V2 payload with all six valid expense categories passes validation", () => {
  const payload = createBaseValidV2Payload();
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, true, "Valid V2 payload must pass");
  assert.strictEqual(val.errors.length, 0);
});

// -----------------------------------------------------------------------------
// 2. All six categories present and correctly validated
// -----------------------------------------------------------------------------
runTest("Test 2: All six categories are present and verified", () => {
  const payload = createBaseValidV2Payload();
  const expectedCategories = [
    "intercityTransport",
    "accommodation",
    "food",
    "localTransport",
    "activities",
    "miscellaneous"
  ];
  expectedCategories.forEach(cat => {
    assert.ok(cat in payload.expenses, `Category '${cat}' must be present in expenses`);
  });
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, true);
});

// -----------------------------------------------------------------------------
// 3. Missing expense category
// -----------------------------------------------------------------------------
runTest("Test 3: Missing expense category is rejected", () => {
  const payload = createBaseValidV2Payload();
  delete payload.expenses.miscellaneous; // only 5 categories present
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, false, "Must reject payload missing 'miscellaneous'");
  assert.ok(val.errors.some(e => e.includes("Missing required expense category 'miscellaneous'")));
});

// -----------------------------------------------------------------------------
// 4. Missing canonical field
// -----------------------------------------------------------------------------
runTest("Test 4: Missing canonical field in an expense category is rejected", () => {
  const fields = ["amount", "currency", "status", "notes", "source"];
  fields.forEach(field => {
    const payload = createBaseValidV2Payload();
    delete payload.expenses.intercityTransport[field];
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject when '${field}' is missing in intercityTransport`);
    assert.ok(val.errors.some(e => e.includes(`missing required field '${field}'`)));
  });
});

// -----------------------------------------------------------------------------
// 5. Invalid amount type
// -----------------------------------------------------------------------------
runTest("Test 5: Invalid amount type is rejected", () => {
  const invalidTypes = ["5000", true, {}, [], () => {}];
  invalidTypes.forEach(badAmount => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.amount = badAmount;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject amount of type ${typeof badAmount}`);
    assert.ok(val.errors.some(e => e.includes("amount must be a finite number or null")));
  });
});

// -----------------------------------------------------------------------------
// 6. Negative amount
// -----------------------------------------------------------------------------
runTest("Test 6: Negative amount is rejected", () => {
  const payload = createBaseValidV2Payload();
  payload.expenses.food.amount = -150;
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, false, "Must reject negative amount");
  assert.ok(val.errors.some(e => e.includes("cannot be negative")));
});

// -----------------------------------------------------------------------------
// 7. NaN and Infinity
// -----------------------------------------------------------------------------
runTest("Test 7: NaN and Infinity amounts are rejected", () => {
  [NaN, Infinity, -Infinity].forEach(valNum => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.amount = valNum;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject ${valNum}`);
    assert.ok(val.errors.some(e => e.includes("must be a finite number")));
  });
});

// -----------------------------------------------------------------------------
// 8. Explicit zero amount
// -----------------------------------------------------------------------------
runTest("Test 8: Explicit zero amount is valid with known status", () => {
  const payload = createBaseValidV2Payload();
  payload.expenses.activities.amount = 0;
  payload.expenses.activities.status = "user_entered";
  payload.expenses.activities.notes = "Free beach walk and sunset view";
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, true, "Explicit zero amount with user_entered status must be valid");
  assert.strictEqual(val.errors.length, 0);
});

// -----------------------------------------------------------------------------
// 9. Null amount with unavailable status
// -----------------------------------------------------------------------------
runTest("Test 9: Null amount with unavailable status is valid", () => {
  const payload = createBaseValidV2Payload();
  payload.expenses.accommodation.amount = null;
  payload.expenses.accommodation.status = "unavailable";
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, true, "amount: null with status: 'unavailable' must be valid");
});

// -----------------------------------------------------------------------------
// 10. Numeric amount with unavailable status
// -----------------------------------------------------------------------------
runTest("Test 10: Numeric amount with unavailable status is rejected", () => {
  // Positive amount with unavailable status
  const payload1 = createBaseValidV2Payload();
  payload1.expenses.accommodation.amount = 4000;
  payload1.expenses.accommodation.status = "unavailable";
  const val1 = plannerModule.validateV2TripPayload(payload1);
  assert.strictEqual(val1.isValid, false, "Numeric positive amount must not be unavailable");
  assert.ok(val1.errors.some(e => e.includes("has numeric amount") && e.includes("status is 'unavailable'")));

  // Zero amount with unavailable status (unavailable must retain a null amount)
  const payload2 = createBaseValidV2Payload();
  payload2.expenses.accommodation.amount = 0;
  payload2.expenses.accommodation.status = "unavailable";
  const val2 = plannerModule.validateV2TripPayload(payload2);
  assert.strictEqual(val2.isValid, false, "Zero amount must not be marked unavailable; unavailable requires null amount");
  assert.ok(val2.errors.some(e => e.includes("status is 'unavailable'")));
});

// -----------------------------------------------------------------------------
// 11. Null amount with a known status
// -----------------------------------------------------------------------------
runTest("Test 11: Null amount with a known status is rejected", () => {
  ["estimated", "user_entered", "published"].forEach(status => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.amount = null;
    payload.expenses.food.status = status;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Null amount must be rejected when status is '${status}'`);
    assert.ok(val.errors.some(e => e.includes("has null amount but status is")));
  });
});

// -----------------------------------------------------------------------------
// 12. Invalid expense status
// -----------------------------------------------------------------------------
runTest("Test 12: Invalid expense status is rejected", () => {
  ["pending", "unknown", 123, true, null].forEach(badStatus => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.status = badStatus;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject invalid status: ${badStatus}`);
    assert.ok(val.errors.some(e => e.includes("has invalid status")));
  });
});

// -----------------------------------------------------------------------------
// 13. Invalid currency
// -----------------------------------------------------------------------------
runTest("Test 13: Invalid currency is rejected", () => {
  ["USD", "EUR", "GBP", "JPY", null, 123].forEach(badCurrency => {
    const payload = createBaseValidV2Payload();
    payload.expenses.intercityTransport.currency = badCurrency;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject invalid currency: ${badCurrency}`);
    assert.ok(val.errors.some(e => e.includes("has invalid currency")));
  });
});

// -----------------------------------------------------------------------------
// 14. Invalid notes/source types
// -----------------------------------------------------------------------------
runTest("Test 14: Invalid notes and source types are rejected", () => {
  // Invalid notes
  [123, true, {}, []].forEach(badNote => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.notes = badNote;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject notes of type ${typeof badNote}`);
    assert.ok(val.errors.some(e => e.includes("notes must be a string or null")));
  });

  // Invalid source
  [123, true, {}, ["official"]].forEach(badSource => {
    const payload = createBaseValidV2Payload();
    payload.expenses.food.source = badSource;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject source of type ${typeof badSource}`);
    assert.ok(val.errors.some(e => e.includes("source must be a string or null")));
  });
});

// -----------------------------------------------------------------------------
// 15. Invalid contingency values
// -----------------------------------------------------------------------------
runTest("Test 15: Invalid contingency values are rejected", () => {
  [-1, 101, 150, "10", NaN, Infinity, -Infinity].forEach(badContingency => {
    const payload = createBaseValidV2Payload();
    payload.contingencyPercentage = badContingency;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Must reject contingency: ${badContingency}`);
  });
});

// -----------------------------------------------------------------------------
// 16. Null contingency
// -----------------------------------------------------------------------------
runTest("Test 16: Null contingency is valid and never silently defaulted", () => {
  const payload = createBaseValidV2Payload();
  payload.contingencyPercentage = null;
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, true, "contingencyPercentage: null must be accepted");
  assert.strictEqual(payload.contingencyPercentage, null, "Contingency must remain null");
});

// -----------------------------------------------------------------------------
// 17. Invalid V2 payload is rejected on restoration
// -----------------------------------------------------------------------------
runTest("Test 17: Invalid V2 payload is rejected on restoration with polite user notice", () => {
  const invalidV2 = JSON.stringify({
    schema_version: "2.0",
    destination: "goa",
    tripDays: 5,
    contingencyPercentage: 10,
    expenses: {
      intercityTransport: { amount: "not_a_number", currency: "INR", status: "user_entered", notes: null, source: null }
      // missing other 5 categories
    }
  });

  const env = createSimulatedEnv({ wanderindia_saved_trip: invalidV2 });
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: { warn: () => {}, log: () => {} },
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine
  });

  vm.runInContext(plannerCode, context);

  // Active loaded trip must be null
  assert.strictEqual(env.window.WanderIndiaPlanner.getLoadedTripData(), null, "Loaded trip must be null on validation failure");

  // User notified via accessible alert banner
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false, "Alert banner must be displayed");
  assert.ok(env.elements["saved-trip-summary"].textContent.includes("could not be parsed"));

  // Form controls must NOT be populated with corrupted data
  assert.strictEqual(env.elements["expense-intercity-amount"].value, "");
});

// -----------------------------------------------------------------------------
// 18. Invalid V2 localStorage content remains byte-for-byte unchanged
// -----------------------------------------------------------------------------
runTest("Test 18: Invalid V2 localStorage content remains byte-for-byte unchanged", () => {
  const invalidV2 = JSON.stringify({
    schema_version: "2.0",
    destination: "varanasi",
    tripDays: 3,
    contingencyPercentage: -20, // invalid
    expenses: {
      // missing categories
    }
  });

  const env = createSimulatedEnv({ wanderindia_saved_trip: invalidV2 });
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: { warn: () => {}, log: () => {} },
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine
  });

  vm.runInContext(plannerCode, context);

  // 0 writes and 0 deletes
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0, "setItem must not be called");
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 0, "removeItem must not be called");

  // localStorage content remains 100% byte-for-byte identical
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), invalidV2, "Storage content must remain byte-for-byte identical");
  assert.strictEqual(env.window.WanderIndiaPlanner.getRawSavedTripString(), invalidV2);
});

// -----------------------------------------------------------------------------
// 19. Valid V2 payload restores without mutation
// -----------------------------------------------------------------------------
runTest("Test 19: Valid V2 payload restores accurately without storage mutation", () => {
  const validPayload = createBaseValidV2Payload();
  const validJson = JSON.stringify(validPayload);

  const env = createSimulatedEnv({ wanderindia_saved_trip: validJson });
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine
  });

  vm.runInContext(plannerCode, context);

  // 0 writes
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0, "Restoration must not write to localStorage");
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), validJson);

  // In-memory data matches without mutation
  const loaded = env.window.WanderIndiaPlanner.getLoadedTripData();
  assert.ok(loaded);
  assert.strictEqual(loaded.destination, "goa");
  assert.strictEqual(loaded.tripDays, 5);
  assert.strictEqual(loaded.accommodationNights, 4);
  assert.strictEqual(loaded.adults, 2);
  assert.strictEqual(loaded.children, 1);
  assert.strictEqual(loaded.infants, 0);
  assert.strictEqual(loaded.contingencyPercentage, 10);
  assert.strictEqual(loaded.expenses.intercityTransport.amount, 6000);
  assert.strictEqual(loaded.expenses.accommodation.amount, null);

  // Form controls populated
  assert.strictEqual(env.elements["departure-city"].value, "Mumbai");
  assert.strictEqual(env.elements["planner-destination"].value, "goa");
  assert.strictEqual(Number(env.elements["duration-number"].value), 5);
  assert.strictEqual(Number(env.elements["nights-number"].value), 4);
  assert.strictEqual(Number(env.elements["adults-count"].value), 2);
  assert.strictEqual(Number(env.elements["children-count"].value), 1);
  assert.strictEqual(Number(env.elements["infants-count"].value), 0);
  assert.strictEqual(Number(env.elements["contingency-percentage"].value), 10);
  assert.strictEqual(Number(env.elements["expense-intercity-amount"].value), 6000);
  assert.strictEqual(env.elements["expense-accommodation-amount"].value, "");
});

// -----------------------------------------------------------------------------
// 20. Existing V1 compatibility and explicit-save behavior remain intact
// -----------------------------------------------------------------------------
runTest("Test 20: Existing V1 compatibility and explicit Save Trip behavior remain intact", () => {
  const legacyV1 = JSON.stringify({
    destination: "goa",
    departureCity: "Pune",
    duration: 4,
    travellers: 3,
    totalBudget: "35000",
    travelStyle: "balanced",
    interests: ["beaches", "food"],
    savedAt: "2026-11-01T10:00:00.000Z"
  });

  const env = createSimulatedEnv({ wanderindia_saved_trip: legacyV1 });
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine
  });

  vm.runInContext(plannerCode, context);

  // 1. Loading legacy V1 never writes to localStorage
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), legacyV1);

  // 2. Form populated via in-memory V1 adapter
  assert.strictEqual(env.elements["departure-city"].value, "Pune");
  assert.strictEqual(env.elements["planner-destination"].value, "goa");
  assert.strictEqual(Number(env.elements["duration-number"].value), 4);
  assert.strictEqual(Number(env.elements["nights-number"].value), 3, "Nights defaulted to tripDays - 1 (3)");
  assert.strictEqual(Number(env.elements["adults-count"].value), 3, "Legacy travellers (3) mapped to adults (3)");
  assert.strictEqual(Number(env.elements["children-count"].value), 0);
  assert.strictEqual(Number(env.elements["infants-count"].value), 0);
  assert.ok(env.elements["saved-trip-summary"].textContent.includes("Legacy V1"));

  // 3. User modifies form and explicitly saves
  env.elements["nights-number"].value = "3";
  env.elements["contingency-percentage"].value = "15";
  env.elements["expense-food-amount"].value = "4500";
  env.elements["expense-food-status"].value = "user_entered";

  env.elements["btn-save-trip"].click();

  // Exactly 1 write occurred on user action
  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 1);
  const writtenV2 = JSON.parse(setCalls[0].val);

  assert.strictEqual(writtenV2.schema_version, "2.0");
  assert.strictEqual(writtenV2.destination, "goa");
  assert.strictEqual(writtenV2.tripDays, 4);
  assert.strictEqual(writtenV2.accommodationNights, 3);
  assert.strictEqual(writtenV2.contingencyPercentage, 15);
  assert.strictEqual(writtenV2.expenses.food.amount, 4500);
  assert.strictEqual(writtenV2.expenses.food.currency, "INR");
  assert.strictEqual(writtenV2.expenses.food.status, "user_entered");

  // Validate the newly written V2 payload against strict validation
  const validation = plannerModule.validateV2TripPayload(writtenV2);
  assert.strictEqual(validation.isValid, true, "Saved V2 payload must pass strict validation");
  assert.strictEqual(validation.errors.length, 0);
});

// -----------------------------------------------------------------------------
// 21. Lowercase currency is rejected
// -----------------------------------------------------------------------------
runTest("Test 21: Lowercase currency ('inr') is rejected without case normalization", () => {
  const payload = createBaseValidV2Payload();
  payload.expenses.food.currency = "inr";
  const val = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(val.isValid, false, "Lowercase 'inr' must be rejected");
  assert.ok(val.errors.some(e => e.includes("has invalid currency 'inr'")));

  // Verify that exact canonical 'INR' passes
  payload.expenses.food.currency = "INR";
  const valCanonical = plannerModule.validateV2TripPayload(payload);
  assert.strictEqual(valCanonical.isValid, true, "Canonical uppercase 'INR' must pass");
});

// -----------------------------------------------------------------------------
// 22. Whitespace-padded currency is rejected
// -----------------------------------------------------------------------------
runTest("Test 22: Whitespace-padded currency (' INR ') is rejected without trimming", () => {
  [" INR ", "INR ", " INR", "\tINR\n"].forEach(paddedCurrency => {
    const payload = createBaseValidV2Payload();
    payload.expenses.intercityTransport.currency = paddedCurrency;
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Whitespace-padded currency '${paddedCurrency}' must be rejected`);
    assert.ok(val.errors.some(e => e.includes(`has invalid currency '${paddedCurrency}'`)));
  });
});

// -----------------------------------------------------------------------------
// 23. Uppercase status is rejected
// -----------------------------------------------------------------------------
runTest("Test 23: Uppercase and mixed-case status values are rejected without case normalization", () => {
  const badStatuses = [
    "UNAVAILABLE",
    "ESTIMATED",
    "USER_ENTERED",
    "PUBLISHED",
    "Unavailable",
    "Estimated",
    "User_Entered"
  ];
  badStatuses.forEach(badStatus => {
    const payload = createBaseValidV2Payload();
    if (badStatus.toLowerCase() === "unavailable") {
      payload.expenses.accommodation.amount = null;
      payload.expenses.accommodation.status = badStatus;
    } else {
      payload.expenses.food.amount = 3000;
      payload.expenses.food.status = badStatus;
    }
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Status '${badStatus}' must be rejected`);
    assert.ok(val.errors.some(e => e.includes(`has invalid status '${badStatus}'`)));
  });

  // Verify that all four canonical lowercase statuses pass
  const validStatuses = ["estimated", "user_entered", "published", "unavailable"];
  validStatuses.forEach(st => {
    const p = createBaseValidV2Payload();
    if (st === "unavailable") {
      p.expenses.accommodation.amount = null;
      p.expenses.accommodation.status = st;
    } else {
      p.expenses.food.amount = 2500;
      p.expenses.food.status = st;
    }
    const valGood = plannerModule.validateV2TripPayload(p);
    assert.strictEqual(valGood.isValid, true, `Canonical status '${st}' must be valid`);
  });
});

// -----------------------------------------------------------------------------
// 24. Whitespace-padded status is rejected
// -----------------------------------------------------------------------------
runTest("Test 24: Whitespace-padded status values are rejected without trimming", () => {
  const paddedStatuses = [
    " unavailable ",
    "unavailable ",
    " unavailable",
    " estimated ",
    " user_entered ",
    " published "
  ];
  paddedStatuses.forEach(paddedStatus => {
    const payload = createBaseValidV2Payload();
    if (paddedStatus.trim() === "unavailable") {
      payload.expenses.accommodation.amount = null;
      payload.expenses.accommodation.status = paddedStatus;
    } else {
      payload.expenses.food.amount = 3000;
      payload.expenses.food.status = paddedStatus;
    }
    const val = plannerModule.validateV2TripPayload(payload);
    assert.strictEqual(val.isValid, false, `Whitespace-padded status '${paddedStatus}' must be rejected`);
    assert.ok(val.errors.some(e => e.includes(`has invalid status '${paddedStatus}'`)));
  });
});

// -----------------------------------------------------------------------------
// Summary
// -----------------------------------------------------------------------------
console.log("\n================================================================");
console.log(`  TEST RESULTS: ${passedTests} PASSED, ${totalTests - passedTests} FAILED    `);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
