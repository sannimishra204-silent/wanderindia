/**
 * WANDERINDIA V2 - TICKET ANTI-07 VERIFICATION TEST SUITE
 *
 * Verifies:
 * 1. Dynamic visual category allocations progress bar (`#breakdown-bars-visual`) across all 6 categories + buffer.
 * 2. Real-time Target Budget Variance in `#v2-budget-summary` (under/over target indicators).
 * 3. Real-time synchronization of output Comparison Card when `#total-budget` changes on rendered trip.
 * 4. Hero banner image fallback & offline resilience (`AUD-RESIL-01`) on `#trip-banner-img`.
 * 5. Form Reset cleanly clears variance indicator, breakdown bars, and restores initial states.
 * 6. Saved trip restore cleanly hydrates target budget variance and breakdown bars.
 */

const assert = require("assert");
const fs = require("fs");
const path = require("path");

console.log("================================================================");
console.log("  WANDERINDIA V2 - TICKET ANTI-07 VERIFICATION TEST SUITE       ");
console.log("================================================================\n");

// Read codebases
const plannerJsCode = fs.readFileSync(path.join(__dirname, "../frontend/scripts/planner.js"), "utf8");
const plannerHtmlCode = fs.readFileSync(path.join(__dirname, "../frontend/planner.html"), "utf8");
const plannerCssCode = fs.readFileSync(path.join(__dirname, "../frontend/styles/planner.css"), "utf8");

// Load engines
const budgetEngine = require("../frontend/scripts/planner-budget-engine.js");
const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");
const ratesStore = require("../frontend/data/planner-rates.js");

function createMockEnvironment() {
  const elements = {};
  const storage = {};

  const localStorageMock = {
    getItem: (k) => (k in storage ? storage[k] : null),
    setItem: (k, v) => { storage[k] = String(v); },
    removeItem: (k) => { delete storage[k]; },
    clear: () => { Object.keys(storage).forEach(k => delete storage[k]); }
  };

  function makeElement(id, tag = "div", props = {}) {
    const listeners = {};
    const el = {
      id: id,
      tagName: tag.toUpperCase(),
      value: props.value !== undefined ? props.value : "",
      textContent: props.textContent || "",
      innerHTML: props.innerHTML || "",
      hidden: props.hidden !== undefined ? props.hidden : false,
      disabled: props.disabled || false,
      checked: props.checked || false,
      name: props.name || "",
      type: props.type || (tag === "input" ? "text" : undefined),
      className: props.className || "",
      src: "",
      alt: "",
      onerror: null,
      title: "",
      addEventListener: (event, fn) => {
        if (!listeners[event]) listeners[event] = [];
        listeners[event].push(fn);
      },
      dispatchEvent: (event) => {
        const type = typeof event === "string" ? event : event.type;
        if (listeners[type]) {
          listeners[type].forEach(fn => fn(event));
        }
      },
      reset: () => {},
      scrollIntoView: () => {}
    };
    elements[id] = el;
    return el;
  }

  // Core Form Controls
  const departureInput = makeElement("departure-city", "input", { value: "Mumbai" });
  const destinationSelect = makeElement("planner-destination", "select", { value: "goa" });
  const durationNumber = makeElement("duration-number", "input", { value: "5" });
  const durationRange = makeElement("duration-range", "input", { value: "5" });
  const durationBadge = makeElement("duration-badge", "span", { textContent: "5 Days" });
  const nightsNumber = makeElement("nights-number", "input", { value: "4" });
  const nightsBadge = makeElement("nights-badge", "span", { textContent: "4 Nights" });
  const adultsInput = makeElement("adults-count", "input", { value: "2" });
  const childrenInput = makeElement("children-count", "input", { value: "0" });
  const infantsInput = makeElement("infants-count", "input", { value: "0" });
  const roomsInput = makeElement("rooms-count", "input", { value: "1" });
  const suggestedRoomsInput = makeElement("suggested-rooms", "input", { value: "1" });
  const suggestedRoomsBadge = makeElement("suggested-rooms-badge", "span", { textContent: "1 Room Suggested" });
  const contingencyInput = makeElement("contingency-percentage", "input", { value: "10" });
  const totalBudgetInput = makeElement("total-budget", "input", { value: "" });
  const budgetPreview = makeElement("budget-preview", "div");
  const destinationPreview = makeElement("destination-preview-pill", "div", { hidden: true });

  // Live Summary Elements
  const summaryKnownSubtotal = makeElement("summary-known-subtotal", "div", { textContent: "₹0" });
  const summaryContingencyPct = makeElement("summary-contingency-pct", "span", { textContent: "—" });
  const summaryContingencyAmount = makeElement("summary-contingency-amount", "div", { textContent: "—" });
  const summaryKnownTotal = makeElement("summary-known-total", "div", { textContent: "₹0" });
  const budgetCompletenessBadge = makeElement("budget-completeness-badge", "span", { textContent: "Incomplete Budget (0/6)" });
  const budgetCompletenessNotice = makeElement("budget-completeness-notice", "div");
  const summaryTargetVarianceRow = makeElement("summary-target-variance-row", "div", { hidden: true });
  const summaryVarianceVal = makeElement("summary-variance-val", "span", { textContent: "—" });

  // Buttons
  const formEl = makeElement("planner-form", "form");
  const btnReset = makeElement("btn-reset", "button");
  const btnGenerate = makeElement("btn-generate", "button");
  const btnSaveTrip = makeElement("btn-save-trip", "button");
  const btnPrintTrip = makeElement("btn-print-trip", "button");
  const btnRegenerate = makeElement("btn-regenerate", "button");
  const saveStatusMsg = makeElement("save-status-msg", "div");

  // Output Elements
  const emptyState = makeElement("planner-empty-state", "div", { hidden: false });
  const outputContainer = makeElement("planner-output", "div", { hidden: true });
  const bannerImg = makeElement("trip-banner-img", "img");
  const bannerRegion = makeElement("banner-region-pill", "span");
  const bannerCategory = makeElement("banner-category-pill", "span");
  const bannerTitle = makeElement("banner-destination-title", "h2");
  const bannerTagline = makeElement("banner-tagline", "p");
  const bannerParamsSummary = makeElement("banner-params-summary", "div");
  const plannerSafetyLink = makeElement("planner-safety-link", "a");
  const safetyCalloutMsg = makeElement("safety-callout-message", "p");

  const costTotalDisplay = makeElement("cost-total-display", "div");
  const costTotalNote = makeElement("cost-total-note", "p");
  const costPerTravellerDisplay = makeElement("cost-per-traveller-display", "div");
  const costPerTravellerNote = makeElement("cost-per-traveller-note", "p");
  const comparisonStatus = makeElement("comparison-status", "div");
  const comparisonDetail = makeElement("comparison-detail", "p");
  const budgetTableBody = makeElement("budget-table-body", "tbody");
  const breakdownBarsVisual = makeElement("breakdown-bars-visual", "div");
  const timelineContainer = makeElement("timeline-days-container", "div");

  const savedTripAlert = makeElement("saved-trip-alert", "aside", { hidden: true });
  const savedTripSummary = makeElement("saved-trip-summary", "span");
  const btnDismissAlert = makeElement("btn-dismiss-saved-alert", "button");
  const btnClearSaved = makeElement("btn-clear-saved", "button");

  // 6 Itemized categories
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
    suggestedRoomsInput.value = "1";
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
    location: { search: "" },
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine,
    WANDERINDIA_PLANNER_RATES: ratesStore
  };

  return {
    window: windowMock,
    document: docMock,
    localStorage: localStorageMock,
    elements: elements
  };
}

function runPlannerInMock(env) {
  const sandbox = {
    window: env.window,
    document: env.document,
    localStorage: env.localStorage,
    URLSearchParams: class MockURLSearchParams {
      constructor(search) { this.search = search; }
      get() { return null; }
    },
    WANDERINDIA_BUDGET_ENGINE: budgetEngine,
    WANDERINDIA_TRAVELLER_ENGINE: travellerEngine,
    WANDERINDIA_PLANNER_RATES: ratesStore,
    console: console,
    Date: Date,
    Math: Math,
    parseInt: parseInt,
    parseFloat: parseFloat,
    isNaN: isNaN,
    String: String,
    Object: Object,
    Array: Array,
    Set: Set
  };

  const vm = require("vm");
  const ctx = vm.createContext(sandbox);
  vm.runInContext(plannerJsCode, ctx);
  return sandbox;
}

let passed = 0;
let total = 0;

function assertTest(name, fn) {
  total++;
  try {
    fn();
    console.log(`[PASS] Test ${total}: ${name}`);
    passed++;
  } catch (err) {
    console.error(`[FAIL] Test ${total}: ${name}`);
    console.error(err);
    process.exitCode = 1;
  }
}

// -----------------------------------------------------------------------------
// TEST 1: Markup and CSS definitions
// -----------------------------------------------------------------------------
assertTest("planner.html contains Target Budget Variance row and breakdown-bars-visual with accessible attributes", () => {
  assert(plannerHtmlCode.includes('id="summary-target-variance-row"'), "Should contain summary-target-variance-row");
  assert(plannerHtmlCode.includes('id="summary-variance-val"'), "Should contain summary-variance-val");
  assert(plannerHtmlCode.includes('id="breakdown-bars-visual"'), "Should contain breakdown-bars-visual");
  assert(plannerHtmlCode.includes('role="img"'), "Breakdown bars visual should have role=img");
  assert(plannerHtmlCode.includes('aria-label="Visual breakdown of travel budget allocations across expense categories"'), "Breakdown bars should have aria-label");
});

assertTest("planner.css contains styles for all 6 canonical categories and live variance pills", () => {
  assert(plannerCssCode.includes(".bar-intercityTransport"), "Should contain .bar-intercityTransport");
  assert(plannerCssCode.includes(".bar-accommodation"), "Should contain .bar-accommodation");
  assert(plannerCssCode.includes(".bar-food"), "Should contain .bar-food");
  assert(plannerCssCode.includes(".bar-localTransport"), "Should contain .bar-localTransport");
  assert(plannerCssCode.includes(".bar-activities"), "Should contain .bar-activities");
  assert(plannerCssCode.includes(".bar-miscellaneous"), "Should contain .bar-miscellaneous");
  assert(plannerCssCode.includes(".bar-contingency"), "Should contain .bar-contingency");
  assert(plannerCssCode.includes(".bar-empty"), "Should contain .bar-empty");
  assert(plannerCssCode.includes(".variance-pill-within"), "Should contain .variance-pill-within");
  assert(plannerCssCode.includes(".variance-pill-exceeds"), "Should contain .variance-pill-exceeds");
});

// -----------------------------------------------------------------------------
// TEST 2: Dynamic Category Breakdown Bars on Plan Generation
// -----------------------------------------------------------------------------
assertTest("Dynamic breakdown-bars-visual renders all active categories and contingency cushion proportionally", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  // Set Goa, 2 adults, 5 days, 4 nights, 1 room, 10% contingency
  env.elements["planner-destination"].value = "goa";
  env.elements["duration-number"].value = "5";
  env.elements["nights-number"].value = "4";
  env.elements["adults-count"].value = "2";
  env.elements["rooms-count"].value = "1";
  env.elements["contingency-percentage"].value = "10";

  // Provide amounts for all 6 categories
  env.elements["expense-intercity-amount"].value = "6000";
  env.elements["expense-intercity-status"].value = "user_entered";
  env.elements["expense-accommodation-amount"].value = "12000";
  env.elements["expense-accommodation-status"].value = "user_entered";
  env.elements["expense-food-amount"].value = "10000";
  env.elements["expense-food-status"].value = "user_entered";
  env.elements["expense-local-amount"].value = "4000";
  env.elements["expense-local-status"].value = "user_entered";
  env.elements["expense-activities-amount"].value = "5000";
  env.elements["expense-activities-status"].value = "user_entered";
  env.elements["expense-miscellaneous-amount"].value = "3000";
  env.elements["expense-miscellaneous-status"].value = "user_entered";

  // Subtotal = 40,000. Contingency (10%) = 4,000. Total = 44,000.
  env.elements["planner-form"].dispatchEvent({ type: "submit", preventDefault: () => {} });

  const barsVisual = env.elements["breakdown-bars-visual"];
  assert(barsVisual.innerHTML.includes("bar-intercityTransport"), "Should contain bar-intercityTransport");
  assert(barsVisual.innerHTML.includes("bar-accommodation"), "Should contain bar-accommodation");
  assert(barsVisual.innerHTML.includes("bar-food"), "Should contain bar-food");
  assert(barsVisual.innerHTML.includes("bar-localTransport"), "Should contain bar-localTransport");
  assert(barsVisual.innerHTML.includes("bar-activities"), "Should contain bar-activities");
  assert(barsVisual.innerHTML.includes("bar-miscellaneous"), "Should contain bar-miscellaneous");
  assert(barsVisual.innerHTML.includes("bar-contingency"), "Should contain bar-contingency");

  // Contingency share = 4000 / 44000 ~ 9.09%
  assert(barsVisual.innerHTML.includes("9.09%"), "Contingency width should be approximately 9.09%");
  // Accommodation share = 12000 / 44000 ~ 27.27%
  assert(barsVisual.innerHTML.includes("27.27%"), "Accommodation width should be approximately 27.27%");
});

// -----------------------------------------------------------------------------
// TEST 3: Incomplete Budget in Breakdown Bars
// -----------------------------------------------------------------------------
assertTest("Breakdown bars visual handles incomplete budget with unavailable categories", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  env.elements["planner-destination"].value = "kashmir";
  env.elements["duration-number"].value = "3";
  env.elements["nights-number"].value = "2";
  env.elements["adults-count"].value = "1";
  env.elements["contingency-percentage"].value = "10";

  // Only accommodation is populated
  env.elements["expense-accommodation-amount"].value = "8000";
  env.elements["expense-accommodation-status"].value = "user_entered";
  // All other categories remain unavailable

  env.elements["planner-form"].dispatchEvent({ type: "submit", preventDefault: () => {} });

  const barsVisual = env.elements["breakdown-bars-visual"];
  assert(barsVisual.innerHTML.includes("bar-accommodation"), "Should render populated category bar");
  assert(!barsVisual.innerHTML.includes("bar-food"), "Should NOT render unpopulated category bar");
  assert(barsVisual.innerHTML.includes("bar-contingency"), "Should render contingency bar on known expense");
});

// -----------------------------------------------------------------------------
// TEST 4: Live Target Budget Variance in Form Summary (Under Target)
// -----------------------------------------------------------------------------
assertTest("Live Target Budget Variance shows under-target variance when known total is below target", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  // Set target budget to ₹50,000
  env.elements["total-budget"].value = "50000";
  env.elements["contingency-percentage"].value = "10";
  env.elements["expense-accommodation-amount"].value = "20000";
  env.elements["expense-accommodation-status"].value = "user_entered";
  // Subtotal = 20,000. Contingency = 2,000. Known total = 22,000. Under target by 28,000.

  env.elements["total-budget"].dispatchEvent({ type: "input" });

  const varRow = env.elements["summary-target-variance-row"];
  const varVal = env.elements["summary-variance-val"];

  assert.strictEqual(varRow.hidden, false, "Variance row should be visible when target budget entered");
  assert(varVal.innerHTML.includes("variance-pill-within"), "Should have variance-pill-within class");
  assert(varVal.innerHTML.includes("28,000 under target"), "Should indicate ₹28,000 under target");
});

// -----------------------------------------------------------------------------
// TEST 5: Live Target Budget Variance in Form Summary (Over Target)
// -----------------------------------------------------------------------------
assertTest("Live Target Budget Variance shows over-target warning when known total exceeds target", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  // Set target budget to ₹15,000
  env.elements["total-budget"].value = "15000";
  env.elements["contingency-percentage"].value = "10";
  env.elements["expense-accommodation-amount"].value = "20000";
  env.elements["expense-accommodation-status"].value = "user_entered";
  // Subtotal = 20,000. Contingency = 2,000. Known total = 22,000. Over target by 7,000.

  env.elements["total-budget"].dispatchEvent({ type: "input" });

  const varRow = env.elements["summary-target-variance-row"];
  const varVal = env.elements["summary-variance-val"];

  assert.strictEqual(varRow.hidden, false, "Variance row should be visible");
  assert(varVal.innerHTML.includes("variance-pill-exceeds"), "Should have variance-pill-exceeds class");
  assert(varVal.innerHTML.includes("7,000 over target"), "Should indicate ₹7,000 over target");
});

// -----------------------------------------------------------------------------
// TEST 6: Real-time Output Comparison Synchronization
// -----------------------------------------------------------------------------
assertTest("Changing target budget dynamically updates Comparison Card in rendered plan without form re-submission", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  env.elements["planner-destination"].value = "goa";
  env.elements["duration-number"].value = "4";
  env.elements["adults-count"].value = "2";
  env.elements["contingency-percentage"].value = "10";
  env.elements["total-budget"].value = "60000";

  // Provide an expense of ₹15,000 (with 10% contingency = ₹16,500 known total)
  env.elements["expense-accommodation-amount"].value = "15000";
  env.elements["expense-accommodation-status"].value = "user_entered";

  // Generate trip
  env.elements["planner-form"].dispatchEvent({ type: "submit", preventDefault: () => {} });

  assert.strictEqual(env.elements["planner-output"].hidden, false, "Output should be visible");
  const compStatus = env.elements["comparison-status"];
  assert(compStatus.innerHTML.includes("status-within"), "Initially within budget (₹16,500 <= ₹60,000)");

  // Dynamically change target budget to ₹10,000 while plan is rendered
  env.elements["total-budget"].value = "10000";
  env.elements["total-budget"].dispatchEvent({ type: "input" });

  // Comparison status should update to exceeds budget live (₹16,500 > ₹10,000)
  assert(compStatus.innerHTML.includes("status-exceeds"), "Comparison card should update to status-exceeds in real-time");
  assert(env.elements["comparison-detail"].textContent.includes("exceeds your target budget"), "Detail should state exceeds budget");
});

// -----------------------------------------------------------------------------
// TEST 7: Hero Banner Image Fallback Resilience (AUD-RESIL-01)
// -----------------------------------------------------------------------------
assertTest("Banner image has onerror handler falling back to local asset (AUD-RESIL-01)", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  env.elements["planner-destination"].value = "kashmir";
  env.elements["planner-form"].dispatchEvent({ type: "submit", preventDefault: () => {} });

  const bannerImg = env.elements["trip-banner-img"];
  assert(typeof bannerImg.onerror === "function", "Banner image must have an onerror handler");

  // Simulate network failure by invoking onerror
  bannerImg.onerror();
  assert.strictEqual(bannerImg.onerror, null, "onerror handler should reset to null to prevent loops");
  assert(bannerImg.src.includes("assets/images/kashmir.jpg"), "Fallback should point to local asset");
});

// -----------------------------------------------------------------------------
// TEST 8: Form Reset Cleanliness
// -----------------------------------------------------------------------------
assertTest("Reset Form resets Target Budget Variance row and restores empty breakdown bars placeholder", () => {
  const env = createMockEnvironment();
  runPlannerInMock(env);

  // Set values and generate plan
  env.elements["total-budget"].value = "50000";
  env.elements["contingency-percentage"].value = "10";
  env.elements["total-budget"].dispatchEvent({ type: "input" });
  env.elements["planner-form"].dispatchEvent({ type: "submit", preventDefault: () => {} });

  // Now trigger reset
  env.elements["btn-reset"].dispatchEvent({ type: "click" });

  assert.strictEqual(env.elements["summary-target-variance-row"].hidden, true, "Variance row should be hidden on reset");
  assert.strictEqual(env.elements["summary-variance-val"].textContent, "—", "Variance val should reset to dash");
  assert(env.elements["breakdown-bars-visual"].innerHTML.includes("bar-empty"), "Breakdown bars should reset to placeholder");
});

// -----------------------------------------------------------------------------
// TEST 9: Saved Trip Restore with Target Budget Variance
// -----------------------------------------------------------------------------
assertTest("Restoring saved V2 trip with target budget immediately displays variance and renders bars", () => {
  const env = createMockEnvironment();

  const savedTrip = {
    schema_version: "2.0",
    savedAt: "2026-11-06T12:00:00.000Z",
    departureCity: "Delhi",
    destination: "goa",
    duration: 5,
    tripDays: 5,
    accommodationNights: 4,
    adults: 2,
    children: 0,
    infants: 0,
    travellers: { adults: 2, children: 0, infants: 0, total: 2 },
    rooms: { suggested: 1, selected: 1 },
    contingencyPercentage: 10,
    totalBudget: "40000",
    interests: ["beaches", "food"],
    travelStyle: "balanced",
    expenses: {
      intercityTransport: { amount: 5000, currency: "INR", status: "user_entered", notes: null, source: null },
      accommodation: { amount: 10000, currency: "INR", status: "user_entered", notes: null, source: null },
      food: { amount: 8000, currency: "INR", status: "user_entered", notes: null, source: null },
      localTransport: { amount: 3000, currency: "INR", status: "user_entered", notes: null, source: null },
      activities: { amount: 2000, currency: "INR", status: "user_entered", notes: null, source: null },
      miscellaneous: { amount: 2000, currency: "INR", status: "user_entered", notes: null, source: null }
    }
  };

  env.localStorage.setItem("wanderindia_saved_trip", JSON.stringify(savedTrip));

  runPlannerInMock(env);

  // Subtotal = 30,000. Contingency = 3,000. Total = 33,000. Target = 40,000. Diff = 7,000 under.
  const varRow = env.elements["summary-target-variance-row"];
  const varVal = env.elements["summary-variance-val"];
  assert.strictEqual(varRow.hidden, false, "Variance row should be shown for restored saved trip");
  assert(varVal.innerHTML.includes("7,000 under target"), "Should indicate ₹7,000 under target");

  const barsVisual = env.elements["breakdown-bars-visual"];
  assert(barsVisual.innerHTML.includes("bar-intercityTransport"), "Breakdown bars should be populated on restore");
  assert(barsVisual.innerHTML.includes("bar-contingency"), "Breakdown bars should contain contingency");
});

console.log("\n================================================================");
console.log(`  ANTI-07 TEST RESULTS: ${passed} PASSED, ${total - passed} FAILED    `);
console.log("================================================================\n");

if (passed !== total) {
  process.exit(1);
}
