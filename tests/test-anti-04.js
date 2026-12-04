/**
 * WANDERINDIA V2 - TICKET ANTI-04 ENGINE-TO-UI INTEGRATION TEST SUITE
 * 
 * Verifies the 17 required points for ANTI-04:
 * 1.  Suggested rooms update when adult count changes.
 * 2.  Children and infants included correctly.
 * 3.  Zero total travellers block trip generation.
 * 4.  Accommodation calculation uses rooms × nights × rate.
 * 5.  Missing accommodation rate produces unavailable.
 * 6.  Explicit zero accommodation rate remains known zero.
 * 7.  Food calculation uses each active group's rate.
 * 8.  Missing active-group food rate produces unavailable.
 * 9.  Inactive-group missing rate does not invalidate food calculation.
 * 10. All six expense categories connect correctly.
 * 11. Unavailable expenses are not counted as zero.
 * 12. Contingency is calculated on known expenses only.
 * 13. Missing contingency percentage is not silently defaulted.
 * 14. Budget completeness is displayed correctly.
 * 15. Existing V1 saved-trip data remains unchanged.
 * 16. Existing V2 validation and restore behavior remains intact.
 * 17. Explicit Save Trip still works with the canonical V2 schema.
 */

const fs = require("fs");
const path = require("path");
const vm = require("vm");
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
console.log("  WANDERINDIA V2 - TICKET ANTI-04 VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

// Read script files
const ratesCode = fs.readFileSync(path.join(__dirname, "../frontend/data/planner-rates.js"), "utf8");
const budgetEngineCode = fs.readFileSync(path.join(__dirname, "../frontend/scripts/planner-budget-engine.js"), "utf8");
const travellerEngineCode = fs.readFileSync(path.join(__dirname, "../frontend/scripts/planner-traveller-engine.js"), "utf8");
const plannerCode = fs.readFileSync(path.join(__dirname, "../frontend/scripts/planner.js"), "utf8");

// Helper to create simulated browser environment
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
    let _value = "";
    const el = {
      id: id,
      tagName: tag.toUpperCase(),
      get value() { return _value; },
      set value(v) { _value = (v !== null && v !== undefined) ? String(v) : ""; },
      textContent: "",
      innerHTML: "",
      hidden: false,
      checked: false,
      className: "",
      attributes: {},
      classList: {
        classes: new Set(),
        add: function(c) { this.classes.add(c); el.className = Array.from(this.classes).join(" "); },
        remove: function(c) { this.classes.delete(c); el.className = Array.from(this.classes).join(" "); },
        contains: function(c) { return this.classes.has(c); },
        toggle: function(c, force) {
          if (force !== undefined) {
            if (force) this.classes.add(c); else this.classes.delete(c);
          } else {
            if (this.classes.has(c)) this.classes.delete(c); else this.classes.add(c);
          }
          el.className = Array.from(this.classes).join(" ");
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
      reset: function() { this.value = ""; },
      scrollIntoView: function() {},
      focus: function() {}
    };
    Object.keys(initialProps).forEach(k => {
      el[k] = initialProps[k];
    });
    elements[id] = el;
    return el;
  }

  // Core Form Controls
  const formEl = makeElement("planner-form", "form");
  const departureInput = makeElement("departure-city", "input", { value: "Mumbai" });
  const destinationSelect = makeElement("planner-destination", "select", { value: "goa" });
  const durationRange = makeElement("duration-range", "input", { value: "5" });
  const durationNumber = makeElement("duration-number", "input", { value: "5" });
  const durationBadge = makeElement("duration-badge", "span", { textContent: "5 Days" });

  const nightsNumber = makeElement("nights-number", "input", { value: "4" });
  const nightsMinus = makeElement("nights-minus", "button");
  const nightsPlus = makeElement("nights-plus", "button");
  const nightsBadge = makeElement("nights-badge", "span", { textContent: "4 Nights" });
  const nightsWarning = makeElement("nights-warning", "div", { hidden: true });
  const nightsError = makeElement("nights-error", "div", { hidden: true });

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
  const roomsAdvisory = makeElement("rooms-advisory", "div", { hidden: true });
  const roomsError = makeElement("rooms-error", "div", { hidden: true });

  const contingencyInput = makeElement("contingency-percentage", "input", { value: "" });
  const contingencyError = makeElement("contingency-error", "div", { hidden: true });

  const totalBudgetInput = makeElement("total-budget", "input", { value: "" });
  const budgetPreview = makeElement("budget-preview", "div");
  const destinationPreview = makeElement("destination-preview-pill", "div", { hidden: true });
  const btnReset = makeElement("btn-reset", "button");

  // Live Budget Summary Elements (ANTI-04)
  const summaryKnownSubtotal = makeElement("summary-known-subtotal", "div", { textContent: "₹0" });
  const summaryContingencyPct = makeElement("summary-contingency-pct", "span", { textContent: "—" });
  const summaryContingencyAmount = makeElement("summary-contingency-amount", "div", { textContent: "—" });
  const summaryKnownTotal = makeElement("summary-known-total", "div", { textContent: "₹0" });
  const budgetCompletenessBadge = makeElement("budget-completeness-badge", "span", { textContent: "Incomplete Budget (0/6)" });
  const budgetCompletenessNotice = makeElement("budget-completeness-notice", "p", { textContent: "" });

  // Results & Itinerary Output Elements
  const emptyState = makeElement("planner-empty-state", "div", { hidden: false });
  const outputContainer = makeElement("planner-output", "div", { hidden: true });
  const btnSaveTrip = makeElement("btn-save-trip", "button");
  const btnPrintTrip = makeElement("btn-print-trip", "button");
  const btnRegenerate = makeElement("btn-regenerate", "button");
  const saveStatusMsg = makeElement("save-status-msg", "div");

  const bannerImg = makeElement("banner-image", "img");
  const bannerRegion = makeElement("banner-region", "span");
  const bannerCategory = makeElement("banner-category", "span");
  const bannerTitle = makeElement("banner-title", "h2");
  const bannerTagline = makeElement("banner-tagline", "p");
  const bannerParamsSummary = makeElement("banner-params-summary", "div");
  const plannerSafetyLink = makeElement("planner-safety-link", "a");
  const safetyCalloutMsg = makeElement("safety-callout-msg", "p");

  const costTotalDisplay = makeElement("cost-total-display", "div");
  const costTotalNote = makeElement("cost-total-note", "p");
  const costPerTravellerDisplay = makeElement("cost-per-traveller-display", "div");
  const costPerTravellerNote = makeElement("cost-per-traveller-note", "p");
  const comparisonStatus = makeElement("budget-comparison-status", "div");
  const comparisonDetail = makeElement("budget-comparison-detail", "p");
  const budgetTableBody = makeElement("budget-breakdown-body", "tbody");
  const timelineContainer = makeElement("itinerary-timeline", "div");

  const savedTripAlert = makeElement("saved-trip-alert", "aside", { hidden: true });
  const savedTripSummary = makeElement("saved-trip-summary", "span");
  const btnDismissAlert = makeElement("btn-dismiss-saved-alert", "button");
  const btnClearSaved = makeElement("btn-clear-saved", "button");

  // Errors & Warnings
  const destError = makeElement("destination-error", "p", { hidden: true });
  const depError = makeElement("departure-city-error", "p", { hidden: true });
  const durError = makeElement("duration-error", "p", { hidden: true });
  const travError = makeElement("travellers-error", "p", { hidden: true });
  const travWarning = makeElement("travellers-warning", "p", { hidden: true });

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
    expensePrefixes.forEach(prefix => {
      elements[`expense-${prefix}-amount`].value = "";
      elements[`expense-${prefix}-status`].value = "unavailable";
      elements[`expense-${prefix}-notes`].value = "";
      elements[`expense-${prefix}-source`].value = "";
    });
  };

  const docMock = {
    addEventListener: (event, fn) => {
      if (event === "DOMContentLoaded") fn();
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
      return null;
    },
    querySelectorAll: (sel) => {
      if (sel === 'input[name="interests"]:checked') {
        return interestCheckboxes.filter(b => b.checked);
      }
      if (sel === 'input[name="interests"]') {
        return interestCheckboxes;
      }
      if (sel === ".chip-duration") return [];
      if (sel === ".quick-pill") return [];
      return [];
    }
  };

  const windowMock = {
    localStorage: localStorageMock,
    document: docMock,
    innerWidth: 1024,
    print: () => {},
    setTimeout: (fn) => { fn(); return 1; },
    clearTimeout: () => {},
    location: { href: "http://localhost/planner.html" }
  };

  return {
    window: windowMock,
    document: docMock,
    localStorage: localStorageMock,
    elements: elements
  };
}

// Helper to initialize the VM context with the exact required script loading order
function setupVMContext(initialStorage = {}) {
  const env = createSimulatedEnv(initialStorage);
  const context = vm.createContext({
    window: env.window,
    document: env.document,
    localStorage: env.localStorage,
    console: console,
    setTimeout: env.window.setTimeout,
    clearTimeout: env.window.clearTimeout
  });

  // 1. data/planner-rates.js
  vm.runInContext(ratesCode, context);
  // 2. planner-budget-engine.js
  vm.runInContext(budgetEngineCode, context);
  // 3. planner-traveller-engine.js
  vm.runInContext(travellerEngineCode, context);
  // 4. planner.js
  vm.runInContext(plannerCode, context);

  return { env, context };
}

// =============================================================================
// TEST 1: Suggested rooms update when adult count changes
// =============================================================================
runTest("Suggested rooms update dynamically when adult count changes", () => {
  const { env } = setupVMContext();
  const adultsInput = env.elements["adults-count"];
  const suggestedRooms = env.elements["suggested-rooms"];
  const suggestedRoomsBadge = env.elements["suggested-rooms-badge"];
  const roomsInput = env.elements["rooms-count"];

  // 1 adult -> 1 room
  adultsInput.value = "1";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(parseInt(suggestedRooms.value, 10), 1);
  assert.ok(suggestedRoomsBadge.textContent.includes("1 Room Suggested"));

  // 2 adults -> 1 room
  adultsInput.value = "2";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(parseInt(suggestedRooms.value, 10), 1);

  // 3 adults -> 2 rooms
  adultsInput.value = "3";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(parseInt(suggestedRooms.value, 10), 2);
  assert.ok(suggestedRoomsBadge.textContent.includes("2 Rooms Suggested"));

  // 4 adults -> 2 rooms
  adultsInput.value = "4";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(parseInt(suggestedRooms.value, 10), 2);

  // 5 adults -> 3 rooms
  adultsInput.value = "5";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(parseInt(suggestedRooms.value, 10), 3);
  assert.ok(suggestedRoomsBadge.textContent.includes("3 Rooms Suggested"));
});

// =============================================================================
// TEST 2: Children and infants included correctly
// =============================================================================
runTest("Children and infants included correctly with chaperone warnings", () => {
  const { env } = setupVMContext();
  const adultsInput = env.elements["adults-count"];
  const childrenInput = env.elements["children-count"];
  const infantsInput = env.elements["infants-count"];
  const travellersWarning = env.elements["travellers-warning"];
  const suggestedRooms = env.elements["suggested-rooms"];

  // 0 adults, 3 children, 0 infants -> 2 rooms suggested, chaperone warning shown
  adultsInput.value = "0";
  childrenInput.value = "3";
  infantsInput.value = "0";
  env.window.WanderIndiaPlanner.onTravellersChange();

  assert.strictEqual(parseInt(suggestedRooms.value, 10), 2);
  assert.strictEqual(travellersWarning.hidden, false, "Chaperone warning must be visible for minor-only group");
  assert.ok(travellersWarning.textContent.toLowerCase().includes("chaperone") || travellersWarning.textContent.toLowerCase().includes("adult"));

  // 1 adult, 2 children, 1 infant -> warning cleared
  adultsInput.value = "1";
  childrenInput.value = "2";
  infantsInput.value = "1";
  env.window.WanderIndiaPlanner.onTravellersChange();
  assert.strictEqual(travellersWarning.hidden, true, "Warning should clear when adult is present");
});

// =============================================================================
// TEST 3: Zero total travellers block trip generation
// =============================================================================
runTest("Zero total travellers block trip generation", () => {
  const { env } = setupVMContext();
  const adultsInput = env.elements["adults-count"];
  const childrenInput = env.elements["children-count"];
  const infantsInput = env.elements["infants-count"];
  const travError = env.elements["travellers-error"];

  // 0 adults, 0 children, 0 infants -> validation fails
  adultsInput.value = "0";
  childrenInput.value = "0";
  infantsInput.value = "0";

  const isValid = env.window.WanderIndiaPlanner.validateForm();
  assert.strictEqual(isValid, false, "validateForm must return false when total travellers = 0");
  assert.strictEqual(travError.hidden, false, "travellers-error element must be visible");
  assert.ok(travError.textContent.includes("0 travellers") || travError.textContent.includes("at least 1"));

  // 1 adult -> validation passes
  adultsInput.value = "1";
  const isValidPass = env.window.WanderIndiaPlanner.validateForm();
  assert.strictEqual(isValidPass, true, "validateForm must pass when total travellers >= 1");
  assert.strictEqual(travError.hidden, true, "travellers-error element must be hidden");
});

// =============================================================================
// TEST 4: Accommodation calculation uses rooms × nights × rate
// =============================================================================
runTest("Accommodation calculation uses rooms × nights × rate", () => {
  const { env } = setupVMContext();
  const calcAcc = env.window.WanderIndiaPlanner.calculateAccommodationExpense;

  // 2 rooms, 3 nights, ₹2,500/night = ₹15,000 (numeric rate sets user_entered)
  const res = calcAcc(2, 3, 2500);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.expense.amount, 15000);
  assert.strictEqual(res.expense.currency, "INR");
  assert.strictEqual(res.expense.status, "user_entered");

  // Object rate preserves specified status
  const resEst = calcAcc(2, 3, { rate: 2500, status: "estimated" });
  assert.strictEqual(resEst.expense.amount, 15000);
  assert.strictEqual(resEst.expense.status, "estimated");

  // 0 nights = known zero ₹0
  const zeroNights = calcAcc(2, 0, 2500);
  assert.strictEqual(zeroNights.success, true);
  assert.strictEqual(zeroNights.expense.amount, 0);
  assert.strictEqual(zeroNights.expense.status, "user_entered");
});

// =============================================================================
// TEST 5: Missing accommodation rate produces unavailable
// =============================================================================
runTest("Missing accommodation rate produces unavailable status with null amount", () => {
  const { env } = setupVMContext();
  const calcAcc = env.window.WanderIndiaPlanner.calculateAccommodationExpense;

  // Positive nights with null rate -> unavailable
  const resNull = calcAcc(2, 3, null);
  assert.strictEqual(resNull.success, true);
  assert.strictEqual(resNull.expense.amount, null);
  assert.strictEqual(resNull.expense.status, "unavailable");

  // Positive nights with undefined rate -> unavailable
  const resUndef = calcAcc(1, 4, undefined);
  assert.strictEqual(resUndef.success, true);
  assert.strictEqual(resUndef.expense.amount, null);
  assert.strictEqual(resUndef.expense.status, "unavailable");
});

// =============================================================================
// TEST 6: Explicit zero accommodation rate remains known zero
// =============================================================================
runTest("Explicit zero accommodation rate produces valid known zero", () => {
  const { env } = setupVMContext();
  const calcAcc = env.window.WanderIndiaPlanner.calculateAccommodationExpense;

  // 2 rooms, 4 nights, ₹0/night (e.g. staying with family/friends)
  const res = calcAcc(2, 4, 0);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.expense.amount, 0);
  assert.strictEqual(res.expense.status, "user_entered");
  assert.strictEqual(res.expense.currency, "INR");

  const resEst = calcAcc(2, 4, { rate: 0, status: "estimated" });
  assert.strictEqual(resEst.expense.amount, 0);
  assert.strictEqual(resEst.expense.status, "estimated");
});

// =============================================================================
// TEST 7: Food calculation uses each active group's rate
// =============================================================================
runTest("Food calculation uses each active group's rate (adults, children, infants)", () => {
  const { env } = setupVMContext();
  const calcFood = env.window.WanderIndiaPlanner.calculateFoodExpense;

  const travellers = { adults: 2, children: 1, infants: 1 };
  const rates = { adult: 800, child: 400, infant: 100 };
  const days = 3;

  // (2*800 + 1*400 + 1*100) * 3 = (1600 + 400 + 100) * 3 = 2100 * 3 = 6300
  const res = calcFood(travellers, rates, days);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.expense.amount, 6300);
  assert.strictEqual(res.expense.currency, "INR");
  assert.strictEqual(res.expense.status, "estimated");
});

// =============================================================================
// TEST 8: Missing active-group food rate produces unavailable
// =============================================================================
runTest("Missing active-group food rate produces unavailable expense", () => {
  const { env } = setupVMContext();
  const calcFood = env.window.WanderIndiaPlanner.calculateFoodExpense;

  // Adults and children are active, but children rate is missing
  const travellers = { adults: 2, children: 1, infants: 0 };
  const rates = { adult: 800, child: null, infant: 0 };
  const days = 4;

  const res = calcFood(travellers, rates, days);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.expense.amount, null);
  assert.strictEqual(res.expense.status, "unavailable");
});

// =============================================================================
// TEST 9: Inactive-group missing rate does not invalidate food calculation
// =============================================================================
runTest("Inactive-group missing rate does not invalidate food calculation", () => {
  const { env } = setupVMContext();
  const calcFood = env.window.WanderIndiaPlanner.calculateFoodExpense;

  // Adults active (2), children (0) and infants (0) inactive. Children/infants rates are null.
  const travellers = { adults: 2, children: 0, infants: 0 };
  const rates = { adult: 800, child: null, infant: null };
  const days = 5;

  // 2 * 800 * 5 = 8000
  const res = calcFood(travellers, rates, days);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.expense.amount, 8000);
  assert.strictEqual(res.expense.status, "estimated");
});

// =============================================================================
// TEST 10: All six expense categories connect correctly
// =============================================================================
runTest("All six expense categories connect correctly with 5 canonical fields", () => {
  const { env } = setupVMContext();
  const getExpenses = env.window.WanderIndiaPlanner.getItemizedExpensesFromDOM;

  // Set user-entered values on 2 categories, leave others empty
  env.elements["expense-intercity-amount"].value = "7500";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-intercity-notes"].value = "Train AC 2-tier";
  env.elements["expense-intercity-source"].value = "IRCTC";

  env.elements["expense-activities-amount"].value = "2000";
  env.elements["expense-activities-status"].value = "estimated";
  env.elements["expense-activities-notes"].value = "Fort tickets";

  const expenses = getExpenses();
  const expectedCats = [
    "intercityTransport",
    "accommodation",
    "food",
    "localTransport",
    "activities",
    "miscellaneous"
  ];

  assert.strictEqual(Object.keys(expenses).length, 6);
  expectedCats.forEach(cat => {
    assert.ok(expenses[cat], `Category ${cat} must exist in expenses`);
    assert.ok("amount" in expenses[cat], `Category ${cat} must have amount key`);
    assert.strictEqual(expenses[cat].currency, "INR", `Category ${cat} currency must be INR`);
    assert.ok("status" in expenses[cat], `Category ${cat} must have status key`);
    assert.ok("notes" in expenses[cat], `Category ${cat} must have notes key`);
    assert.ok("source" in expenses[cat], `Category ${cat} must have source key`);
  });

  assert.strictEqual(expenses.intercityTransport.amount, 7500);
  assert.strictEqual(expenses.intercityTransport.status, "user_entered");
  assert.strictEqual(expenses.intercityTransport.notes, "Train AC 2-tier");
  assert.strictEqual(expenses.intercityTransport.source, "IRCTC");

  assert.strictEqual(expenses.activities.amount, 2000);
  assert.strictEqual(expenses.activities.status, "estimated");
  assert.strictEqual(expenses.activities.notes, "Fort tickets");
});

// =============================================================================
// TEST 11: Unavailable expenses are not counted as zero
// =============================================================================
runTest("Unavailable expenses are preserved as null and not counted as zero", () => {
  const { env } = setupVMContext();
  const budgetEngine = env.window.WanderIndiaPlanner.getBudgetEngine();

  const expenses = {
    intercityTransport: { amount: 5000, currency: "INR", status: "user_entered", notes: null, source: null },
    accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    food: { amount: 3000, currency: "INR", status: "estimated", notes: null, source: null },
    localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    activities: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
  };

  const res = budgetEngine.calculateItemizedBudget({
    expenses: expenses,
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  });

  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.isComplete, false, "Budget must be incomplete when categories are unavailable");
  assert.strictEqual(res.data.summary.availableCategoryCount, 2);
  assert.strictEqual(res.data.summary.unavailableCategoryCount, 4);

  // Unavailable categories must have amount null, never 0
  assert.strictEqual(res.data.breakdown.accommodation.amount, null);
  assert.strictEqual(res.data.breakdown.accommodation.status, "unavailable");
  assert.strictEqual(res.data.breakdown.localTransport.amount, null);
});

// =============================================================================
// TEST 12: Contingency is calculated on known expenses only
// =============================================================================
runTest("Contingency is calculated on known expenses only", () => {
  const { env } = setupVMContext();
  const budgetEngine = env.window.WanderIndiaPlanner.getBudgetEngine();

  // Known subtotal = 5000 + 3000 = 8000. 10% contingency = 800. Total = 8800.
  const expenses = {
    intercityTransport: { amount: 5000, currency: "INR", status: "user_entered", notes: null, source: null },
    accommodation: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    food: { amount: 3000, currency: "INR", status: "estimated", notes: null, source: null },
    localTransport: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    activities: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null },
    miscellaneous: { amount: null, currency: "INR", status: "unavailable", notes: null, source: null }
  };

  const res = budgetEngine.calculateItemizedBudget({
    expenses: expenses,
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  });

  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 8000);
  assert.strictEqual(res.data.summary.contingencyPercentage, 10);
  assert.strictEqual(res.data.summary.contingencyAmount, 800);
  assert.strictEqual(res.data.summary.knownTotal, 8800);
});

// =============================================================================
// TEST 13: Missing contingency percentage is not silently defaulted
// =============================================================================
runTest("Missing contingency percentage is not silently defaulted", () => {
  const { env } = setupVMContext();
  const contingencyInput = env.elements["contingency-percentage"];
  const summaryContingencyPct = env.elements["summary-contingency-pct"];
  const summaryContingencyAmount = env.elements["summary-contingency-amount"];
  const budgetCompletenessNotice = env.elements["budget-completeness-notice"];

  // Contingency input empty
  contingencyInput.value = "";
  env.elements["expense-intercity-amount"].value = "4000";
  env.elements["expense-intercity-status"].value = "user_entered";

  const liveRes = env.window.WanderIndiaPlanner.updateLiveBudget();
  assert.strictEqual(liveRes.success, false, "updateLiveBudget must fail when contingency is missing");
  assert.strictEqual(liveRes.reason, "missing_contingency");

  // Contingency cushion must be "—", not 0 or 10 or any defaulted number
  assert.strictEqual(summaryContingencyPct.textContent, "—");
  assert.strictEqual(summaryContingencyAmount.textContent, "—");
  assert.ok(budgetCompletenessNotice.textContent.includes("explicit contingency percentage"));

  // Also verify engine rejects missing/null contingency rather than defaulting
  const budgetEngine = env.window.WanderIndiaPlanner.getBudgetEngine();
  const engineRes = budgetEngine.calculateItemizedBudget({
    expenses: {
      intercityTransport: { amount: 4000, currency: "INR", status: "user_entered", notes: null, source: null }
    },
    contingencyPercentage: null,
    travellers: { adults: 1, children: 0, infants: 0 }
  });
  assert.strictEqual(engineRes.success, false);
  assert.ok(engineRes.errors.some(e => e.includes("Contingency percentage is required")));
});

// =============================================================================
// TEST 14: Budget completeness is displayed correctly
// =============================================================================
runTest("Budget completeness is displayed correctly (Complete vs Incomplete)", () => {
  const { env } = setupVMContext();
  const contingencyInput = env.elements["contingency-percentage"];
  const badge = env.elements["budget-completeness-badge"];
  const notice = env.elements["budget-completeness-notice"];

  contingencyInput.value = "10";

  // Case A: Incomplete (only 2 categories entered)
  env.elements["expense-intercity-amount"].value = "5000";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-food-amount"].value = "2000";
  env.elements["expense-food-status"].value = "user_entered";

  env.window.WanderIndiaPlanner.updateLiveBudget();
  assert.ok(badge.className.includes("badge-incomplete"));
  assert.ok(badge.textContent.includes("Incomplete Budget (2/6)"));
  assert.ok(notice.textContent.includes("incomplete") || notice.textContent.includes("unavailable"));

  // Case B: Complete (all 6 categories entered)
  const prefixes = ["intercity", "accommodation", "food", "local", "activities", "miscellaneous"];
  prefixes.forEach(p => {
    env.elements[`expense-${p}-amount`].value = "1000";
    env.elements[`expense-${p}-status`].value = "user_entered";
  });

  env.window.WanderIndiaPlanner.updateLiveBudget();
  assert.ok(badge.className.includes("badge-complete"));
  assert.ok(badge.textContent.includes("Complete Budget (6/6)"));
  assert.ok(notice.textContent.includes("All six expense categories are verified"));
});

// =============================================================================
// TEST 15: Existing V1 saved-trip data remains unchanged
// =============================================================================
runTest("Existing V1 saved-trip data remains unchanged on page load", () => {
  const legacyV1Json = JSON.stringify({
    savedAt: "2026-10-15T10:00:00.000Z",
    departureCity: "Pune",
    destination: "goa",
    duration: 4,
    adults: 2,
    children: 1,
    totalBudget: "35000",
    interests: ["beaches", "food"],
    travelStyle: "balanced"
  });

  const { env } = setupVMContext({
    wanderindia_saved_trip: legacyV1Json
  });

  // Zero localStorage setItem calls on load
  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 0, "Page load must not write to localStorage");

  // In-memory raw string must be identical
  const inMem = env.window.WanderIndiaPlanner.getRawSavedTripString();
  assert.strictEqual(inMem, legacyV1Json, "Original serialized V1 string must be preserved byte-for-byte in memory");
});

// =============================================================================
// TEST 16: Existing V2 validation and restore behavior remains intact
// =============================================================================
runTest("Existing V2 validation and restore behavior remains intact", () => {
  const validV2 = {
    schema_version: "2.0",
    savedAt: "2026-11-04T12:00:00.000Z",
    departureCity: "Delhi",
    destination: "jaipur",
    duration: 5,
    tripDays: 5,
    accommodationNights: 4,
    adults: 3,
    children: 1,
    infants: 0,
    travellers: { adults: 3, children: 1, infants: 0, total: 4 },
    rooms: { suggested: 2, selected: 2 },
    contingencyPercentage: 12,
    expenses: {
      intercityTransport: { amount: 3500, currency: "INR", status: "user_entered", notes: null, source: null },
      accommodation: { amount: 12000, currency: "INR", status: "user_entered", notes: null, source: null },
      food: { amount: 6000, currency: "INR", status: "user_entered", notes: null, source: null },
      localTransport: { amount: 2000, currency: "INR", status: "user_entered", notes: null, source: null },
      activities: { amount: 1500, currency: "INR", status: "user_entered", notes: null, source: null },
      miscellaneous: { amount: 1000, currency: "INR", status: "user_entered", notes: null, source: null }
    },
    totalBudget: "50000",
    interests: ["culture", "food"],
    travelStyle: "balanced"
  };

  const { env } = setupVMContext({
    wanderindia_saved_trip: JSON.stringify(validV2)
  });

  // Verify inputs were restored into the DOM
  assert.strictEqual(env.elements["adults-count"].value, "3");
  assert.strictEqual(env.elements["children-count"].value, "1");
  assert.strictEqual(env.elements["contingency-percentage"].value, "12");
  assert.strictEqual(env.elements["expense-intercity-amount"].value, "3500");
  assert.strictEqual(env.elements["expense-accommodation-amount"].value, "12000");

  // Verify live budget was updated
  const badge = env.elements["budget-completeness-badge"];
  assert.ok(badge.textContent.includes("Complete Budget (6/6)"));
});

// =============================================================================
// TEST 17: Explicit Save Trip still works with the canonical V2 schema
// =============================================================================
runTest("Explicit Save Trip still works with the canonical V2 schema", () => {
  const { env } = setupVMContext();

  env.elements["departure-city"].value = "Bengaluru";
  env.elements["planner-destination"].value = "kerala";
  env.elements["duration-number"].value = "6";
  env.elements["nights-number"].value = "5";
  env.elements["adults-count"].value = "2";
  env.elements["children-count"].value = "1";
  env.elements["infants-count"].value = "1";
  env.elements["rooms-count"].value = "1";
  env.elements["contingency-percentage"].value = "8";

  env.elements["expense-intercity-amount"].value = "6000";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-food-amount"].value = "4500";
  env.elements["expense-food-status"].value = "user_entered";

  env.elements["btn-save-trip"].click();

  const setCalls = env.localStorage._getSetItemCalls();
  assert.strictEqual(setCalls.length, 1, "Save Trip click must trigger exactly 1 setItem call");

  const saved = JSON.parse(setCalls[0].val);
  assert.strictEqual(saved.schema_version, "2.0");
  assert.strictEqual(saved.departureCity, "Bengaluru");
  assert.strictEqual(saved.destination, "kerala");
  assert.strictEqual(saved.tripDays, 6);
  assert.strictEqual(saved.accommodationNights, 5);
  assert.strictEqual(saved.travellers.adults, 2);
  assert.strictEqual(saved.travellers.children, 1);
  assert.strictEqual(saved.travellers.infants, 1);
  assert.strictEqual(saved.travellers.total, 4);
  assert.strictEqual(saved.contingencyPercentage, 8);

  const categories = ["intercityTransport", "accommodation", "food", "localTransport", "activities", "miscellaneous"];
  categories.forEach(cat => {
    assert.ok(saved.expenses[cat], `Saved expense ${cat} must exist`);
    assert.strictEqual(saved.expenses[cat].currency, "INR");
    assert.ok("amount" in saved.expenses[cat]);
    assert.ok("status" in saved.expenses[cat]);
  });

  assert.strictEqual(saved.expenses.intercityTransport.amount, 6000);
  assert.strictEqual(saved.expenses.intercityTransport.status, "user_entered");
  assert.strictEqual(saved.expenses.food.amount, 4500);
  assert.strictEqual(saved.expenses.food.status, "user_entered");
  assert.strictEqual(saved.expenses.accommodation.amount, null);
  assert.strictEqual(saved.expenses.accommodation.status, "unavailable");
});

// =============================================================================
// SUMMARY
// =============================================================================
console.log("\n================================================================");
console.log(`  TEST RESULTS: ${passedTests} PASSED, ${totalTests - passedTests} FAILED    `);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
