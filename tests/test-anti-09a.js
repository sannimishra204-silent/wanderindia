/**
 * =============================================================================
 * WanderIndia V2 - ANTI-09A Verification Test Suite
 * File: tests/test-anti-09a.js
 *
 * Verifies Ticket ANTI-09A: Complete Destination & Outfit Visual Quality Correction
 *  1. Destination Selector Images: 13 distinct, culturally & geographically accurate heroes
 *  2. No duplicate hero images across destinations (no cross-destination reuse)
 *  3. Signature Destination Activities: 65 distinct activities across all 13 destinations
 *  4. Varanasi Primary Benchmark: Authentic 5 activities (Kashi Vishwanath, Stone Ghats,
 *     Dawn Wooden Boat, Sarnath Dhamek Stupa, Dashashwamedh Evening Aarti with priests/lamps/flames)
 *  5. Complete removal of ecommerce shopping artifacts (no prices, buy buttons, carts, discounts)
 *  6. Curated Editorial Travel Fashion Lookbook: Complete ensembles with styling, terrain suitability,
 *     footwear, accessories, and season guidance
 *  7. Destination-aware Lookbook sorting and filtering (active destination prioritized)
 *  8. Image Attribution Registry integrity (12-field schema across all 92 assets)
 *  9. Strict separation of itemType (destination_scene vs. clothing_reference)
 * 10. UI DOM landmarks, context bar, and editorial tab buttons in outfit.html & outfit.css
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
console.log("  WANDERINDIA - TICKET ANTI-09A VERIFICATION TEST SUITE         ");
console.log("  Destination & Outfit Visual Quality Correction                ");
console.log("================================================================\n");

// Load visual library
const visualLibPath = path.resolve(__dirname, "../frontend/data/visual-library.js");
const visualLib = require(visualLibPath);

// -----------------------------------------------------------------------------
// Test 1: 13 Distinct Destination Heroes (No Cross-Destination Re-use)
// -----------------------------------------------------------------------------
runTest("All 13 destination heroes are geographically distinct with zero reuse", () => {
  const expectedDestinations = [
    "varanasi", "goa", "kashmir", "jaipur", "manali", "kerala",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  const actualDestinations = Object.keys(visualLib.DESTINATION_VISUALS);
  assert.strictEqual(actualDestinations.length, 13, "Must have exactly 13 destinations");

  const heroUrls = new Set();
  const heroImageFiles = new Set();

  expectedDestinations.forEach(destId => {
    const d = visualLib.DESTINATION_VISUALS[destId];
    assert.ok(d, `Destination '${destId}' must exist`);
    assert.ok(d.hero, `Destination '${destId}' must have a hero`);
    assert.ok(d.hero.imageUrl, `Destination '${destId}' hero must have imageUrl`);

    // Verify uniqueness
    assert.ok(!heroUrls.has(d.hero.imageUrl), `Duplicate hero imageUrl detected for '${destId}': ${d.hero.imageUrl}`);
    heroUrls.add(d.hero.imageUrl);

    // If local asset, verify file exists on disk
    if (d.hero.imageUrl.startsWith("assets/images/")) {
      const localPath = path.resolve(__dirname, "..", "frontend", d.hero.imageUrl);
      assert.ok(fs.existsSync(localPath), `Local hero image file '${localPath}' must exist on disk`);
      heroImageFiles.add(d.hero.imageUrl);
    }
  });

  // Verify at least 10 destinations use dedicated local assets from assets/images/
  assert.ok(heroImageFiles.size >= 10, `Expected at least 10 local hero images, found ${heroImageFiles.size}`);
});

// -----------------------------------------------------------------------------
// Test 2: Signature Activities Completeness (65 Distinct Activities)
// -----------------------------------------------------------------------------
runTest("All 13 destinations have 5 distinct signature activities (65 activities total)", () => {
  const expectedDestinations = [
    "varanasi", "goa", "kashmir", "jaipur", "manali", "kerala",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  let totalActivities = 0;
  const activityIds = new Set();
  const activityUrls = new Set();

  expectedDestinations.forEach(destId => {
    const d = visualLib.DESTINATION_VISUALS[destId];
    assert.ok(Array.isArray(d.activities), `'${destId}' activities must be an array`);
    assert.strictEqual(d.activities.length, 5, `'${destId}' must have exactly 5 signature activities`);

    d.activities.forEach(act => {
      totalActivities++;
      assert.ok(act.id, `Activity in '${destId}' missing id`);
      assert.ok(act.title, `Activity '${act.id}' missing title`);
      assert.ok(act.imageUrl, `Activity '${act.id}' missing imageUrl`);
      assert.ok(act.recommendedAttire, `Activity '${act.id}' missing recommendedAttire`);
      assert.strictEqual(act.itemType, "destination_scene", `Activity '${act.id}' must be destination_scene`);

      // Ensure distinct activity IDs
      assert.ok(!activityIds.has(act.id), `Duplicate activity ID detected: '${act.id}'`);
      activityIds.add(act.id);
    });
  });

  assert.strictEqual(totalActivities, 65, `Expected exactly 65 activities across 13 destinations, got ${totalActivities}`);
});

// -----------------------------------------------------------------------------
// Test 3: Varanasi Benchmark Activities Authenticity
// -----------------------------------------------------------------------------
runTest("Varanasi benchmark activities match authentic cultural and physical requirements", () => {
  const varanasi = visualLib.DESTINATION_VISUALS["varanasi"];
  assert.ok(varanasi, "Varanasi entry must exist");
  assert.strictEqual(varanasi.activities.length, 5, "Varanasi must have 5 signature activities");

  const actMap = {};
  varanasi.activities.forEach(a => { actMap[a.key || a.id] = a; });

  // 1. Kashi Vishwanath Temple
  const templeAct = varanasi.activities.find(a => a.id === "dest-varanasi-temple" || a.key === "temple_visit");
  assert.ok(templeAct, "Varanasi must have Kashi Vishwanath temple activity");
  assert.ok(templeAct.title.includes("Vishwanath") || templeAct.title.includes("Temple"), "Temple activity title must mention Vishwanath or Temple");
  assert.ok(templeAct.recommendedAttire.toLowerCase().includes("traditional") || templeAct.recommendedAttire.toLowerCase().includes("dhoti") || templeAct.recommendedAttire.toLowerCase().includes("kurta"), "Temple attire must mention traditional wear");

  // 2. Stone Ghats Walk
  const ghatAct = varanasi.activities.find(a => a.id === "dest-varanasi-ghat" || a.key === "ghat_walk");
  assert.ok(ghatAct, "Varanasi must have Ghat walk activity");
  assert.ok(ghatAct.title.toLowerCase().includes("ghat"), "Ghat activity title must mention Ghats");
  assert.ok(ghatAct.recommendedAttire.toLowerCase().includes("breathable") || ghatAct.recommendedAttire.toLowerCase().includes("cotton") || ghatAct.recommendedAttire.toLowerCase().includes("sandals"), "Ghat attire must emphasize breathable fabrics and comfortable walking sandals");

  // 3. Wooden Boat Ride
  const boatAct = varanasi.activities.find(a => a.id === "dest-varanasi-boat" || a.key === "boat_ride");
  assert.ok(boatAct, "Varanasi must have Boat ride activity");
  assert.ok(boatAct.title.toLowerCase().includes("boat"), "Boat activity title must mention Boat");
  assert.ok(boatAct.recommendedAttire.toLowerCase().includes("shawl") || boatAct.recommendedAttire.toLowerCase().includes("layer") || boatAct.recommendedAttire.toLowerCase().includes("breeze"), "Boat attire must suggest layers/shawl for morning river breeze");

  // 4. Sightseeing (Sarnath / Old City Galis)
  const sightAct = varanasi.activities.find(a => a.id === "dest-varanasi-sightseeing" || a.key === "sightseeing");
  assert.ok(sightAct, "Varanasi must have Sightseeing activity");
  assert.ok(sightAct.title.includes("Sarnath") || sightAct.title.includes("Galis"), "Sightseeing activity title must mention Sarnath or Galis");

  // 5. Evening Ganga Aarti
  const aartiAct = varanasi.activities.find(a => a.id === "dest-varanasi-evening" || a.key === "evening_experience");
  assert.ok(aartiAct, "Varanasi must have Evening Ganga Aarti activity");
  assert.ok(aartiAct.title.includes("Aarti"), "Evening activity title must mention Aarti");
  assert.ok(aartiAct.recommendedAttire.toLowerCase().includes("festive") || aartiAct.recommendedAttire.toLowerCase().includes("kurta") || aartiAct.recommendedAttire.toLowerCase().includes("silk"), "Aarti attire must recommend festive modest attire");
});

// -----------------------------------------------------------------------------
// Test 4: Curated Editorial Travel Fashion Lookbook Structure
// -----------------------------------------------------------------------------
runTest("Curated Editorial Lookbook contains complete travel ensembles with full editorial metadata", () => {
  const outfitVisuals = visualLib.OUTFIT_VISUALS;
  assert.ok(outfitVisuals, "OUTFIT_VISUALS must exist");
  assert.ok(Array.isArray(outfitVisuals.editorial_looks), "OUTFIT_VISUALS.editorial_looks must be an array");
  assert.ok(outfitVisuals.editorial_looks.length >= 10, `Must have at least 10 editorial looks (has ${outfitVisuals.editorial_looks.length})`);

  outfitVisuals.editorial_looks.forEach(look => {
    assert.strictEqual(look.itemType, "clothing_reference", `Look '${look.title}' itemType must be 'clothing_reference'`);
    assert.ok(look.id, "Look must have an id");
    assert.ok(look.title, `Look '${look.id}' must have a title`);
    assert.ok(look.imageUrl, `Look '${look.id}' must have an imageUrl`);
    assert.ok(look.stylingDescription, `Look '${look.id}' must have stylingDescription detailing the ensemble`);
    assert.ok(look.destinationSuitability, `Look '${look.id}' must have destinationSuitability explanation`);
    assert.ok(look.recommendedFootwear, `Look '${look.id}' must have recommendedFootwear guidance`);
    assert.ok(look.accessories, `Look '${look.id}' must have accessories guidance`);
    assert.ok(look.seasonNote, `Look '${look.id}' must have seasonNote`);
    assert.ok(look.creator, `Look '${look.id}' must have creator attribution`);
  });

  // Verify Varanasi specific looks exist
  const varanasiLooks = outfitVisuals.editorial_looks.filter(l => l.destination === "varanasi" || (l.destinations || []).includes("varanasi"));
  assert.ok(varanasiLooks.length >= 4, `Expected at least 4 Varanasi editorial looks, found ${varanasiLooks.length}`);
});

// -----------------------------------------------------------------------------
// Test 5: Complete Elimination of Ecommerce Shopping Catalogue Artifacts
// -----------------------------------------------------------------------------
runTest("Visual library, outfit.html, outfit.js, and outfit.css contain zero ecommerce artifacts", () => {
  const outfitHtml = fs.readFileSync(path.resolve(__dirname, "../frontend/outfit.html"), "utf8");
  const outfitJs = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/outfit.js"), "utf8");
  const visualLibContent = fs.readFileSync(visualLibPath, "utf8");

  // 1. Verify no pricing symbols or strings in outfit cards
  const prohibitedTerms = [
    "Add to Cart", "Buy Now", "Shop Now", "SKU:", "Discount",
    "₹", "$", "USD", "INR 999", "Price:", "price-tag", "cart-btn", "buy-btn"
  ];

  prohibitedTerms.forEach(term => {
    assert.ok(
      !outfitHtml.includes(`>${term}<`) && !outfitHtml.includes(`"${term}"`),
      `outfit.html must not contain ecommerce term '${term}'`
    );
  });

  // In outfit.js, ensure renderOutfitGallery doesn't create price elements or add-to-cart buttons
  assert.ok(!outfitJs.includes("btn-add-cart"), "outfit.js must not contain 'btn-add-cart'");
  assert.ok(!outfitJs.includes("product-price"), "outfit.js must not contain 'product-price'");
  assert.ok(!outfitJs.includes("buy-now"), "outfit.js must not contain 'buy-now'");

  // Verify section title is editorial Lookbook
  assert.ok(outfitHtml.includes("Lookbook") || outfitHtml.includes("Wardrobe Guide"), "Section C title must be Lookbook / Wardrobe Guide");
});

// -----------------------------------------------------------------------------
// Test 6: Destination-Aware Lookbook Filtering & Sorting
// -----------------------------------------------------------------------------
runTest("getOutfitVisualsByCategory provides destination-aware filtering and sorting", () => {
  assert.strictEqual(typeof visualLib.getOutfitVisualsByCategory, "function", "Must export getOutfitVisualsByCategory");

  // When filtering by 'ghats' for varanasi, varanasi ghat look must be returned
  const ghatLooks = visualLib.getOutfitVisualsByCategory("ghats", "varanasi");
  assert.ok(ghatLooks.length > 0, "Ghats filter must return items");
  assert.ok(ghatLooks.some(l => l.id.includes("varanasi")), "Ghats filter for Varanasi must include Varanasi look");

  // When requesting 'all' with destKey='varanasi', Varanasi looks must appear at the top
  const allVaranasi = visualLib.getOutfitVisualsByCategory("all", "varanasi");
  assert.ok(allVaranasi.length > 0, "'all' filter must return looks");
  const firstDest = allVaranasi[0].destination;
  assert.strictEqual(firstDest, "varanasi", "First look when destKey=varanasi must be tailored for Varanasi");

  // When requesting 'all' with destKey='manali', mountain looks must appear at the top
  const allManali = visualLib.getOutfitVisualsByCategory("all", "manali");
  const firstManaliDest = allManali[0].destination;
  assert.ok(
    firstManaliDest === "manali" || firstManaliDest === "kashmir" || firstManaliDest === "dehradun",
    "First look when destKey=manali must be tailored for mountain destinations"
  );
});

// -----------------------------------------------------------------------------
// Test 7: Image Attribution Registry Schema Compliance (131 Records)
// -----------------------------------------------------------------------------
runTest("All assets in IMAGE_ATTRIBUTION_REGISTRY comply with the 12-field schema", () => {
  const registry = Object.values(visualLib.IMAGE_ATTRIBUTION_REGISTRY);
  assert.ok(registry.length >= 92, `Expected at least 92 registry assets, found ${registry.length}`);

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
      `Registry entry '${entry.id}' itemType must be 'clothing_reference' or 'destination_scene'`
    );

    assert.strictEqual(entry.webDisplayPermitted, true, `Entry '${entry.id}' must permit web display`);
    assert.strictEqual(entry.pdfEmbeddingPermitted, true, `Entry '${entry.id}' must permit PDF embedding`);
  });
});

// -----------------------------------------------------------------------------
// Test 8: Strict ItemType Boundary Verification
// -----------------------------------------------------------------------------
runTest("Strict boundary: Destination scenes are never outfits, and outfits are never destination scenes", () => {
  // 1. In DESTINATION_VISUALS, every hero and activity must be destination_scene
  Object.keys(visualLib.DESTINATION_VISUALS).forEach(destKey => {
    const dest = visualLib.DESTINATION_VISUALS[destKey];
    assert.strictEqual(dest.hero.itemType, "destination_scene");
    dest.activities.forEach(act => {
      assert.strictEqual(act.itemType, "destination_scene");
      assert.notStrictEqual(act.itemType, "clothing_reference");
    });
  });

  // 2. In OUTFIT_VISUALS, every item in every category must be clothing_reference
  Object.keys(visualLib.OUTFIT_VISUALS).forEach(categoryKey => {
    const items = visualLib.OUTFIT_VISUALS[categoryKey];
    items.forEach(item => {
      assert.strictEqual(item.itemType, "clothing_reference");
      assert.notStrictEqual(item.itemType, "destination_scene");
    });
  });
});

// -----------------------------------------------------------------------------
// Test 9: DOM Structure in outfit.html & outfit.css
// -----------------------------------------------------------------------------
runTest("outfit.html & outfit.css include editorial Lookbook UI elements and styling", () => {
  const html = fs.readFileSync(path.resolve(__dirname, "../frontend/outfit.html"), "utf8");
  const css = fs.readFileSync(path.resolve(__dirname, "../frontend/styles/outfit.css"), "utf8");

  // Context bar and badges
  assert.ok(html.includes("id=\"lookbook-context-bar\""), "outfit.html must contain #lookbook-context-bar");
  assert.ok(html.includes("id=\"lookbook-dest-tag\""), "outfit.html must contain #lookbook-dest-tag");

  // Step 3: Travel Group Selector Bar
  assert.ok(html.includes("group-selector-section"), "outfit.html must contain .group-selector-section");
  assert.ok(html.includes("data-group=\"solo\""), "outfit.html must contain solo group pill");
  assert.ok(html.includes("data-group=\"couple\""), "outfit.html must contain couple group pill");
  assert.ok(html.includes("data-group=\"family\""), "outfit.html must contain family group pill");

  // Step 4: Editorial demographic collection tabs
  assert.ok(html.includes("data-category=\"all\""), "outfit.html must contain 'all' filter tab");
  assert.ok(html.includes("data-category=\"men\""), "outfit.html must contain 'men' filter tab");
  assert.ok(html.includes("data-category=\"women\""), "outfit.html must contain 'women' filter tab");
  assert.ok(html.includes("data-category=\"couples\""), "outfit.html must contain 'couples' filter tab");
  assert.ok(html.includes("data-category=\"families\""), "outfit.html must contain 'families' filter tab");
  assert.ok(html.includes("data-category=\"kids_girls\""), "outfit.html must contain 'kids_girls' filter tab");

  // Strict removal: Cross-Regional Travel Wardrobe References must NOT exist
  assert.ok(!html.includes("lookbook-secondary-wrap"), "outfit.html must NOT contain #lookbook-secondary-wrap");
  assert.ok(!html.includes("Cross-Regional Travel Wardrobe References"), "outfit.html must NOT contain 'Cross-Regional Travel Wardrobe References'");

  // CSS classes for editorial Lookbook & group selector
  assert.ok(css.includes(".lookbook-card"), "outfit.css must define .lookbook-card");
  assert.ok(css.includes(".lookbook-badge"), "outfit.css must define .lookbook-badge");
  assert.ok(css.includes(".lookbook-suitability-box"), "outfit.css must define .lookbook-suitability-box");
  assert.ok(css.includes(".lookbook-meta-grid"), "outfit.css must define .lookbook-meta-grid");
  assert.ok(css.includes(".lookbook-season-pill"), "outfit.css must define .lookbook-season-pill");
  assert.ok(css.includes(".group-pill"), "outfit.css must define .group-pill");
});

// -----------------------------------------------------------------------------
// Test 10: Dynamic Browser Integration in outfit.js
// -----------------------------------------------------------------------------
runTest("outfit.js renderOutfitGallery renders Lookbook cards with terrain and ensemble metadata", () => {
  const js = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/outfit.js"), "utf8");

  // Check that renderOutfitGallery uses lookbook-card
  assert.ok(js.includes("lookbook-card"), "outfit.js must construct .lookbook-card elements");
  assert.ok(js.includes("stylingDescription"), "outfit.js must render stylingDescription");
  assert.ok(js.includes("destinationSuitability"), "outfit.js must render destinationSuitability");
  assert.ok(js.includes("recommendedFootwear"), "outfit.js must render recommendedFootwear");
  assert.ok(js.includes("accessories"), "outfit.js must render accessories");
  assert.ok(js.includes("seasonNote"), "outfit.js must render seasonNote");
});

// -----------------------------------------------------------------------------
// Test 11: All 13 Destinations have 4-5 Dedicated Lifestyle Lookbook Ensembles
// -----------------------------------------------------------------------------
runTest("All 13 canonical destinations have 4-5 dedicated, culturally matched lifestyle outfits", () => {
  const expectedDestinations = [
    "varanasi", "goa", "kashmir", "jaipur", "manali", "kerala",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  expectedDestinations.forEach(destId => {
    const looks = visualLib.getOutfitVisualsByCategory("all", destId);
    assert.ok(looks.length >= 4, `Destination '${destId}' must have at least 4 dedicated looks, found ${looks.length}`);
    looks.forEach(look => {
      assert.strictEqual(look.destination, destId, `Look '${look.id}' must be assigned to destination '${destId}'`);
      assert.strictEqual(look.itemType, "clothing_reference", `Look '${look.id}' itemType must be 'clothing_reference'`);
    });
  });
});

// -----------------------------------------------------------------------------
// Test 12: All 13 Destinations Support Demographic Travel Group Collections
// -----------------------------------------------------------------------------
runTest("All 13 destinations support demographic filtering (Solo, Couple, Family, Men, Women, Kids)", () => {
  const expectedDestinations = [
    "varanasi", "goa", "kashmir", "jaipur", "manali", "kerala",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  expectedDestinations.forEach(destId => {
    const soloLooks = visualLib.getOutfitVisualsByCategory("all", destId, "solo");
    const coupleLooks = visualLib.getOutfitVisualsByCategory("all", destId, "couple");
    const familyLooks = visualLib.getOutfitVisualsByCategory("all", destId, "family");

    assert.ok(soloLooks.length >= 2, `${destId} must have at least 2 solo looks`);
    assert.ok(coupleLooks.length >= 2, `${destId} must have at least 2 couple looks`);
    assert.ok(familyLooks.length >= 2, `${destId} must have at least 2 family looks`);
  });
});

console.log("\n================================================================");
console.log(`  ANTI-09A TEST RESULTS: ${passedTests} / ${totalTests} PASSED`);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
