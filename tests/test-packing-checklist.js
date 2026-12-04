/**
 * =============================================================================
 * WanderIndia V2 - Packing Checklist & Lookbook Upgrade Test Suite
 * File: tests/test-packing-checklist.js
 * =============================================================================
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
  }
}

console.log("================================================================");
console.log("  WANDERINDIA - PACKING CHECKLIST & LOOKBOOK UPGRADE TEST SUITE ");
console.log("================================================================\n");

const outfitDataPath = path.resolve(__dirname, "../frontend/data/outfits-data.js");
const outfitData = require(outfitDataPath);
global.WANDERINDIA_OUTFIT_DATA = outfitData;

const enginePath = path.resolve(__dirname, "../frontend/scripts/planner-outfit-engine.js");
const outfitEngine = require(enginePath);

const visualLibPath = path.resolve(__dirname, "../frontend/data/visual-library.js");
const visualLib = require(visualLibPath);

// Test 1: Engine exposes full interactive packing API
runTest("Engine exports interactive packing checklist helpers & constants", () => {
  const requiredFns = [
    "buildInteractivePackingItems",
    "calculateItemWeightKg",
    "calculatePackingSummary",
    "getPackingTripKey",
    "sanitizePackingItems",
    "loadPackingChecklistState",
    "savePackingChecklistState",
    "resetPackingChecklistState",
    "mountInteractivePackingChecklist"
  ];
  requiredFns.forEach(fn => {
    assert.strictEqual(typeof outfitEngine[fn], "function", `Missing function: ${fn}`);
  });
  assert.strictEqual(outfitEngine.PACKING_STORAGE_KEY, "wanderindia_packing_checklists_v1");
  assert.deepStrictEqual(outfitEngine.PACKING_UNITS, ["pieces", "pairs", "sets", "bottles"]);
});

// Test 2: buildInteractivePackingItems generates valid items with quantities, units, and weights
runTest("Default interactive packing items include positive quantities, valid units, and weights", () => {
  ["goa", "manali", "kashmir", "varanasi", "jaipur"].forEach(dest => {
    const items = outfitEngine.buildInteractivePackingItems(dest, 12, { adults: 2, children: 1, infants: 0 });
    assert(Array.isArray(items) && items.length >= 8, `Expected items for ${dest}`);
    items.forEach(item => {
      assert(typeof item.id === "string" && item.id.length > 0, "Item needs valid id");
      assert(["clothing", "footwear", "weatherGear", "toiletries"].includes(item.category), `Invalid category ${item.category}`);
      assert(typeof item.name === "string" && item.name.length > 0, "Item needs non-empty name");
      assert(Number.isInteger(item.quantity) && item.quantity >= 1, `Expected positive qty for ${item.name}`);
      assert(typeof item.unit === "string" && item.unit.length > 0, `Expected unit for ${item.name}`);
      assert(typeof item.unitWeightKg === "number" && item.unitWeightKg > 0, `Expected positive unitWeightKg for ${item.name}`);
      assert.strictEqual(item.packed, false);
      assert.strictEqual(item.isCustom, false);
    });
  });
});

// Test 3: Item weight & Total Luggage Weight math (centigram-exact, no float drift)
runTest("Weight calculation handles Quantity x Unit Weight and totals without floating-point drift", () => {
  const items = [
    { id: "a", category: "clothing", name: "Cotton T-Shirts", quantity: 5, unit: "pieces", unitWeightKg: 0.2, packed: true, isCustom: false },
    { id: "b", category: "footwear", name: "Hiking Boots", quantity: 2, unit: "pairs", unitWeightKg: 0.85, packed: false, isCustom: false },
    { id: "c", category: "toiletries", name: "Sunscreen", quantity: 1, unit: "bottles", unitWeightKg: 0.15, packed: true, isCustom: true },
    { id: "d", category: "weatherGear", name: "Power Bank", quantity: 1, unit: "pieces", unitWeightKg: 0.3, packed: false, isCustom: true }
  ];

  assert.strictEqual(outfitEngine.calculateItemWeightKg(items[0]), 1);
  assert.strictEqual(outfitEngine.calculateItemWeightKg(items[1]), 1.7);
  assert.strictEqual(outfitEngine.calculateItemWeightKg(items[2]), 0.15);
  assert.strictEqual(outfitEngine.calculateItemWeightKg(items[3]), 0.3);

  const summary = outfitEngine.calculatePackingSummary(items);
  assert.strictEqual(summary.totalItems, 4);
  assert.strictEqual(summary.packedItems, 2);
  assert.strictEqual(summary.totalQuantity, 9);
  assert.strictEqual(summary.totalWeightKg, 3.15);
  assert.strictEqual(summary.packedWeightKg, 1.15);
  assert.strictEqual(summary.byCategory.clothing.weightKg, 1);
  assert.strictEqual(summary.byCategory.footwear.weightKg, 1.7);
});

// Test 4: Editing, custom units, custom item sanitization & clamping
runTest("Sanitization clamps invalid numbers, trims strings, and preserves custom items & custom units", () => {
  const dirty = [
    { name: "  Trekking Poles  ", category: "weatherGear", quantity: 120, unit: "sets", unitWeightKg: 0.45, packed: true, isCustom: true },
    { name: "Water Filter", category: "toiletries", quantity: -3, unit: "bottles", unitWeightKg: -2, packed: false, isCustom: true },
    { name: "Extra Socks", category: "clothing", quantity: 6, unit: "packs", unitWeightKg: 0.08, packed: true, isCustom: false },
    { name: "   ", category: "clothing", quantity: 1 } // blank name ignored
  ];
  const clean = outfitEngine.sanitizePackingItems(dirty);
  assert.strictEqual(clean.length, 3);
  assert.strictEqual(clean[0].name, "Trekking Poles");
  assert.strictEqual(clean[0].quantity, 99);
  assert.strictEqual(clean[0].isCustom, true);
  assert.strictEqual(clean[1].quantity, 0);
  assert.strictEqual(clean[1].unitWeightKg, 0);
  assert.strictEqual(clean[2].unit, "packs", "Custom unit must be preserved");
});

// Test 5: localStorage persistence save / load / reset per tripKey without touching wanderindia_saved_trip
runTest("Trip-keyed localStorage persistence saves, restores, and resets without touching wanderindia_saved_trip", () => {
  const store = {};
  global.window = {
    localStorage: {
      getItem: k => (Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null),
      setItem: (k, v) => { store[k] = String(v); },
      removeItem: k => { delete store[k]; }
    }
  };
  store.wanderindia_saved_trip = JSON.stringify({ sentinel: "must_not_be_touched" });

  const keyGoa = outfitEngine.getPackingTripKey("goa", 12, { adults: 2, children: 0, infants: 0 });
  const keyManali = outfitEngine.getPackingTripKey("manali", 1, { adults: 2, children: 1, infants: 0 });
  assert.strictEqual(keyGoa, "goa_m12_a2_c0_i0");
  assert.strictEqual(keyManali, "manali_m1_a2_c1_i0");

  const defaults = outfitEngine.buildInteractivePackingItems("goa", 12, { adults: 2, children: 0, infants: 0 });
  defaults[0].quantity = 5;
  defaults[0].packed = true;
  defaults.push({
    id: "custom-snorkels",
    category: "weatherGear",
    name: "Snorkel Mask",
    quantity: 2,
    unit: "sets",
    unitWeightKg: 0.6,
    packed: true,
    isCustom: true
  });

  const savedOk = outfitEngine.savePackingChecklistState(keyGoa, defaults);
  assert.strictEqual(savedOk, true);
  const loaded = outfitEngine.loadPackingChecklistState(keyGoa, []);
  assert.strictEqual(loaded.length, defaults.length);
  assert.strictEqual(loaded[0].quantity, 5);
  assert.strictEqual(loaded[0].packed, true);
  assert.strictEqual(loaded[loaded.length - 1].name, "Snorkel Mask");

  // Resetting removes only that trip key
  outfitEngine.resetPackingChecklistState(keyGoa);
  const freshDefaults = outfitEngine.buildInteractivePackingItems("goa", 12, { adults: 2, children: 0, infants: 0 });
  const afterReset = outfitEngine.loadPackingChecklistState(keyGoa, freshDefaults);
  assert.strictEqual(afterReset.length, freshDefaults.length);

  // Confirm wanderindia_saved_trip remained completely untouched
  assert.strictEqual(store.wanderindia_saved_trip, JSON.stringify({ sentinel: "must_not_be_touched" }));
  delete global.window;
});

// Test 6: Printable guide HTML includes customized quantities and total weight when packingItems provided
runTest("generatePrintableGuideHTML outputs customized item quantities, units, and luggage weight", () => {
  const rec = outfitEngine.generateOutfitRecommendations({ destination: "manali", month: 1, adults: 2, children: 0, infants: 0 });
  const dayPlan = outfitEngine.generateDayWiseOutfitPlan([], "manali", 1, { adults: 2, children: 0, infants: 0 });
  const customItems = [
    { id: "c1", category: "clothing", name: "Merino Base Layer", quantity: 4, unit: "sets", unitWeightKg: 0.35, packed: true, isCustom: false },
    { id: "c2", category: "weatherGear", name: "Hand Warmers", quantity: 2, unit: "packs", unitWeightKg: 0.25, packed: false, isCustom: true }
  ];
  const html = outfitEngine.generatePrintableGuideHTML(rec, dayPlan, { packingItems: customItems });
  assert(html.includes("Total Estimated Luggage Weight"), "Must display total weight in print guide");
  assert(html.includes("1.90 kg"), "Expected 4*0.35 + 2*0.25 = 1.90 kg");
  assert(html.includes("4 sets"), "Expected quantity & unit in print list");
  assert(html.includes("2 packs"), "Expected custom unit in print list");
});

// Test 7: DOM & integration contracts across outfit and planner files
runTest("outfit.html, outfit.js, planner.html, planner.js, and CSS expose shared checklist hooks", () => {
  const outfitHtml = fs.readFileSync(path.resolve(__dirname, "../frontend/outfit.html"), "utf8");
  const outfitJs = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/outfit.js"), "utf8");
  const plannerHtml = fs.readFileSync(path.resolve(__dirname, "../frontend/planner.html"), "utf8");
  const plannerJs = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");
  const plannerCss = fs.readFileSync(path.resolve(__dirname, "../frontend/styles/planner.css"), "utf8");

  assert(outfitHtml.includes('id="packing-toolbar"'), "outfit.html missing #packing-toolbar");
  assert(outfitHtml.includes('id="packing-columns-grid"'), "outfit.html missing #packing-columns-grid");
  assert(outfitJs.includes("mountInteractivePackingChecklist"), "outfit.js must use mountInteractivePackingChecklist");

  assert(plannerHtml.includes('id="planner-packing-toolbar"'), "planner.html missing #planner-packing-toolbar");
  assert(plannerHtml.includes('id="packing-grid"'), "planner.html missing #packing-grid");
  assert(plannerJs.includes("mountInteractivePackingChecklist"), "planner.js must use mountInteractivePackingChecklist");
  assert(plannerJs.includes("packingChecklistState"), "planner.js must support saving/restoring packingChecklistState");

  assert(plannerCss.includes(".packing-summary-bar"), "planner.css must style .packing-summary-bar");
  assert(plannerCss.includes(".packing-add-form"), "planner.css must style .packing-add-form");
  assert(plannerCss.includes(".packing-qty-stepper"), "planner.css must style .packing-qty-stepper");
});

// Test 8: Lookbook Quality Audit & Signature Activities Preservation
runTest("Lookbook upgrade preserves 65 untouched Signature Activities and removes flagged weak photos", () => {
  const destKeys = Object.keys(visualLib.DESTINATION_VISUALS);
  assert.strictEqual(destKeys.length, 13, "Must preserve 13 destinations");
  let actCount = 0;
  destKeys.forEach(k => {
    actCount += visualLib.DESTINATION_VISUALS[k].activities.length;
  });
  assert.strictEqual(actCount, 65, "Must preserve all 65 Signature Destination Activities");

  const looks = visualLib.OUTFIT_VISUALS.editorial_looks;
  assert.strictEqual(looks.length, 156, "Must preserve 156 curated editorial looks");

  // Confirm flagged weak / mislabeled / worker / headshot images were removed
  const bannedFragments = [
    "photo-1624214390729-8516e8156d29", // jaipur turban close-up
    "photo-1597294151491-1d22b38698d6", // jaipur kid close-up
    "photo-1774521949393-d0cd311fd770", // goa cropped top
    "photo-1768654930111-c007226f15b7-bad" // placeholder check not needed; verify real replaced IDs below
  ];
  const replacedIdsToCheck = new Map([
    ["chandigarh-solo-women-summer-01", "rex/Zulfugar"],
    ["varanasi-solo-women-summer-01", "photo-1722303612565-aad9a66a69ac"], // Gurpreet Sidhu
    ["varanasi-solo-men-winter-01", "ARTO SURAJ"],
    ["mumbai-solo-women-winter-01", "Pradnyal Gandhi"],
    ["delhi-solo-men-winter-01", "PRATEEK JAISWAL"],
    ["kashmir-family-winter-01", "Billjones94"],
    ["manali-solo-men-winter-01", "Noor Alam"],
    ["manali-solo-women-winter-01", "Maahid Photos"],
    ["kerala-solo-men-summer-01", "Bennit Antony"],
    ["darjeeling-solo-men-winter-01", "Angshu Purkait"],
    ["goa-family-summer-01", "Kashish Lamba"]
  ]);

  const byId = Object.fromEntries(looks.map(l => [l.id, l]));
  replacedIdsToCheck.forEach((expectedSubstr, id) => {
    const entry = byId[id];
    assert(entry, `Missing lookbook entry ${id}`);
    if (expectedSubstr.startsWith("photo-")) {
      assert(entry.imageUrl.includes(expectedSubstr), `${id} should use upgraded photo ${expectedSubstr}`);
    } else if (!expectedSubstr.includes("/")) {
      assert.strictEqual(entry.photographer, expectedSubstr, `${id} photographer should be ${expectedSubstr}, got ${entry.photographer}`);
    }
  });
  bannedFragments.slice(0, 3).forEach(frag => {
    assert(!looks.some(l => l.imageUrl.includes(frag)), `Removed weak image still present: ${frag}`);
  });
});

console.log("\n================================================================");
console.log(`  PACKING CHECKLIST & LOOKBOOK TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log("================================================================");

if (passedTests !== totalTests) {
  process.exit(1);
}
