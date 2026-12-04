/**
 * WanderIndia V2 - ANTI-02 Verification Test Suite
 * File: tests/test-anti-02.js
 *
 * Verifies Ticket ANTI-02 (V1 Saved-Trip Compatibility):
 * 1. Existing V1 saved-trip loading and in-memory adaptation via adaptStoredTrip / adaptLegacyV1Trip.
 * 2. Exact preservation of original serialized storage in localStorage and in-memory.
 * 3. No automatic storage overwrite during page load, migration, or adaptation.
 * 4. Explicit user-triggered Save Trip writes canonical V2 schema (schema_version: "2.0").
 * 5. Reload behavior retains original stored data without unintended writes.
 * 6. Malformed and corrupted storage handling without destroying or wiping localStorage.
 * 7. Non-object / array stored payload handling.
 * 8. Clear saved trip action removes stored data cleanly and updates UI.
 * 9. Reset form action resets form fields without wiping localStorage.
 * 10. V2 saved-trip loading and restoration of all V2 form fields.
 * 11. Existing V1 planner regression verification (generateItinerary, calculateBudget, formatINR).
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
console.log("  WANDERINDIA V2 - TICKET ANTI-02 VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

// Load modules
const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");
const plannerModule = require("../frontend/scripts/planner.js");

// -----------------------------------------------------------------------------
// Helper: Create a lightweight simulated DOM + LocalStorage environment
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

  // Mock DOM elements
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
      dispatchEvent: function(event) {
        const type = typeof event === "string" ? event : event.type;
        if (this.listeners[type]) {
          this.listeners[type].forEach(fn => fn(event));
        }
      },
      setAttribute: function(k, v) { this.attributes[k] = String(v); },
      getAttribute: function(k) { return this.attributes[k] || null; },
      removeAttribute: function(k) { delete this.attributes[k]; },
      reset: function() {
        this.value = "";
      },
      scrollIntoView: function() {},
      focus: function() {}
    };
    Object.assign(el, initialProps);
    elements[id] = el;
    return el;
  }

  // Register form elements
  const formEl = makeElement("planner-form", "form");
  formEl.reset = () => {
    departureInput.value = "";
    destinationSelect.value = "";
    durationNumber.value = "5";
    durationRange.value = "5";
    nightsNumber.value = "4";
    adultsInput.value = "2";
    childrenInput.value = "0";
    infantsInput.value = "0";
    roomsInput.value = "1";
    suggestedRooms.value = "1";
    contingencyInput.value = "";
    totalBudgetInput.value = "";
  };

  const departureInput = makeElement("departure-city", "input", { value: "Mumbai" });
  const destinationSelect = makeElement("planner-destination", "select", { value: "goa" });
  const durationRange = makeElement("duration-range", "input", { value: "5" });
  const durationNumber = makeElement("duration-number", "input", { value: "5" });
  const durationBadge = makeElement("duration-badge", "span", { textContent: "5 Days" });

  const nightsNumber = makeElement("nights-number", "input", { value: "4" });
  const nightsMinus = makeElement("nights-minus", "button");
  const nightsPlus = makeElement("nights-plus", "button");
  const nightsBadge = makeElement("nights-badge", "span", { textContent: "4 Nights" });

  const adultsInput = makeElement("adults-count", "input", { value: "2" });
  const adultsMinus = makeElement("adults-minus", "button");
  const adultsPlus = makeElement("adults-plus", "button");

  const childrenInput = makeElement("children-count", "input", { value: "0" });
  const childrenMinus = makeElement("children-minus", "button");
  const childrenPlus = makeElement("children-plus", "button");

  const infantsInput = makeElement("infants-count", "input", { value: "0" });
  const infantsMinus = makeElement("infants-minus", "button");
  const infantsPlus = makeElement("infants-plus", "button");

  const roomsInput = makeElement("rooms-count", "input", { value: "1" });
  const roomsMinus = makeElement("rooms-minus", "button");
  const roomsPlus = makeElement("rooms-plus", "button");
  const suggestedRooms = makeElement("suggested-rooms", "input", { value: "1" });
  const suggestedRoomsBadge = makeElement("suggested-rooms-badge", "span", { textContent: "1 Room Suggested" });

  const contingencyInput = makeElement("contingency-percentage", "input", { value: "" });
  const totalBudgetInput = makeElement("total-budget", "input", { value: "" });
  const budgetPreview = makeElement("budget-preview", "div");
  const destinationPreview = makeElement("destination-preview-pill", "div", { hidden: true });
  const btnReset = makeElement("btn-reset", "button");

  const emptyState = makeElement("planner-empty-state", "div", { hidden: false });
  const outputContainer = makeElement("planner-output", "div", { hidden: true });
  const btnSaveTrip = makeElement("btn-save-trip", "button");
  const btnPrintTrip = makeElement("btn-print-trip", "button");
  const btnRegenerate = makeElement("btn-regenerate", "button");
  const saveStatusMsg = makeElement("save-status-msg", "div");

  const savedTripAlert = makeElement("saved-trip-alert", "aside", { hidden: true });
  const savedTripSummary = makeElement("saved-trip-summary", "span");
  const btnDismissAlert = makeElement("btn-dismiss-saved-alert", "button");
  const btnClearSaved = makeElement("btn-clear-saved", "button");

  // Error elements
  const destError = makeElement("destination-error", "p", { hidden: true });
  const depError = makeElement("departure-city-error", "p", { hidden: true });
  const durError = makeElement("duration-error", "p", { hidden: true });
  const travError = makeElement("travellers-error", "p", { hidden: true });

  // 6 Itemized categories
  const expensePrefixes = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  expensePrefixes.forEach(prefix => {
    makeElement(`expense-${prefix}-amount`, "input");
    makeElement(`expense-${prefix}-status`, "select", { value: "unavailable" });
    makeElement(`expense-${prefix}-notes`, "input");
    makeElement(`expense-${prefix}-source`, "input");
  });

  // Interests checkboxes
  const interestsList = ["culture", "nature", "food", "adventure", "beaches", "wellness"];
  const interestCheckboxes = interestsList.map(val => {
    const el = makeElement(`interest-${val}`, "input", { value: val, checked: ["culture", "nature", "food"].includes(val) });
    el.name = "interests";
    return el;
  });

  // Travel style radio
  const travelStyles = ["budget", "balanced", "premium"];
  const travelStyleRadios = travelStyles.map(val => {
    const el = makeElement(`style-${val}`, "input", { value: val, checked: val === "balanced" });
    el.name = "travelStyle";
    return el;
  });

  // Document mock
  const docMock = {
    addEventListener: (event, fn) => {
      if (event === "DOMContentLoaded") {
        fn();
      }
    },
    querySelector: (sel) => {
      if (sel.startsWith("#")) {
        const id = sel.slice(1);
        return elements[id] || null;
      }
      if (sel === 'input[name="travelStyle"]:checked') {
        return travelStyleRadios.find(r => r.checked) || null;
      }
      if (sel.startsWith('input[name="travelStyle"][value=')) {
        const valMatch = sel.match(/value="([^"]+)"/);
        const val = valMatch ? valMatch[1] : null;
        return travelStyleRadios.find(r => r.value === val) || null;
      }
      if (sel === ".menu-toggle" || sel === "#primary-navigation") return null;
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === 'input[name="interests"]:checked') {
        return interestCheckboxes.filter(b => b.checked);
      }
      if (sel === 'input[name="interests"]') {
        return interestCheckboxes;
      }
      if (sel === ".duration-chips .chip-btn") return [];
      if (sel === ".quick-pick-pill") return [];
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
    WANDERINDIA_BUDGET_ENGINE: require("../frontend/scripts/planner-budget-engine.js"),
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
// 1. adaptStoredTrip unit tests
// -----------------------------------------------------------------------------
runTest("adaptStoredTrip converts classic legacy V1 single-headcount payload accurately", () => {
  const legacyV1 = {
    destination: "goa",
    departureCity: "Mumbai",
    duration: 5,
    travellers: 3, // Legacy single headcount
    totalBudget: "45000",
    travelStyle: "balanced",
    interests: ["beach", "food"],
    savedAt: "2026-10-31T10:00:00.000Z"
  };

  const adapted = plannerModule.adaptStoredTrip(legacyV1, travellerEngine);
  assert.ok(adapted, "Adapted trip must be returned");
  assert.strictEqual(adapted.destination, "goa");
  assert.strictEqual(adapted.tripDays, 5);
  assert.strictEqual(adapted.accommodationNights, 4, "Default nights = tripDays - 1");
  assert.strictEqual(adapted.adults, 3, "Legacy travellers mapped to adults");
  assert.strictEqual(adapted.children, 0);
  assert.strictEqual(adapted.infants, 0);
  assert.strictEqual(adapted.travellers.total, 3);
  assert.strictEqual(adapted.totalBudget, "45000");
  assert.strictEqual(adapted._isAdaptedFromV1, true);

  // Immutability: original legacy payload must not be mutated
  assert.strictEqual(legacyV1.travellers, 3);
  assert.strictEqual(legacyV1.children, undefined);
  assert.strictEqual(legacyV1.accommodationNights, undefined);
});

runTest("adaptStoredTrip handles legacy V1 with adults and children", () => {
  const legacyV1WithKids = {
    destination: "jaipur",
    departureCity: "Delhi",
    duration: 4,
    adults: 2,
    children: 1,
    totalBudget: "30000",
    travelStyle: "premium",
    interests: ["culture"],
    savedAt: "2026-10-30T10:00:00.000Z"
  };

  const adapted = plannerModule.adaptStoredTrip(legacyV1WithKids, travellerEngine);
  assert.ok(adapted);
  assert.strictEqual(adapted.destination, "jaipur");
  assert.strictEqual(adapted.tripDays, 4);
  assert.strictEqual(adapted.accommodationNights, 3);
  assert.strictEqual(adapted.adults, 2);
  assert.strictEqual(adapted.children, 1);
  assert.strictEqual(adapted.infants, 0);
  assert.strictEqual(adapted.travellers.total, 3);
  assert.strictEqual(adapted._isAdaptedFromV1, true);
});

runTest("adaptStoredTrip passes through V2 schema unmodified", () => {
  const v2Payload = {
    schema_version: "2.0",
    savedAt: "2026-11-05T10:00:00.000Z",
    departureCity: "Bengaluru",
    destination: "kerala",
    duration: 6,
    tripDays: 6,
    accommodationNights: 5,
    adults: 2,
    children: 2,
    infants: 1,
    travellers: { adults: 2, children: 2, infants: 1, total: 5 },
    rooms: { suggested: 1, selected: 2 },
    contingencyPercentage: 15,
    expenses: {
      intercityTransport: { amount: 8000, currency: "INR", status: "user_entered", notes: "Flights", source: null },
      accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      food: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      activities: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
    },
    totalBudget: "60000",
    interests: ["nature", "food"],
    travelStyle: "premium"
  };

  const adapted = plannerModule.adaptStoredTrip(v2Payload, travellerEngine);
  assert.strictEqual(adapted, v2Payload, "V2 schema passes through unchanged");
  assert.strictEqual(adapted.schema_version, "2.0");
  assert.strictEqual(adapted.contingencyPercentage, 15);
  assert.strictEqual(adapted.rooms.selected, 2);
});

// -----------------------------------------------------------------------------
// 2. Simulated Browser Execution: Exact Preservation & No Auto-Overwrite
// -----------------------------------------------------------------------------
runTest("Page load preserves exact original serialized V1 string without automatic overwrite", () => {
  const originalRawV1 = JSON.stringify({
    destination: "goa",
    departureCity: "Mumbai",
    duration: 5,
    travellers: 2,
    totalBudget: "40000",
    travelStyle: "balanced",
    interests: ["culture", "food"],
    savedAt: "2026-11-01T12:00:00.000Z"
  });

  const env = createSimulatedEnv({
    wanderindia_saved_trip: originalRawV1
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // 1. Verify localStorage was NEVER written to (0 setItem calls)
  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 0, `localStorage.setItem must be called 0 times on page load. Actual: ${setCalls.length}`);

  // 2. Verify localStorage still contains the exact original V1 serialized string
  const storedAfterLoad = env.localStorage.getItem("wanderindia_saved_trip");
  assert.strictEqual(storedAfterLoad, originalRawV1, "localStorage data must remain byte-for-byte identical to original");

  // 3. Verify in-memory raw string reference matches original
  assert.strictEqual(env.window.WanderIndiaPlanner.getRawSavedTripString(), originalRawV1);

  // 4. Verify form fields populated from adapted V1 data
  assert.strictEqual(env.elements["departure-city"].value, "Mumbai");
  assert.strictEqual(env.elements["planner-destination"].value, "goa");
  assert.strictEqual(env.elements["duration-number"].value, 5);
  assert.strictEqual(env.elements["nights-number"].value, 4, "Nights populated to tripDays - 1 (4)");
  assert.strictEqual(env.elements["adults-count"].value, 2, "Adults mapped from travellers (2)");
  assert.strictEqual(env.elements["children-count"].value, 0);
  assert.strictEqual(env.elements["infants-count"].value, 0);

  // 5. Verify saved trip banner alert is displayed with Legacy V1 indication
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false);
  assert.ok(env.elements["saved-trip-summary"].textContent.includes("Legacy V1"));
});

// -----------------------------------------------------------------------------
// 3. Reload Behavior Retains Original Data
// -----------------------------------------------------------------------------
runTest("Multiple simulated reloads retain original V1 data without unintended writes", () => {
  const originalRawV1 = JSON.stringify({
    destination: "kerala",
    departureCity: "Bengaluru",
    duration: 6,
    travellers: 4,
    totalBudget: "60000",
    travelStyle: "premium",
    interests: ["nature", "wellness"],
    savedAt: "2026-11-02T10:00:00.000Z"
  });

  const env = createSimulatedEnv({
    wanderindia_saved_trip: originalRawV1
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  // First page load
  const context1 = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });
  vm.runInContext(plannerCode, context1);

  // Second page load (reload simulation)
  const context2 = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });
  vm.runInContext(plannerCode, context2);

  // Verify 0 writes occurred across both loads
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), originalRawV1);
});

// -----------------------------------------------------------------------------
// 4. Explicit Save Trip Writes Canonical V2 Schema
// -----------------------------------------------------------------------------
runTest("Explicit user-triggered Save Trip writes canonical V2 schema", () => {
  const originalRawV1 = JSON.stringify({
    destination: "goa",
    departureCity: "Mumbai",
    duration: 5,
    travellers: 2
  });

  const env = createSimulatedEnv({
    wanderindia_saved_trip: originalRawV1
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // User adjusts inputs
  env.elements["nights-number"].value = "4";
  env.elements["adults-count"].value = "2";
  env.elements["children-count"].value = "1";
  env.elements["infants-count"].value = "1";
  env.elements["rooms-count"].value = "2";
  env.elements["suggested-rooms"].value = "2";
  env.elements["contingency-percentage"].value = "12";
  env.elements["expense-intercity-amount"].value = "7500";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-intercity-notes"].value = "Flight bookings";

  // Trigger explicit user save
  env.elements["btn-save-trip"].click();

  // Verify exactly 1 setItem call occurred
  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 1, "Save Trip must trigger exactly 1 storage write");
  assert.strictEqual(setCalls[0].key, "wanderindia_saved_trip");

  // Verify the saved payload adheres to V2 canonical schema
  const savedV2 = JSON.parse(setCalls[0].val);
  assert.strictEqual(savedV2.schema_version, "2.0");
  assert.strictEqual(savedV2.destination, "goa");
  assert.strictEqual(savedV2.tripDays, 5);
  assert.strictEqual(savedV2.accommodationNights, 4);
  assert.strictEqual(savedV2.adults, 2);
  assert.strictEqual(savedV2.children, 1);
  assert.strictEqual(savedV2.infants, 1);
  assert.strictEqual(savedV2.travellers.total, 4);
  assert.strictEqual(savedV2.rooms.suggested, 2);
  assert.strictEqual(savedV2.rooms.selected, 2);
  assert.strictEqual(savedV2.contingencyPercentage, 12);
  assert.ok(savedV2.expenses, "Expenses object must exist");
  assert.strictEqual(savedV2.expenses.intercityTransport.amount, 7500);
  assert.strictEqual(savedV2.expenses.intercityTransport.status, "user_entered");
  assert.strictEqual(savedV2.expenses.intercityTransport.notes, "Flight bookings");
  assert.strictEqual(savedV2.expenses.accommodation.status, "unavailable");

  // In-memory raw string must update to the new V2 string
  assert.strictEqual(env.window.WanderIndiaPlanner.getRawSavedTripString(), setCalls[0].val);
});

// -----------------------------------------------------------------------------
// 5. Loading Already-Saved V2 Trip
// -----------------------------------------------------------------------------
runTest("Loading an already-saved V2 trip restores all V2 fields without adaptation warning", () => {
  const v2Json = JSON.stringify({
    schema_version: "2.0",
    savedAt: "2026-11-05T09:00:00.000Z",
    departureCity: "Chennai",
    destination: "varanasi",
    duration: 3,
    tripDays: 3,
    accommodationNights: 2,
    adults: 3,
    children: 1,
    infants: 0,
    travellers: { adults: 3, children: 1, infants: 0, total: 4 },
    rooms: { suggested: 2, selected: 2 },
    contingencyPercentage: 10,
    expenses: {
      intercityTransport: { amount: 4500, currency: "INR", status: "user_entered", notes: "Train", source: "IRCTC" },
      accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      food: { amount: 3000, currency: "INR", status: "estimated", notes: "Local dining", source: null },
      localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      activities: { amount: 1500, currency: "INR", status: "published", notes: "Ghat boat tour", source: "Official portal" },
      miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
    },
    totalBudget: "35000",
    interests: ["culture"],
    travelStyle: "budget"
  });

  const env = createSimulatedEnv({
    wanderindia_saved_trip: v2Json
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // 0 writes
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0);

  // Form populated accurately
  assert.strictEqual(env.elements["departure-city"].value, "Chennai");
  assert.strictEqual(env.elements["planner-destination"].value, "varanasi");
  assert.strictEqual(env.elements["nights-number"].value, 2);
  assert.strictEqual(env.elements["adults-count"].value, 3);
  assert.strictEqual(env.elements["children-count"].value, 1);
  assert.strictEqual(env.elements["infants-count"].value, 0);
  assert.strictEqual(env.elements["rooms-count"].value, 2);
  assert.strictEqual(env.elements["suggested-rooms"].value, 2);
  assert.strictEqual(env.elements["contingency-percentage"].value, 10);

  // Itemized expenses populated
  assert.strictEqual(env.elements["expense-intercity-amount"].value, 4500);
  assert.strictEqual(env.elements["expense-intercity-status"].value, "user_entered");
  assert.strictEqual(env.elements["expense-intercity-notes"].value, "Train");
  assert.strictEqual(env.elements["expense-intercity-source"].value, "IRCTC");

  assert.strictEqual(env.elements["expense-food-amount"].value, 3000);
  assert.strictEqual(env.elements["expense-activities-amount"].value, 1500);

  // Alert summary must NOT have "(Legacy V1)" notice
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false);
  assert.strictEqual(env.elements["saved-trip-summary"].textContent.includes("Legacy V1"), false);
});

// -----------------------------------------------------------------------------
// 6. Malformed JSON Storage Handling
// -----------------------------------------------------------------------------
runTest("Malformed JSON in localStorage is handled safely without destroying stored data", () => {
  const malformedString = "{destination: 'goa', unclosed: true, broken_json...";

  const env = createSimulatedEnv({
    wanderindia_saved_trip: malformedString
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: { warn: () => {}, log: () => {} }, // suppress console warning in test log
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  // Must not throw unhandled exception
  assert.doesNotThrow(() => {
    vm.runInContext(plannerCode, context);
  });

  // Storage must NOT be removed or overwritten!
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0, "Must not call setItem on malformed data");
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 0, "Must not call removeItem on malformed data");
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), malformedString, "Malformed string remains untouched in storage");

  // In-memory raw string preserves the exact string
  assert.strictEqual(env.window.WanderIndiaPlanner.getRawSavedTripString(), malformedString);

  // User notified of parsing issue safely
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false);
  assert.ok(env.elements["saved-trip-summary"].textContent.includes("could not be parsed"));
});

// -----------------------------------------------------------------------------
// 7. Non-Object or Array JSON Storage Handling
// -----------------------------------------------------------------------------
runTest("Non-object or Array JSON in localStorage is handled safely without destroying stored data", () => {
  const arrayString = JSON.stringify([1, 2, 3, "unexpected"]);

  const env = createSimulatedEnv({
    wanderindia_saved_trip: arrayString
  });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: { warn: () => {}, log: () => {} },
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  assert.doesNotThrow(() => {
    vm.runInContext(plannerCode, context);
  });

  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0);
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 0);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), arrayString);
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false);
});

// -----------------------------------------------------------------------------
// 8. Clear Saved Trip Handler
// -----------------------------------------------------------------------------
runTest("Clear saved trip action removes data cleanly and clears in-memory state", () => {
  const storedTrip = JSON.stringify({ destination: "goa", duration: 5, travellers: 2 });
  const env = createSimulatedEnv({ wanderindia_saved_trip: storedTrip });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // Trigger Clear
  env.elements["btn-clear-saved"].click();

  // Verify removeItem was called
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 1);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), null);

  // In-memory state cleared
  assert.strictEqual(env.window.WanderIndiaPlanner.getRawSavedTripString(), null);
  assert.strictEqual(env.window.WanderIndiaPlanner.getLoadedTripData(), null);
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, true);
});

// -----------------------------------------------------------------------------
// 9. Reset Form Does Not Clear Storage
// -----------------------------------------------------------------------------
runTest("Reset Form action resets form inputs but preserves saved trip in localStorage", () => {
  const storedTrip = JSON.stringify({ destination: "goa", duration: 5, travellers: 2 });
  const env = createSimulatedEnv({ wanderindia_saved_trip: storedTrip });

  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // Trigger Reset Form
  env.elements["btn-reset"].click();

  // Storage must still be preserved
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 0);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), storedTrip);
  assert.strictEqual(Number(env.elements["nights-number"].value), 4, "Nights reset to default 4");
  assert.strictEqual(Number(env.elements["adults-count"].value), 2, "Adults reset to default 2");
  assert.strictEqual(Number(env.elements["children-count"].value), 0, "Children reset to default 0");
  assert.strictEqual(Number(env.elements["infants-count"].value), 0, "Infants reset to default 0");
});

// -----------------------------------------------------------------------------
// 10. Existing V1 Planner Regression Tests
// -----------------------------------------------------------------------------
runTest("Existing V1 planner functions remain completely intact", () => {
  assert.strictEqual(typeof plannerModule.generateItinerary, "function");
  assert.strictEqual(typeof plannerModule.calculateBudget, "function");
  assert.strictEqual(typeof plannerModule.formatINR, "function");
  assert.ok(plannerModule.PLANNER_DESTINATIONS);
  assert.ok(plannerModule.PLANNER_DESTINATIONS.goa);

  const itin = plannerModule.generateItinerary("goa", 5, ["beach", "food"], "balanced", 0);
  assert.ok(itin);
  assert.strictEqual(itin.itineraryDays.length, 5);

  const budget = plannerModule.calculateBudget("goa", 5, 2, 0, "balanced", "50000");
  assert.ok(budget);
  assert.strictEqual(typeof budget.totalCost, "number");
  assert.strictEqual(budget.categories.length, 5);
});

// -----------------------------------------------------------------------------
// 11. V2 Schema Validation Tests (Point 2)
// -----------------------------------------------------------------------------
runTest("validateV2TripPayload accepts valid V2 payloads", () => {
  const validV2 = {
    schema_version: "2.0",
    destination: "goa",
    tripDays: 5,
    accommodationNights: 4,
    adults: 2,
    children: 1,
    infants: 0,
    contingencyPercentage: 10,
    expenses: {
      intercityTransport: { amount: 5000, currency: "INR", status: "user_entered", notes: null, source: null },
      accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      food: { amount: 2000, currency: "INR", status: "estimated", notes: null, source: null },
      localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      activities: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
      miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
    }
  };
  const val = plannerModule.validateV2TripPayload(validV2);
  assert.strictEqual(val.isValid, true);
  assert.strictEqual(val.errors.length, 0);
});

runTest("validateV2TripPayload rejects invalid or malformed V2 fields", () => {
  // Missing destination
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", tripDays: 5, adults: 2 }).isValid, false);

  // Unknown destination
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "atlantis", tripDays: 5, adults: 2 }).isValid, false);

  // Invalid tripDays (0 or negative)
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "goa", tripDays: 0, adults: 2 }).isValid, false);

  // Invalid accommodation nights (-1)
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "goa", tripDays: 5, accommodationNights: -1, adults: 2 }).isValid, false);

  // Invalid adults (> 10)
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "goa", tripDays: 5, adults: 25 }).isValid, false);

  // Invalid contingency (> 100)
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "goa", tripDays: 5, adults: 2, contingencyPercentage: 150 }).isValid, false);

  // Non-object expenses
  assert.strictEqual(plannerModule.validateV2TripPayload({ schema_version: "2.0", destination: "goa", tripDays: 5, adults: 2, expenses: "none" }).isValid, false);
});

runTest("Corrupted V2 payload with schema_version 2.0 is safely rejected on load without destroying storage", () => {
  const corruptedV2 = JSON.stringify({
    schema_version: "2.0",
    destination: "unknown_place", // invalid
    tripDays: -5,                 // invalid
    adults: "two"                 // invalid
  });

  const env = createSimulatedEnv({ wanderindia_saved_trip: corruptedV2 });
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: { warn: () => {}, log: () => {} },
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  assert.doesNotThrow(() => {
    vm.runInContext(plannerCode, context);
  });

  // Storage must NOT be removed or overwritten
  assert.strictEqual(env.localStorage._getSetItemCalls().length, 0);
  assert.strictEqual(env.localStorage._getRemoveItemCalls().length, 0);
  assert.strictEqual(env.localStorage.getItem("wanderindia_saved_trip"), corruptedV2);

  // Safe advisory shown
  assert.strictEqual(env.elements["saved-trip-alert"].hidden, false);
  assert.ok(env.elements["saved-trip-summary"].textContent.includes("could not be parsed"));
});

// -----------------------------------------------------------------------------
// 12. Expense Integrity & Rupee API Verification (Point 3 & Point 4)
// -----------------------------------------------------------------------------
runTest("All 6 expense categories preserve 5 canonical fields (amount, currency, status, notes, source)", () => {
  const env = createSimulatedEnv();
  const vm = require("vm");
  const plannerCode = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  const context = vm.createContext({
    window: env.window,
    document: env.document,
    console: console,
    setTimeout: (fn) => fn(),
    clearTimeout: () => {},
    WANDERINDIA_PLANNER_RATES: env.window.WANDERINDIA_PLANNER_RATES,
    WANDERINDIA_BUDGET_ENGINE: env.window.WANDERINDIA_BUDGET_ENGINE,
    WANDERINDIA_TRAVELLER_ENGINE: env.window.WANDERINDIA_TRAVELLER_ENGINE
  });

  vm.runInContext(plannerCode, context);

  // Set amounts for 2 categories, leave other 4 unavailable
  env.elements["expense-intercity-amount"].value = "5000";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-intercity-notes"].value = "Flight ticket";
  env.elements["expense-intercity-source"].value = "Airline portal";

  env.elements["expense-food-amount"].value = "3000";
  env.elements["expense-food-status"].value = "estimated";
  env.elements["expense-food-notes"].value = "Local meals";
  env.elements["expense-food-source"].value = null;

  // Leave contingency empty (must not default silently)
  env.elements["contingency-percentage"].value = "";

  env.elements["btn-save-trip"].click();

  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 1);
  const saved = JSON.parse(setCalls[0].val);

  const categories = ["intercityTransport", "accommodation", "food", "localTransport", "activities", "miscellaneous"];
  categories.forEach(cat => {
    assert.ok(saved.expenses[cat], `Category ${cat} must exist in saved expenses`);
    assert.strictEqual(saved.expenses[cat].currency, "INR", `Category ${cat} must specify currency: INR`);
    assert.ok("amount" in saved.expenses[cat], `Category ${cat} must have amount key`);
    assert.ok("status" in saved.expenses[cat], `Category ${cat} must have status key`);
    assert.ok("notes" in saved.expenses[cat], `Category ${cat} must have notes key`);
    assert.ok("source" in saved.expenses[cat], `Category ${cat} must have source key`);
  });

  // Verify amounts in rupees (no 100x conversion)
  assert.strictEqual(saved.expenses.intercityTransport.amount, 5000, "Intercity amount must be ₹5,000 (rupees)");
  assert.strictEqual(saved.expenses.food.amount, 3000, "Food amount must be ₹3,000 (rupees)");

  // Verify unavailable categories remain null and are NOT converted to zero
  assert.strictEqual(saved.expenses.accommodation.amount, null, "Unavailable accommodation amount must be null");
  assert.strictEqual(saved.expenses.accommodation.status, "unavailable");
  assert.strictEqual(saved.expenses.localTransport.amount, null, "Unavailable local transport amount must be null");
  assert.strictEqual(saved.expenses.localTransport.status, "unavailable");
  assert.strictEqual(saved.expenses.activities.amount, null, "Unavailable activities amount must be null");
  assert.strictEqual(saved.expenses.activities.status, "unavailable");
  assert.strictEqual(saved.expenses.miscellaneous.amount, null, "Unavailable miscellaneous amount must be null");
  assert.strictEqual(saved.expenses.miscellaneous.status, "unavailable");

  // Contingency must be null, not silently defaulted to any percentage
  assert.strictEqual(saved.contingencyPercentage, null, "Contingency must be null when empty (no silent default)");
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
