/**
 * =============================================================================
 * WanderIndia V2 - ANTI-10 Verification Test Suite
 * File: tests/test-anti-10.js
 *
 * Verifies Ticket ANTI-10:
 *  1. Complete 13-destination coverage (Heroes + 65 Activities + 156 Lookbook Looks)
 *  2. 10-15 curated featured Lookbook photos per destination (isFeatured: true)
 *  3. Zero duplicate image URLs across destinations or within a destination
 *  4. Zero AI-generated production assets and zero paid Unsplash+ URLs
 *  5. Complete ANTI-10 15-field schema + provenance + terrainMatchReason
 *  6. All traveller filters (All, Solo, Men, Women, Couple, Family, Girls & Kids)
 *  7. All seasonal filters (Summer, Monsoon, Winter)
 *  8. Combined traveller + season filtering across all 13 destinations
 *  9. Destination-scoped search isolation and empty-state contract
 * 10. UI DOM controls in outfit.html, outfit.css, outfit.js & Print/PDF contract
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
console.log("  WANDERINDIA - TICKET ANTI-10 VERIFICATION TEST SUITE          ");
console.log("  Destination-Wise Outfit Expansion, Filters & Licensing        ");
console.log("================================================================\n");

const visualLibPath = path.resolve(__dirname, "../frontend/data/visual-library.js");
const visualLib = require(visualLibPath);

const ALL_DESTINATIONS = [
  "goa", "manali", "kashmir", "jaipur", "kerala", "varanasi",
  "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
];

// -----------------------------------------------------------------------------
// Test 1: 10-15 Curated Featured Lookbook Photos Per Destination (156 total)
// -----------------------------------------------------------------------------
runTest("All 13 destinations have 10-15 curated featured lookbook photographs", () => {
  ALL_DESTINATIONS.forEach(destId => {
    const looks = visualLib.getOutfitVisualsByCategory("all", destId, null, { featuredOnly: true });
    assert.ok(
      looks.length >= 10 && looks.length <= 15,
      `Destination '${destId}' must have 10-15 featured looks, got ${looks.length}`
    );
    looks.forEach(look => {
      assert.strictEqual(look.destinationId, destId, `Look '${look.id}' destinationId mismatch`);
      assert.strictEqual(look.isFeatured, true, `Look '${look.id}' must have isFeatured: true`);
    });
  });
});

// -----------------------------------------------------------------------------
// Test 2: Zero Duplicate Image URLs Across Activities & Lookbooks
// -----------------------------------------------------------------------------
runTest("Zero duplicate image URLs across all 65 activities and 156 lookbook photos", () => {
  const seenUrls = new Map();

  ALL_DESTINATIONS.forEach(destId => {
    const dest = visualLib.DESTINATION_VISUALS[destId];
    assert.ok(dest, `Missing DESTINATION_VISUALS['${destId}']`);
    assert.strictEqual(dest.activities.length, 5, `${destId} must have 5 activities`);

    dest.activities.forEach(act => {
      assert.ok(!seenUrls.has(act.imageUrl), `Duplicate activity imageUrl '${act.imageUrl}' (${act.id} vs ${seenUrls.get(act.imageUrl)})`);
      seenUrls.set(act.imageUrl, act.id);
    });

    const looks = visualLib.getOutfitVisualsByCategory("all", destId);
    const withinDest = new Set();
    looks.forEach(look => {
      assert.ok(!withinDest.has(look.imageUrl), `Duplicate within '${destId}': ${look.imageUrl}`);
      withinDest.add(look.imageUrl);
      assert.ok(!seenUrls.has(look.imageUrl), `Cross-destination reuse of '${look.imageUrl}' (${look.id} vs ${seenUrls.get(look.imageUrl)})`);
      seenUrls.set(look.imageUrl, look.id);
    });
  });
});

// -----------------------------------------------------------------------------
// Test 3: Zero AI-Generated Varanasi Files & Zero Paid Unsplash+ / Getty URLs
// -----------------------------------------------------------------------------
runTest("Zero AI-generated production assets and zero Unsplash+ / Getty premium URLs", () => {
  const allEntries = Object.values(visualLib.IMAGE_ATTRIBUTION_REGISTRY);
  allEntries.forEach(entry => {
    assert.ok(
      !/look-varanasi-|varanasi-(temple|boat|sarnath|aarti)\.jpg/i.test(entry.imageUrl),
      `Prohibited AI-generated local asset referenced in '${entry.id}': ${entry.imageUrl}`
    );
    assert.ok(
      !entry.imageUrl.includes("plus.unsplash.com") && !entry.imageUrl.includes("premium_photo"),
      `Prohibited Unsplash+ premium URL in '${entry.id}': ${entry.imageUrl}`
    );
    assert.ok(
      !/getty|istock/i.test(entry.creator || "") && !/getty|istock/i.test(entry.photographer || ""),
      `Prohibited stock agency credit in '${entry.id}'`
    );
  });
});

// -----------------------------------------------------------------------------
// Test 4: Full ANTI-10 Schema, Licensing & Terrain-Match Provenance Compliance
// -----------------------------------------------------------------------------
runTest("Every lookbook entry satisfies ANTI-10 schema, provenance, and backgroundMatch rules", () => {
  const looks = visualLib.OUTFIT_VISUALS.editorial_looks;
  assert.strictEqual(looks.length, 156, `Expected 156 lookbook records, got ${looks.length}`);

  const requiredFields = [
    "id", "destinationId", "section", "season", "groupType", "gender",
    "isFeatured", "backgroundMatch", "imageUrl", "wearNote",
    "sourcePlatform", "sourcePageUrl", "photographer", "license", "attributionText"
  ];

  looks.forEach(look => {
    requiredFields.forEach(field => {
      assert.ok(
        look[field] !== undefined && look[field] !== null && look[field] !== "",
        `Look '${look.id}' missing required ANTI-10 field '${field}'`
      );
    });

    assert.strictEqual(look.section, "fashion_lookbook");
    assert.ok(["summer", "monsoon", "winter"].includes(look.season), `Invalid season '${look.season}' in '${look.id}'`);
    assert.ok(["solo", "couple", "family"].includes(look.groupType), `Invalid groupType '${look.groupType}' in '${look.id}'`);
    assert.ok(["men", "women", "both"].includes(look.gender), `Invalid gender '${look.gender}' in '${look.id}'`);
    assert.ok(["exact_destination", "matching_indian_terrain"].includes(look.backgroundMatch), `Invalid backgroundMatch in '${look.id}'`);
    assert.ok(["Unsplash", "Wikimedia Commons", "Pexels", "Openverse", "Flickr"].includes(look.sourcePlatform), `Invalid sourcePlatform '${look.sourcePlatform}' in '${look.id}'`);
    assert.ok(look.sourcePageUrl.startsWith("https://"), `Invalid sourcePageUrl in '${look.id}'`);

    if (look.backgroundMatch === "matching_indian_terrain") {
      assert.ok(
        look.terrainMatchReason && look.terrainMatchReason.length >= 15,
        `Look '${look.id}' with matching_indian_terrain must document terrainMatchReason`
      );
    }
  });
});

// -----------------------------------------------------------------------------
// Test 5: Traveller Filters (Solo, Men, Women, Couple, Family, Girls & Kids)
// -----------------------------------------------------------------------------
runTest("All demographic/traveller filters work independently per destination", () => {
  ALL_DESTINATIONS.forEach(destId => {
    const solo = visualLib.getOutfitVisualsByCategory("solo", destId);
    const men = visualLib.getOutfitVisualsByCategory("men", destId);
    const women = visualLib.getOutfitVisualsByCategory("women", destId);
    const couples = visualLib.getOutfitVisualsByCategory("couples", destId);
    const families = visualLib.getOutfitVisualsByCategory("families", destId);
    const kids = visualLib.getOutfitVisualsByCategory("kids_girls", destId);

    assert.ok(solo.length >= 6, `${destId} solo >= 6 (got ${solo.length})`);
    assert.ok(men.length >= 3, `${destId} men >= 3 (got ${men.length})`);
    assert.ok(women.length >= 3, `${destId} women >= 3 (got ${women.length})`);
    assert.ok(couples.length >= 3, `${destId} couples >= 3 (got ${couples.length})`);
    assert.ok(families.length >= 3, `${destId} families >= 3 (got ${families.length})`);
    assert.ok(kids.length >= 1, `${destId} kids_girls >= 1 (got ${kids.length})`);

    // Strict isolation checks
    solo.forEach(x => assert.strictEqual(x.groupType, "solo"));
    couples.forEach(x => assert.strictEqual(x.groupType, "couple"));
    families.forEach(x => assert.strictEqual(x.groupType, "family"));
    men.forEach(x => assert.strictEqual(x.gender, "men"));
    women.forEach(x => assert.strictEqual(x.gender, "women"));
  });
});

// -----------------------------------------------------------------------------
// Test 6: Seasonal Filters (Summer, Monsoon, Winter) & Combined Filtering
// -----------------------------------------------------------------------------
runTest("Seasonal filters (Summer, Monsoon, Winter) & combined traveller+season filters work", () => {
  ALL_DESTINATIONS.forEach(destId => {
    ["summer", "monsoon", "winter"].forEach(season => {
      const seasonItems = visualLib.getOutfitVisualsByCategory("all", destId, null, { season });
      assert.ok(seasonItems.length >= 4, `${destId} ${season} >= 4 looks (got ${seasonItems.length})`);
      seasonItems.forEach(item => {
        assert.strictEqual(item.season, season);
        assert.strictEqual(item.destinationId, destId);
      });

      const coupleSeason = visualLib.getOutfitVisualsByCategory("couples", destId, null, { season });
      assert.ok(coupleSeason.length >= 1, `${destId} couple + ${season} >= 1`);
      coupleSeason.forEach(item => {
        assert.strictEqual(item.season, season);
        assert.strictEqual(item.groupType, "couple");
      });
    });
  });
});

// -----------------------------------------------------------------------------
// Test 7: Destination-Scoped Search Behavior
// -----------------------------------------------------------------------------
runTest("Search filters strictly within selected destination and returns empty array on no match", () => {
  const goaLinen = visualLib.getOutfitVisualsByCategory("all", "goa", null, { searchQuery: "linen" });
  assert.ok(goaLinen.length >= 1, "Goa search for 'linen' must return matches");
  goaLinen.forEach(item => assert.strictEqual(item.destinationId, "goa"));

  // Searching 'phiran' or 'pheran' in Goa must return 0 (no Kashmir leak!)
  const goaPheran = visualLib.getOutfitVisualsByCategory("all", "goa", null, { searchQuery: "pheran" });
  assert.strictEqual(goaPheran.length, 0, "Searching 'pheran' in Goa must return 0 results");

  // Searching 'pheran' in Kashmir must return Kashmir Pheran look
  const kashmirPheran = visualLib.getOutfitVisualsByCategory("all", "kashmir", null, { searchQuery: "pheran" });
  assert.ok(kashmirPheran.length >= 1, "Searching 'pheran' in Kashmir must return matches");

  // Manali must never include beach/swimwear terms
  const manaliLooks = visualLib.getOutfitVisualsByCategory("all", "manali");
  manaliLooks.forEach(item => {
    assert.ok(!/\bbeachwear\b|\bswimwear\b/i.test(item.title + " " + item.wearNote), `Manali look '${item.id}' must not mention beachwear/swimwear`);
  });
});

// -----------------------------------------------------------------------------
// Test 8: UI Controls in outfit.html, outfit.css, outfit.js & Print Contract
// -----------------------------------------------------------------------------
runTest("outfit.html, outfit.css, and outfit.js include seasonal filters, search, solo tab, and print support", () => {
  const html = fs.readFileSync(path.resolve(__dirname, "../frontend/outfit.html"), "utf8");
  const css = fs.readFileSync(path.resolve(__dirname, "../frontend/styles/outfit.css"), "utf8");
  const js = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/outfit.js"), "utf8");

  assert.ok(html.includes('data-category="solo"'), "outfit.html must have Solo filter tab");
  assert.ok(html.includes('id="outfit-season-tabs"'), "outfit.html must have seasonal filter tabs");
  assert.ok(html.includes('data-season="summer"'), "outfit.html must have summer tab");
  assert.ok(html.includes('data-season="monsoon"'), "outfit.html must have monsoon tab");
  assert.ok(html.includes('data-season="winter"'), "outfit.html must have winter tab");
  assert.ok(html.includes('id="lookbook-search-input"'), "outfit.html must have lookbook search input");
  assert.ok(html.includes('id="btn-print-standalone-guide"'), "outfit.html must preserve Print/PDF button");

  assert.ok(css.includes(".season-tab"), "outfit.css must style .season-tab");
  assert.ok(css.includes(".lookbook-search-input"), "outfit.css must style .lookbook-search-input");
  assert.ok(css.includes(".lookbook-season-badge"), "outfit.css must style .lookbook-season-badge");

  assert.ok(js.includes("activeSeason"), "outfit.js must manage activeSeason state");
  assert.ok(js.includes("searchQuery"), "outfit.js must manage searchQuery state");
  assert.ok(js.includes("resetLookbookFilters"), "outfit.js must implement empty-state filter reset");
  assert.ok(js.includes("window.print()"), "outfit.js must preserve window.print() PDF support");
});

console.log("\n================================================================");
console.log(`  ANTI-10 TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
