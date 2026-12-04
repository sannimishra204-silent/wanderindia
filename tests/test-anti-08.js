/**
 * =============================================================================
 * WanderIndia - Ticket ANTI-08 Automated Test Suite
 * File: tests/test-anti-08.js
 *
 * Verifies Smart Destination Outfit Recommendation & Lookbook Engine:
 *  1. Destination selection across all 13 supported destinations
 *  2. Month-based climate retrieval & IMD normal data accuracy (months 1-12)
 *  3. Weather advisory generation (freezing, heat, monsoon, humidity)
 *  4. Cultural attire & official temple dress code rules
 *  5. Couple styling palettes, swatches & texture coordination
 *  6. Family, kids, and infant practicality guidance
 *  7. Day-wise activity-aware outfit scheduler (spiritual, trek, beach, heritage)
 *  8. Copyright verification & Image Register attribution integrity
 *  9. Categorized packing checklist generation
 * 10. Print-ready PDF guide HTML generation
 * 11. DOM integration in planner.html & planner.js
 * =============================================================================
 */

const fs = require("fs");
const path = require("path");
const assert = require("assert");

const outfitEngine = require("../frontend/scripts/planner-outfit-engine.js");
const outfitsData = require("../frontend/data/outfits-data.js");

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
console.log("  WANDERINDIA - TICKET ANTI-08 VERIFICATION TEST SUITE          ");
console.log("================================================================\n");

// -----------------------------------------------------------------------------
// Test 1: All 13 Destinations are supported and valid
// -----------------------------------------------------------------------------
runTest("All 13 supported destinations resolve valid outfit recommendations", () => {
  const expectedDests = [
    "goa", "manali", "kashmir", "jaipur", "kerala", "varanasi",
    "darjeeling", "gangtok", "mumbai", "bhopal", "chandigarh", "delhi", "dehradun"
  ];

  expectedDests.forEach(dest => {
    const res = outfitEngine.generateOutfitRecommendations({ destination: dest, month: 1 });
    assert(res, `Result for ${dest} must be defined`);
    assert.strictEqual(res.destination.id, dest, `Destination ID must match ${dest}`);
    assert(res.climate.tempRangeStr, `Climate temp range must exist for ${dest}`);
    assert(res.seasonalOutfit.tagline, `Seasonal outfit tagline must exist for ${dest}`);
    assert(res.attireRules.raw.length > 0, `Cultural attire rules must exist for ${dest}`);
    assert(res.coupleStyling.palette, `Couple palette must exist for ${dest}`);
    assert(res.familyStyling.adults, `Family adults styling must exist for ${dest}`);
    assert(res.packingChecklist.clothing.length > 0, `Clothing packing list must exist for ${dest}`);
  });
});

// -----------------------------------------------------------------------------
// Test 2: Month-based Climate Normals (Months 1 to 12)
// -----------------------------------------------------------------------------
runTest("All 12 months return valid climate profiles with correct seasons", () => {
  for (let m = 1; m <= 12; m++) {
    const prof = outfitEngine.getClimateProfile("goa", m);
    assert.strictEqual(prof.monthNumber, m, `Month number must be ${m}`);
    assert(typeof prof.tempMin === "number", `tempMin must be numeric for month ${m}`);
    assert(typeof prof.tempMax === "number", `tempMax must be numeric for month ${m}`);
    assert(typeof prof.rainfallMm === "number", `rainfallMm must be numeric for month ${m}`);
    assert(typeof prof.humidityPct === "number", `humidityPct must be numeric for month ${m}`);
    assert(prof.seasonLabel, `seasonLabel must exist for month ${m}`);
  }
});

// -----------------------------------------------------------------------------
// Test 3: Weather Advisories Generation (Sub-zero, Extreme Heat, Heavy Rain)
// -----------------------------------------------------------------------------
runTest("Extreme weather triggers accurate meteorological advisories", () => {
  // Kashmir in Jan (Sub-zero snow)
  const kashmirJan = outfitEngine.getClimateProfile("kashmir", 1);
  assert(kashmirJan.isSevere, "Kashmir in January must be flagged severe");
  assert(kashmirJan.advisories.some(a => a.includes("Sub-Zero / Snow Advisory")), "Must contain Sub-Zero advisory");

  // Jaipur in May (Extreme Desert Heat)
  const jaipurMay = outfitEngine.getClimateProfile("jaipur", 5);
  assert(jaipurMay.isSevere, "Jaipur in May must be flagged severe heat");
  assert(jaipurMay.advisories.some(a => a.includes("Extreme Heat Advisory")), "Must contain Extreme Heat advisory");

  // Goa in July (Heavy Monsoon Rain)
  const goaJuly = outfitEngine.getClimateProfile("goa", 7);
  assert(goaJuly.isSevere, "Goa in July must be flagged severe monsoon");
  assert(goaJuly.advisories.some(a => a.includes("Heavy Monsoon Rainfall")), "Must contain Heavy Monsoon advisory");
});

// -----------------------------------------------------------------------------
// Test 4: Cultural Attire Rules & Strict Temple Dress Codes
// -----------------------------------------------------------------------------
runTest("Official cultural attire rules distinguish temple, footwear & modesty codes", () => {
  const keralaRules = outfitEngine.getAttireRules("kerala");
  assert(keralaRules.hasStrictCode, "Kerala must enforce strict temple dress code");
  assert(keralaRules.temple.some(r => r.includes("Mundu") || r.includes("Dhoti")), "Kerala rules must mention Mundu/Dhoti");

  const varanasiRules = outfitEngine.getAttireRules("varanasi");
  assert(varanasiRules.hasStrictCode, "Varanasi must enforce strict sanctum code");
  assert(varanasiRules.footwear.some(r => r.toLowerCase().includes("shoe") || r.toLowerCase().includes("footwear")), "Varanasi rules must include footwear advice");

  const delhiRules = outfitEngine.getAttireRules("delhi");
  assert(delhiRules.temple.some(r => r.includes("head covering") || r.includes("scarf") || r.includes("Gurdwara")), "Delhi rules must include Gurdwara head-covering");
});

// -----------------------------------------------------------------------------
// Test 5: Couple Styling Harmonious Palettes & Swatches
// -----------------------------------------------------------------------------
runTest("Couple recommendations generate authentic palettes with hex color swatches", () => {
  const goaRec = outfitEngine.generateOutfitRecommendations({ destination: "goa", month: 12 });
  assert(goaRec.coupleStyling.palette.includes("Coastal Harmony"), "Goa palette must be Coastal Harmony");
  assert(Array.isArray(goaRec.coupleStyling.swatches), "Swatches must be an array");
  assert.strictEqual(goaRec.coupleStyling.swatches.length, 4, "Must contain 4 swatches");
  goaRec.coupleStyling.swatches.forEach(swatch => {
    assert(/^#[0-9A-Fa-f]{6}$/.test(swatch.hex), `Swatch ${swatch.name} must have valid hex, got: ${swatch.hex}`);
    assert(typeof swatch.textDark === "boolean", "textDark must be boolean");
  });
});

// -----------------------------------------------------------------------------
// Test 6: Family & Children Guidance adapting to Group Composition
// -----------------------------------------------------------------------------
runTest("Family recommendations include kids and infant-specific advice and packing items", () => {
  const familyRec = outfitEngine.generateOutfitRecommendations({
    destination: "manali",
    month: 12,
    adults: 2,
    children: 2,
    infants: 1
  });

  assert(familyRec.familyStyling.kids, "Kids styling must exist");
  assert(familyRec.familyStyling.infants, "Infants styling must exist");

  const packing = familyRec.packingChecklist;
  assert(packing.clothing.some(c => c.includes("Kids")), "Packing must include Kids clothing items");
  assert(packing.clothing.some(c => c.includes("Infant")), "Packing must include Infant onesies/rompers");
  assert(packing.toiletries.some(t => t.includes("Child-safe") || t.includes("diaper")), "Packing must include child/baby toiletries");
});

// -----------------------------------------------------------------------------
// Test 7: Day-Wise Activity-Aware Outfit Scheduler
// -----------------------------------------------------------------------------
runTest("Day-wise planner maps specific itinerary activity types to contextual outfits", () => {
  const mockDays = [
    {
      themeTitle: "Day 1: Arrival & Coastal Walks",
      morning: { title: "Candolim Beach Walk", category: "Beach" },
      afternoon: { title: "Calangute Water Sports", category: "Beach" },
      evening: { title: "Sunset Beach Shack", category: "Scenic" }
    },
    {
      themeTitle: "Day 2: Old Goa Churches & Heritage",
      morning: { title: "Basilica of Bom Jesus", category: "Spiritual" },
      afternoon: { title: "Se Cathedral", category: "Spiritual" },
      evening: { title: "Fontainhas Latin Quarter Walk", category: "Heritage" }
    },
    {
      themeTitle: "Day 3: Spice Plantations & Trek",
      morning: { title: "Dudhsagar Falls Trek", category: "Adventure" },
      afternoon: { title: "Spice Plantation Walk", category: "Nature" },
      evening: { title: "Campfire Dinner", category: "Dining" }
    }
  ];

  const plan = outfitEngine.generateDayWiseOutfitPlan(mockDays, "goa", 12);
  assert.strictEqual(plan.length, 3, "Plan must have 3 days");

  // Day 1: Beach
  assert(plan[0].specialFlags.some(f => f.includes("Coastal") || f.includes("Water")), "Day 1 must be flagged Coastal/Water");
  assert(plan[0].daytimeAttire.footwear.includes("Waterproof") || plan[0].daytimeAttire.footwear.includes("sandals"), "Day 1 footwear must be water-ready");

  // Day 2: Spiritual Church
  assert(plan[1].specialFlags.some(f => f.includes("Temple") || f.includes("Sacred")), "Day 2 must be flagged Temple/Sacred");
  assert(plan[1].daytimeAttire.lower.includes("no shorts") || plan[1].daytimeAttire.upper.includes("shoulders"), "Day 2 must enforce modesty");

  // Day 3: Adventure / Trek
  assert(plan[2].specialFlags.some(f => f.includes("Adventure") || f.includes("Trail")), "Day 3 must be flagged Adventure/Trail");
  assert(plan[2].daytimeAttire.footwear.includes("sneakers") || plan[2].daytimeAttire.footwear.includes("boots"), "Day 3 footwear must be sturdy trail shoes");
});

// -----------------------------------------------------------------------------
// Test 8: Copyright Verification & Image Register Attribution Integrity
// -----------------------------------------------------------------------------
runTest("Image Register contains verified records with full copyright and attribution fields", () => {
  const register = outfitsData.IMAGE_REGISTER;
  assert(Array.isArray(register), "IMAGE_REGISTER must be an array");
  assert(register.length >= 8, `IMAGE_REGISTER must have at least 8 verified entries, found ${register.length}`);

  const requiredFields = [
    "id", "title", "category", "destination", "imageUrl",
    "sourceWebpage", "creator", "licenseName", "licenseUrl",
    "attributionText", "webDisplayPermitted", "pdfEmbeddingPermitted"
  ];

  register.forEach((img, idx) => {
    requiredFields.forEach(f => {
      assert(img[f] !== undefined && img[f] !== null && img[f] !== "", `Image ${idx} (${img.id}) must have non-empty field '${f}'`);
    });
    assert(img.imageUrl.startsWith("https://images.unsplash.com/"), `Image ${img.id} URL must be a valid Unsplash image`);
    assert(img.webDisplayPermitted === true, `Image ${img.id} must permit web display`);
    assert(img.pdfEmbeddingPermitted === true, `Image ${img.id} must permit PDF embedding`);
    assert(img.attributionText.includes(img.creator), `Image ${img.id} attribution must contain creator name`);
  });
});

// -----------------------------------------------------------------------------
// Test 9: Categorized Packing Checklist Generation
// -----------------------------------------------------------------------------
runTest("Packing checklist is categorized into 4 essential sections with dynamic weather additions", () => {
  const checklist = outfitEngine.getPackingChecklist("manali", 1, { adults: 2, children: 1, infants: 0 });
  assert(Array.isArray(checklist.clothing) && checklist.clothing.length > 0, "Clothing category must exist");
  assert(Array.isArray(checklist.footwear) && checklist.footwear.length > 0, "Footwear category must exist");
  assert(Array.isArray(checklist.weatherGear) && checklist.weatherGear.length > 0, "Weather gear category must exist");
  assert(Array.isArray(checklist.toiletries) && checklist.toiletries.length > 0, "Toiletries category must exist");

  // Winter Manali additions
  assert(checklist.clothing.some(c => c.includes("Thermal") || c.includes("down")), "Winter Manali must include thermals/down jacket");
  assert(checklist.weatherGear.some(w => w.includes("gloves") || w.includes("beanie")), "Winter Manali must include gloves/beanie");
});

// -----------------------------------------------------------------------------
// Test 10: Print-Ready Guide HTML Generation
// -----------------------------------------------------------------------------
runTest("Printable guide HTML generates semantic, print-optimized document markup", () => {
  const outfitRec = outfitEngine.generateOutfitRecommendations({ destination: "varanasi", month: 11 });
  const mockDays = [
    {
      themeTitle: "Day 1: Ghats & Ganga Aarti",
      morning: { title: "Dashashwamedh Ghat", category: "Spiritual" },
      afternoon: { title: "Kashi Vishwanath", category: "Spiritual" },
      evening: { title: "Evening Boat Ride", category: "Scenic" }
    }
  ];
  const dayPlan = outfitEngine.generateDayWiseOutfitPlan(mockDays, "varanasi", 11);
  const guideHtml = outfitEngine.generatePrintableGuideHTML(outfitRec, dayPlan, {
    travellersSummary: "2 Adults"
  });

  assert(typeof guideHtml === "string", "Guide HTML must be a string");
  assert(guideHtml.includes("wanderindia-print-guide"), "Must include wanderindia-print-guide root class");
  assert(guideHtml.includes("Varanasi"), "Must include destination name Varanasi");
  assert(guideHtml.includes("IMD 1991–2020 Normals"), "Must credit IMD normals");
  assert(guideHtml.includes("Official Cultural &amp; Temple Attire Guidelines"), "Must include temple attire section");
  assert(guideHtml.includes("Couple Styling"), "Must include couple styling section");
  assert(guideHtml.includes("Day-Wise Activity-Matched Outfit Plan"), "Must include day-wise outfit plan");
  assert(guideHtml.includes("Smart Destination Packing Checklist"), "Must include packing checklist");
  assert(guideHtml.includes("Data &amp; Research Provenance"), "Must include research provenance footer");
});

// -----------------------------------------------------------------------------
// Test 11: DOM Integration in planner.html & planner.js
// -----------------------------------------------------------------------------
runTest("planner.html and planner.js contain all required ANTI-08 DOM hooks and listeners", () => {
  const htmlContent = fs.readFileSync(path.resolve(__dirname, "../frontend/planner.html"), "utf8");
  const jsContent = fs.readFileSync(path.resolve(__dirname, "../frontend/scripts/planner.js"), "utf8");

  // Check planner.html
  assert(htmlContent.includes('id="travel-month"'), "planner.html must contain #travel-month select");
  assert(htmlContent.includes('id="travel-season-badge"'), "planner.html must contain #travel-season-badge");
  assert(htmlContent.includes('id="outfit-section"'), "planner.html must contain #outfit-section");
  assert(htmlContent.includes('id="outfit-climate-card"'), "planner.html must contain #outfit-climate-card");
  assert(htmlContent.includes('id="outfit-advisory-banner"'), "planner.html must contain #outfit-advisory-banner");
  assert(htmlContent.includes('id="lookbook-grid"'), "planner.html must contain #lookbook-grid");
  assert(htmlContent.includes('id="outfit-personas-grid"'), "planner.html must contain #outfit-personas-grid");
  assert(htmlContent.includes('id="day-outfits-container"'), "planner.html must contain #day-outfits-container");
  assert(htmlContent.includes('id="packing-grid"'), "planner.html must contain #packing-grid");
  assert(htmlContent.includes('id="btn-print-outfit-guide"'), "planner.html must contain #btn-print-outfit-guide");
  assert(htmlContent.includes('id="wanderindia-print-container"'), "planner.html must contain #wanderindia-print-container");
  assert(htmlContent.includes('src="data/outfits-data.js"'), "planner.html must load data/outfits-data.js");
  assert(htmlContent.includes('src="scripts/planner-outfit-engine.js"'), "planner.html must load scripts/planner-outfit-engine.js");

  // Check planner.js
  assert(jsContent.includes('document.querySelector("#travel-month")'), "planner.js must query #travel-month");
  assert(jsContent.includes('renderOutfitGuide'), "planner.js must define renderOutfitGuide");
  assert(jsContent.includes('window.WANDERINDIA_OUTFIT_ENGINE.generateOutfitRecommendations'), "planner.js must call generateOutfitRecommendations");
  assert(jsContent.includes('window.WANDERINDIA_OUTFIT_ENGINE.generateDayWiseOutfitPlan'), "planner.js must call generateDayWiseOutfitPlan");
  assert(jsContent.includes('window.print()'), "planner.js must support printing via window.print()");
});

// -----------------------------------------------------------------------------
// Summary
// -----------------------------------------------------------------------------
console.log("\n================================================================");
console.log(`  ANTI-08 TEST RESULTS: ${passedTests} PASSED, ${totalTests - passedTests} FAILED    `);
console.log("================================================================\n");

if (totalTests !== passedTests) {
  process.exit(1);
}
