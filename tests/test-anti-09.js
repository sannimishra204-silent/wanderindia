/**
 * =============================================================================
 * WanderIndia V2 - ANTI-09 Verification Test Suite
 * File: tests/test-anti-09.js
 *
 * Verifies Ticket ANTI-09:
 *  1. Destination Visual Library export integrity (Node.js & simulated browser)
 *  2. All 13 destinations have complete visual sets (Hero + 5-6 Activities)
 *  3. Varanasi primary benchmark completeness (Hero, Temple, Ghat, Boat, Sightseeing, Evening)
 *  4. Strict separation of Actual Outfit Reference Images from Destination Scenery
 *     (A mountain or temple must never be presented as clothing reference)
 *  5. Image Attribution Registry completeness (12 verified fields per record, license compliance)
 *  6. Standalone Outfit Guide HTML semantic landmarks & accessibility contracts
 *  7. Standalone Outfit Guide CSS layout & print media queries
 *  8. Bidirectional Planner-to-Outfit URL parameter handoff contracts
 *  9. Fallback handling for missing/broken images and invalid destination inputs
 * 10. Copy defect QA-DEF-01 resolution in planner.html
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
    if (err.stack) {
      console.error("       Stack:", err.stack.split("\n").slice(1, 4).join("\n"));
    }
  }
}

console.log("================================================================");
console.log("  WANDERINDIA - TICKET ANTI-09 VERIFICATION TEST SUITE          ");
console.log("  Standalone Outfit Guide + Destination Visual Library          ");
console.log("================================================================\n");

// Load visual library
const visualLibPath = path.resolve(__dirname, "../frontend/data/visual-library.js");
const visualLib = require(visualLibPath);

// -----------------------------------------------------------------------------
// Test 1: Module & Browser Export Integrity
// -----------------------------------------------------------------------------
runTest("Visual Library exports DESTINATION_VISUALS, OUTFIT_VISUALS, and IMAGE_ATTRIBUTION_REGISTRY", () => {
  assert.ok(visualLib, "visual-library.js must export an object");
  assert.ok(visualLib.DESTINATION_VISUALS, "Must export DESTINATION_VISUALS");
  assert.ok(visualLib.OUTFIT_VISUALS, "Must export OUTFIT_VISUALS");
  assert.ok(visualLib.IMAGE_ATTRIBUTION_REGISTRY, "Must export IMAGE_ATTRIBUTION_REGISTRY");
  assert.strictEqual(typeof visualLib.getAttribution, "function", "Must export getAttribution helper function");
  assert.strictEqual(typeof visualLib.getVisualsForDestination, "function", "Must export getVisualsForDestination helper");

  // Verify simulated browser window attachment
  const simulatedWindow = {};
  global.window = simulatedWindow;
  const scriptContent = fs.readFileSync(visualLibPath, "utf8");
  eval(scriptContent);
  assert.ok(simulatedWindow.WANDERINDIA_VISUAL_LIBRARY, "Must attach WANDERINDIA_VISUAL_LIBRARY to window in browser");
  assert.ok(simulatedWindow.WANDERINDIA_VISUAL_LIBRARY.DESTINATION_VISUALS, "Browser global must have DESTINATION_VISUALS");
});

// -----------------------------------------------------------------------------
// Test 2: Destination Coverage Across All 13 Destinations
// -----------------------------------------------------------------------------
runTest("All 13 canonical destinations have complete visual sets (Hero + 5-6 Activities)", () => {
  const expectedDestinations = [
    "varanasi", "goa", "kashmir", "jaipur", "manali", "kerala",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  const actualDestinations = Object.keys(visualLib.DESTINATION_VISUALS);
  assert.strictEqual(actualDestinations.length, 13, `Expected 13 destinations, got ${actualDestinations.length}`);

  expectedDestinations.forEach(destId => {
    assert.ok(actualDestinations.includes(destId), `Destination '${destId}' must exist in DESTINATION_VISUALS`);
    const d = visualLib.DESTINATION_VISUALS[destId];
    assert.strictEqual(d.id, destId, `Destination id must match key '${destId}'`);
    assert.ok(d.name && d.name.length > 0, `Destination '${destId}' must have a name`);
    assert.ok(d.hero && d.hero.imageUrl, `Destination '${destId}' must have a hero with imageUrl`);
    assert.strictEqual(d.hero.itemType, "destination_scene", `Destination '${destId}' hero itemType must be 'destination_scene'`);
    assert.ok(Array.isArray(d.activities), `Destination '${destId}' activities must be an array`);
    assert.ok(d.activities.length >= 5, `Destination '${destId}' must have at least 5 activities (has ${d.activities.length})`);

    // Verify activity structure
    d.activities.forEach(act => {
      assert.ok(act.id, `Activity must have id in ${destId}`);
      assert.ok(act.title, `Activity must have title in ${destId}`);
      assert.ok(act.imageUrl, `Activity must have imageUrl in ${destId}`);
      assert.ok(act.photographer, `Activity must have photographer in ${destId}`);
      assert.strictEqual(act.itemType, "destination_scene", `Activity in ${destId} itemType must be 'destination_scene'`);
    });
  });
});

// -----------------------------------------------------------------------------
// Test 3: Varanasi Benchmark Completeness
// -----------------------------------------------------------------------------
runTest("Varanasi benchmark includes Hero, Temple, Ghat, Boat, Sightseeing, and Evening experience", () => {
  const varanasi = visualLib.DESTINATION_VISUALS["varanasi"];
  assert.ok(varanasi, "Varanasi visual entry must exist");
  assert.ok(varanasi.hero && varanasi.hero.imageUrl, "Varanasi hero must have image URL");

  const categories = varanasi.activities.map(a => (a.category || "").toLowerCase());
  const titles = varanasi.activities.map(a => (a.title || "").toLowerCase());
  const keys = varanasi.activities.map(a => (a.key || "").toLowerCase());

  // Temple visit check
  assert.ok(
    keys.includes("temple_visit") || titles.some(t => t.includes("temple") || t.includes("vishwanath")),
    "Varanasi must include a Temple Visit activity"
  );

  // Ghat exploration check
  assert.ok(
    keys.includes("ghat_walk") || titles.some(t => t.includes("ghat")),
    "Varanasi must include a Ghat exploration activity"
  );

  // Boat ride check
  assert.ok(
    keys.includes("boat_ride") || titles.some(t => t.includes("boat")),
    "Varanasi must include a Boat ride activity"
  );

  // Sightseeing check
  assert.ok(
    keys.includes("sightseeing") || titles.some(t => t.includes("sarnath") || t.includes("gali")),
    "Varanasi must include a Sightseeing activity"
  );

  // Evening experience check
  assert.ok(
    keys.includes("evening_experience") || titles.some(t => t.includes("aarti") || t.includes("evening")),
    "Varanasi must include an Evening Experience (Ganga Aarti) activity"
  );
});

// -----------------------------------------------------------------------------
// Test 4: Strict Separation: Actual Outfits vs. Destination Scenery
// -----------------------------------------------------------------------------
runTest("Actual outfit reference images are strictly separated from destination scenery", () => {
  const outfitVisuals = visualLib.OUTFIT_VISUALS;
  assert.ok(outfitVisuals, "OUTFIT_VISUALS must exist");

  const expectedCategories = ["garments", "footwear", "accessories", "couples", "families", "activity_styling"];
  expectedCategories.forEach(cat => {
    assert.ok(Array.isArray(outfitVisuals[cat]), `OUTFIT_VISUALS.${cat} must be an array`);
    assert.ok(outfitVisuals[cat].length > 0, `OUTFIT_VISUALS.${cat} must contain at least 1 item`);
  });

  // Verify that every single item in OUTFIT_VISUALS has itemType === 'clothing_reference'
  expectedCategories.forEach(cat => {
    outfitVisuals[cat].forEach(item => {
      assert.strictEqual(
        item.itemType,
        "clothing_reference",
        `Item '${item.title}' in category '${cat}' must have itemType 'clothing_reference'`
      );
      assert.ok(item.imageUrl, `Item '${item.title}' must have imageUrl`);
      assert.ok(item.clothingType, `Item '${item.title}' must specify clothingType`);
      assert.ok(item.creator, `Item '${item.title}' must credit creator`);
    });
  });

  // Cross-check: No item in OUTFIT_VISUALS should be classified as destination_scene
  expectedCategories.forEach(cat => {
    outfitVisuals[cat].forEach(item => {
      assert.notStrictEqual(
        item.itemType,
        "destination_scene",
        `Outfit reference '${item.title}' must NEVER have itemType 'destination_scene'`
      );
    });
  });

  // Cross-check: No item in DESTINATION_VISUALS should have itemType 'clothing_reference'
  Object.keys(visualLib.DESTINATION_VISUALS).forEach(destKey => {
    const d = visualLib.DESTINATION_VISUALS[destKey];
    assert.strictEqual(d.hero.itemType, "destination_scene");
    d.activities.forEach(act => {
      assert.strictEqual(act.itemType, "destination_scene", `Activity '${act.title}' in '${destKey}' must be 'destination_scene'`);
    });
  });
});

// -----------------------------------------------------------------------------
// Test 5: Image Attribution Registry Completeness & License Verification
// -----------------------------------------------------------------------------
runTest("Image Attribution Registry has complete 12-field schema and valid licenses", () => {
  const registryObj = visualLib.IMAGE_ATTRIBUTION_REGISTRY;
  assert.ok(registryObj && typeof registryObj === "object", "IMAGE_ATTRIBUTION_REGISTRY must be an object dictionary");
  const registry = Object.values(registryObj);
  assert.ok(registry.length >= 40, `Registry must contain at least 40 verified images (has ${registry.length})`);

  const requiredFields = [
    "id", "title", "category", "itemType", "imageUrl", "sourceWebpage",
    "creator", "licenseName", "licenseUrl", "attributionText",
    "webDisplayPermitted", "pdfEmbeddingPermitted"
  ];

  registry.forEach((entry, idx) => {
    requiredFields.forEach(field => {
      assert.ok(
        entry[field] !== undefined && entry[field] !== null,
        `Registry entry ${idx} ('${entry.id}') missing required field '${field}'`
      );
    });

    assert.ok(
      entry.itemType === "clothing_reference" || entry.itemType === "destination_scene",
      `Registry entry '${entry.id}' itemType must be 'clothing_reference' or 'destination_scene', got '${entry.itemType}'`
    );

    assert.strictEqual(entry.webDisplayPermitted, true, `Entry '${entry.id}' must permit web display`);
    assert.strictEqual(entry.pdfEmbeddingPermitted, true, `Entry '${entry.id}' must permit PDF embedding`);
    assert.ok(
      entry.licenseName.includes("Unsplash") || entry.licenseName.includes("Creative Commons") || entry.licenseName.includes("Editorial") || entry.licenseName.includes("Public Domain"),
      `Entry '${entry.id}' has unverified license: '${entry.licenseName}'`
    );
  });
});

// -----------------------------------------------------------------------------
// Test 6: Standalone Outfit Guide HTML Structure & Accessibility
// -----------------------------------------------------------------------------
runTest("outfit.html contains semantic landmarks, accessible controls, and required sections", () => {
  const outfitHtmlPath = path.resolve(__dirname, "../frontend/outfit.html");
  assert.ok(fs.existsSync(outfitHtmlPath), "outfit.html must exist on disk");
  const html = fs.readFileSync(outfitHtmlPath, "utf8");

  // Semantic landmarks
  assert.ok(html.includes("<main"), "outfit.html must contain <main>");
  assert.ok(html.includes("<header class=\"site-header\""), "outfit.html must contain header");
  assert.ok(html.includes("<footer class=\"site-footer\""), "outfit.html must contain footer");

  // Key IDs
  const requiredIds = [
    "planner-handoff-banner",
    "dest-card-grid",
    "month-pills-row",
    "dest-experience-card",
    "dest-hero-backdrop",
    "activity-cards-grid",
    "climate-normals-strip",
    "cultural-advisory-box",
    "outfit-gallery-card",
    "outfit-filter-tabs",
    "outfit-cards-grid",
    "personas-grid-container",
    "daywise-timeline-container",
    "packing-columns-grid",
    "btn-print-standalone-guide",
    "btn-planner-handoff",
    "wanderindia-print-container"
  ];

  requiredIds.forEach(id => {
    assert.ok(html.includes(`id="${id}"`), `outfit.html must include element with id="${id}"`);
  });

  // Tablist accessibility
  assert.ok(html.includes('role="tablist"'), "outfit.html must contain role='tablist'");
  assert.ok(html.includes('role="tab"'), "outfit.html must contain role='tab'");

  // Navigation link presence
  assert.ok(html.includes('href="planner.html"'), "outfit.html must link back to planner.html");
  assert.ok(html.includes('href="safety.html"'), "outfit.html must link to safety.html");
});

// -----------------------------------------------------------------------------
// Test 7: Standalone Outfit Guide CSS Completeness & Media Queries
// -----------------------------------------------------------------------------
runTest("outfit.css contains responsive grid layouts and print media styles", () => {
  const outfitCssPath = path.resolve(__dirname, "../frontend/styles/outfit.css");
  assert.ok(fs.existsSync(outfitCssPath), "outfit.css must exist on disk");
  const css = fs.readFileSync(outfitCssPath, "utf8");

  // Grid classes
  assert.ok(css.includes(".dest-card-grid"), "outfit.css must style .dest-card-grid");
  assert.ok(css.includes(".activity-cards-grid"), "outfit.css must style .activity-cards-grid");
  assert.ok(css.includes(".outfit-cards-grid"), "outfit.css must style .outfit-cards-grid");
  assert.ok(css.includes(".packing-columns-grid"), "outfit.css must style .packing-columns-grid");

  // Responsive media queries
  assert.ok(css.includes("@media (max-width: 768px)"), "outfit.css must have mobile/tablet breakpoints");
  assert.ok(css.includes("@media print"), "outfit.css must include @media print stylesheet");

  // Image overlay & aspect ratios
  assert.ok(css.includes("object-fit: cover"), "outfit.css must use object-fit: cover for visual media");
});

// -----------------------------------------------------------------------------
// Test 8: Planner-to-Outfit and Outfit-to-Planner Handoff Contract
// -----------------------------------------------------------------------------
runTest("Planner and Outfit guide have reciprocal links and synchronized parameters", () => {
  const plannerHtmlPath = path.resolve(__dirname, "../frontend/planner.html");
  const plannerHtml = fs.readFileSync(plannerHtmlPath, "utf8");

  // Planner contains link to outfit.html in nav and CTA
  assert.ok(plannerHtml.includes('href="outfit.html"'), "planner.html must link to outfit.html in navigation");
  assert.ok(plannerHtml.includes('id="btn-open-standalone-outfit"'), "planner.html must have #btn-open-standalone-outfit");

  // Planner JS dynamically updates handoff href
  const plannerJsPath = path.resolve(__dirname, "../frontend/scripts/planner.js");
  const plannerJs = fs.readFileSync(plannerJsPath, "utf8");
  assert.ok(plannerJs.includes("btnOpenStandaloneOutfit.href"), "planner.js must update btnOpenStandaloneOutfit href");
  assert.ok(plannerJs.includes("outfit.html?destination="), "planner.js must pass destination parameter to outfit.html");

  // Outfit JS parses URL parameters
  const outfitJsPath = path.resolve(__dirname, "../frontend/scripts/outfit.js");
  const outfitJs = fs.readFileSync(outfitJsPath, "utf8");
  assert.ok(outfitJs.includes("URLSearchParams"), "outfit.js must parse query params with URLSearchParams");
  assert.ok(outfitJs.includes("handoffBackLink.href"), "outfit.js must update back link to planner.html");
});

// -----------------------------------------------------------------------------
// Test 9: Fallback Image Handling & Error Recovery
// -----------------------------------------------------------------------------
runTest("Image error handling uses graceful SVG / data URI fallbacks", () => {
  const outfitJsPath = path.resolve(__dirname, "../frontend/scripts/outfit.js");
  const outfitJs = fs.readFileSync(outfitJsPath, "utf8");

  // Verify onerror handler presence
  assert.ok(outfitJs.includes("onerror"), "outfit.js must include onerror image fallback handling");
  assert.ok(
    outfitJs.includes("FALLBACK_CLOTHING_SVG") && outfitJs.includes("data:image/svg+xml"),
    "outfit.js must define a reliable SVG/data-URI fallback for failed clothing images"
  );

  // Verify helper functions don't throw on undefined/unknown inputs
  const unknownVisuals = visualLib.getVisualsForDestination("non_existent_destination");
  assert.strictEqual(unknownVisuals, null, "getVisualsForDestination must safely return null for invalid destination");

  const unknownAttribution = visualLib.getAttribution("non_existent_id");
  assert.strictEqual(unknownAttribution, null, "getAttribution must safely return null for invalid image id");
});

// -----------------------------------------------------------------------------
// Test 10: Copy Defect QA-DEF-01 Resolution in planner.html
// -----------------------------------------------------------------------------
runTest("planner.html copy uses 'climatological normals' instead of 'climate forecast'", () => {
  const plannerHtmlPath = path.resolve(__dirname, "../frontend/planner.html");
  const plannerHtml = fs.readFileSync(plannerHtmlPath, "utf8");

  assert.strictEqual(
    plannerHtml.includes("destination climate forecast"),
    false,
    "planner.html must not use misleading phrase 'climate forecast'"
  );
  assert.ok(
    plannerHtml.includes("destination climatological normals"),
    "planner.html must use accurate phrase 'destination climatological normals'"
  );
});

console.log("\n================================================================");
console.log(`  ANTI-09 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
