/**
 * WanderIndia - Smart Trip Planner V2 Traveller & Accommodation Engine Test Suite
 * File: tests/test-traveller-engine.js
 *
 * Verifies all business rules, edge cases, currency compatibility boundaries,
 * and legacy adaptation specified in TASK 006.5D.
 */

const assert = require("assert");
const travellerEngine = require("../frontend/scripts/planner-traveller-engine.js");
const budgetEngine = require("../frontend/scripts/planner-budget-engine.js");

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
console.log("  WANDERINDIA SMART TRIP PLANNER V2 - TRAVELLER ENGINE TESTS    ");
console.log("================================================================\n");

// -----------------------------------------------------------------------------
// 1. Room suggestions for even and odd adult counts
// -----------------------------------------------------------------------------
runTest("Room suggestions for even adult counts (2, 4, 6 adults)", () => {
  const r2 = travellerEngine.calculateSuggestedRooms(2, 0, 0);
  assert.strictEqual(r2.success, true);
  assert.strictEqual(r2.suggestedRooms, 1, "2 adults -> 1 room");
  assert.strictEqual(r2.basis, "standard_adult_capacity");

  const r4 = travellerEngine.calculateSuggestedRooms(4, 0, 0);
  assert.strictEqual(r4.success, true);
  assert.strictEqual(r4.suggestedRooms, 2, "4 adults -> 2 rooms");

  const r6 = travellerEngine.calculateSuggestedRooms({ adults: 6, children: 0, infants: 0 });
  assert.strictEqual(r6.success, true);
  assert.strictEqual(r6.suggestedRooms, 3, "6 adults -> 3 rooms");
});

runTest("Room suggestions for odd adult counts (1, 3, 5 adults)", () => {
  const r1 = travellerEngine.calculateSuggestedRooms(1, 0, 0);
  assert.strictEqual(r1.success, true);
  assert.strictEqual(r1.suggestedRooms, 1, "1 adult -> 1 room");

  const r3 = travellerEngine.calculateSuggestedRooms(3, 0, 0);
  assert.strictEqual(r3.success, true);
  assert.strictEqual(r3.suggestedRooms, 2, "3 adults -> 2 rooms (ceil(3/2))");

  const r5 = travellerEngine.calculateSuggestedRooms(5, 0, 0);
  assert.strictEqual(r5.success, true);
  assert.strictEqual(r5.suggestedRooms, 3, "5 adults -> 3 rooms (ceil(5/2))");
});

// -----------------------------------------------------------------------------
// 2. Children-only and infants-only groups
// -----------------------------------------------------------------------------
runTest("Children-only groups suggest rooms based on minors count", () => {
  const r2c = travellerEngine.calculateSuggestedRooms(0, 2, 0);
  assert.strictEqual(r2c.success, true);
  assert.strictEqual(r2c.suggestedRooms, 1, "0 adults + 2 children -> 1 room");
  assert.strictEqual(r2c.basis, "unaccompanied_minors");

  const r3c = travellerEngine.calculateSuggestedRooms(0, 3, 0);
  assert.strictEqual(r3c.success, true);
  assert.strictEqual(r3c.suggestedRooms, 2, "0 adults + 3 children -> 2 rooms");
});

runTest("Infants-only groups suggest rooms based on minors count", () => {
  const r1i = travellerEngine.calculateSuggestedRooms(0, 0, 1);
  assert.strictEqual(r1i.success, true);
  assert.strictEqual(r1i.suggestedRooms, 1, "0 adults + 1 infant -> 1 room");
  assert.strictEqual(r1i.basis, "unaccompanied_minors");

  const r2i = travellerEngine.calculateSuggestedRooms(0, 0, 2);
  assert.strictEqual(r2i.success, true);
  assert.strictEqual(r2i.suggestedRooms, 1, "0 adults + 2 infants -> 1 room");
});

runTest("Combined children and infants without adults", () => {
  const rCombined = travellerEngine.calculateSuggestedRooms(0, 3, 1);
  assert.strictEqual(rCombined.success, true);
  assert.strictEqual(rCombined.suggestedRooms, 2, "0 adults + 4 minors -> 2 rooms");
  assert.strictEqual(rCombined.basis, "unaccompanied_minors");
});

// -----------------------------------------------------------------------------
// 3. Chaperone warning
// -----------------------------------------------------------------------------
runTest("Chaperone advisory warning is attached when adults = 0 and minors > 0", () => {
  const res = travellerEngine.calculateSuggestedRooms(0, 2, 0);
  assert.strictEqual(res.warnings.length > 0, true, "Must have warning");
  const warnText = res.warnings[0].toLowerCase();
  assert.strictEqual(warnText.includes("advisory"), true);
  assert.strictEqual(warnText.includes("chaperone") || warnText.includes("guardian") || warnText.includes("check-in"), true);

  // When adults are present, chaperone warning must NOT be present
  const resAdults = travellerEngine.calculateSuggestedRooms(2, 2, 0);
  const hasChaperoneWarn = resAdults.warnings.some(w => w.toLowerCase().includes("chaperone"));
  assert.strictEqual(hasChaperoneWarn, false, "Accompanied group must not have chaperone warning");
});

// -----------------------------------------------------------------------------
// 4. Manual room selection below the default estimate
// -----------------------------------------------------------------------------
runTest("Manual room selection below the default estimate is valid with advisory", () => {
  // 4 adults -> suggested is 2 rooms. User manually selects 1 room.
  const res = travellerEngine.validateRoomSelection(4, 1);
  assert.strictEqual(res.isValid, true, "Must remain valid (never blocked)");
  assert.strictEqual(res.isBelowSuggested, true);
  assert.strictEqual(res.suggestedRooms, 2);
  assert.strictEqual(res.selectedRooms, 1);
  assert.strictEqual(res.warnings.length > 0, true);
  assert.strictEqual(res.warnings[0].includes("less than suggested"), true);
});

runTest("Manual room selection equal to or above default estimate", () => {
  // 2 adults, user selects 1 room -> equal to suggested
  const resEqual = travellerEngine.validateRoomSelection(2, 1);
  assert.strictEqual(resEqual.isValid, true);
  assert.strictEqual(resEqual.isBelowSuggested, false);
  assert.strictEqual(resEqual.warnings.length, 0);

  // 2 adults, user selects 2 rooms -> above suggested
  const resAbove = travellerEngine.validateRoomSelection(2, 2);
  assert.strictEqual(resAbove.isValid, true);
  assert.strictEqual(resAbove.isBelowSuggested, false);
  assert.strictEqual(resAbove.warnings.length, 0);
});

// -----------------------------------------------------------------------------
// 5. Zero accommodation nights with missing or unavailable rate
// -----------------------------------------------------------------------------
runTest("Zero accommodation nights with missing or unavailable rate produces known zero", () => {
  // 0 nights with null rate
  const resNull = travellerEngine.calculateAccommodationExpense(1, 0, null);
  assert.strictEqual(resNull.success, true);
  assert.strictEqual(resNull.isAvailable, true);
  assert.strictEqual(resNull.expense.amount, 0, "Must produce amount 0 in rupees");
  assert.strictEqual(resNull.expense.status, "estimated");

  // 0 nights with explicit unavailable status
  const resUnavail = travellerEngine.calculateAccommodationExpense(1, 0, { amount: null, status: "unavailable" });
  assert.strictEqual(resUnavail.success, true);
  assert.strictEqual(resUnavail.isAvailable, true);
  assert.strictEqual(resUnavail.expense.amount, 0, "Must produce known zero for 0 nights");
  assert.notStrictEqual(resUnavail.expense.status, "unavailable", "Known zero cannot have unavailable status");
});

// -----------------------------------------------------------------------------
// 6. Positive nights with missing or unavailable rate
// -----------------------------------------------------------------------------
runTest("Positive nights with missing or unavailable rate marks expense unavailable", () => {
  // 2 nights with null rateObj
  const resNull = travellerEngine.calculateAccommodationExpense(1, 2, null);
  assert.strictEqual(resNull.success, true);
  assert.strictEqual(resNull.isAvailable, false);
  assert.strictEqual(resNull.expense.amount, null, "Must NOT silently become 0");
  assert.strictEqual(resNull.expense.status, "unavailable");

  // 3 nights with explicit unavailable rate
  const resUnavail = travellerEngine.calculateAccommodationExpense(2, 3, { amount: null, status: "unavailable" });
  assert.strictEqual(resUnavail.success, true);
  assert.strictEqual(resUnavail.isAvailable, false);
  assert.strictEqual(resUnavail.expense.amount, null);
  assert.strictEqual(resUnavail.expense.status, "unavailable");
});

// -----------------------------------------------------------------------------
// 7. Explicit zero accommodation rate
// -----------------------------------------------------------------------------
runTest("Explicit zero accommodation rate produces valid known zero with valid status", () => {
  const rateZero = { amount: 0, status: "user_entered", source: "Complimentary stay" };
  const res = travellerEngine.calculateAccommodationExpense(1, 3, rateZero);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, true);
  assert.strictEqual(res.expense.amount, 0, "Explicit zero rate yields ₹0");
  assert.strictEqual(res.expense.status, "user_entered");
  assert.strictEqual(res.expense.source, "Complimentary stay");
});

// -----------------------------------------------------------------------------
// 8. Food calculations for all three traveller groups
// -----------------------------------------------------------------------------
runTest("Food calculations for all three traveller groups (adults + children + infants)", () => {
  const travellers = { adults: 2, children: 1, infants: 1 };
  const rates = {
    adultDailyRate: 1000,
    childDailyRate: 500,
    infantDailyRate: 200,
    status: "estimated"
  };
  const tripDays = 3;

  // Daily: (2 * 1000) + (1 * 500) + (1 * 200) = 2700
  // 3 days: 3 * 2700 = 8100
  const res = travellerEngine.calculateFoodExpense(travellers, rates, tripDays);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, true);
  assert.strictEqual(res.expense.amount, 8100, "Food expense must equal ₹8,100 in rupees");
  assert.strictEqual(res.expense.currency, "INR");
  assert.strictEqual(res.expense.status, "estimated");
  assert.strictEqual(res.metadata.totalPaise, 810000, "Paise must be 810,000");
});

// -----------------------------------------------------------------------------
// 9. Missing active-group food rates
// -----------------------------------------------------------------------------
runTest("Missing active-group food rate makes entire food expense unavailable", () => {
  // Children is an active group (count = 1), but childDailyRate is null
  const travellers = { adults: 2, children: 1, infants: 0 };
  const rates = {
    adultDailyRate: 1000,
    childDailyRate: null,
    infantDailyRate: 200
  };
  const res = travellerEngine.calculateFoodExpense(travellers, rates, 4);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, false);
  assert.strictEqual(res.expense.amount, null, "Must NOT silently calculate partial or zero");
  assert.strictEqual(res.expense.status, "unavailable");
  assert.strictEqual(res.metadata.missingActiveRoles.includes("children"), true);
});

// -----------------------------------------------------------------------------
// 10. Missing inactive-group food rates
// -----------------------------------------------------------------------------
runTest("Missing inactive-group food rates do NOT invalidate food calculations", () => {
  // Only adults are active (adults = 2, children = 0, infants = 0)
  // childDailyRate and infantDailyRate are null
  const travellers = { adults: 2, children: 0, infants: 0 };
  const rates = {
    adultDailyRate: 1200,
    childDailyRate: null,
    infantDailyRate: null
  };
  const tripDays = 2;

  // Expected: 2 * 1200 * 2 = 4800
  const res = travellerEngine.calculateFoodExpense(travellers, rates, tripDays);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, true);
  assert.strictEqual(res.expense.amount, 4800);
  assert.strictEqual(res.expense.status, "estimated");
});

// -----------------------------------------------------------------------------
// 11. Explicit zero food rate
// -----------------------------------------------------------------------------
runTest("Explicit zero food rate is computed accurately with zero paise added", () => {
  // Infant rate explicitly ₹0 (e.g. breastfed / complimentary)
  const travellers = { adults: 2, children: 0, infants: 1 };
  const rates = {
    adultDailyRate: 1000,
    childDailyRate: 500,
    infantDailyRate: 0,
    status: "estimated"
  };
  const tripDays = 3;

  // Expected: (2 * 1000 + 1 * 0) * 3 = 6000
  const res = travellerEngine.calculateFoodExpense(travellers, rates, tripDays);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, true);
  assert.strictEqual(res.expense.amount, 6000);
});

runTest("All food rates explicitly zero yields valid known zero", () => {
  const travellers = { adults: 2, children: 1, infants: 0 };
  const rates = {
    adultDailyRate: 0,
    childDailyRate: 0,
    infantDailyRate: 0,
    status: "user_entered"
  };
  const res = travellerEngine.calculateFoodExpense(travellers, rates, 3);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.isAvailable, true);
  assert.strictEqual(res.expense.amount, 0);
  assert.strictEqual(res.expense.status, "user_entered");
});

// -----------------------------------------------------------------------------
// 12. Invalid and unsafe inputs
// -----------------------------------------------------------------------------
runTest("Invalid traveller inputs are rejected with structured errors", () => {
  // Negative adults
  const rNeg = travellerEngine.calculateSuggestedRooms(-1, 0, 0);
  assert.strictEqual(rNeg.success, false);
  assert.strictEqual(rNeg.errors.length > 0, true);

  // Float count
  const rFloat = travellerEngine.calculateSuggestedRooms(2.5, 0, 0);
  assert.strictEqual(rFloat.success, false);

  // String count
  const rStr = travellerEngine.calculateSuggestedRooms("two", 0, 0);
  assert.strictEqual(rStr.success, false);
});

runTest("Invalid accommodation inputs are rejected with structured errors", () => {
  // Negative rooms
  const rNegRooms = travellerEngine.calculateAccommodationExpense(-1, 2, 3000);
  assert.strictEqual(rNegRooms.success, false);

  // Float rooms
  const rFloatRooms = travellerEngine.calculateAccommodationExpense(1.5, 2, 3000);
  assert.strictEqual(rFloatRooms.success, false);

  // Negative rate
  const rNegRate = travellerEngine.calculateAccommodationExpense(1, 2, -500);
  assert.strictEqual(rNegRate.success, false);

  // Overflow rate
  const rOverflow = travellerEngine.calculateAccommodationExpense(1, 2, Number.MAX_SAFE_INTEGER);
  assert.strictEqual(rOverflow.success, false);
});

// -----------------------------------------------------------------------------
// 13. Zero-traveller validation
// -----------------------------------------------------------------------------
runTest("Zero-traveller trip fails trip-generation validation", () => {
  const zeroParams = {
    travellers: { adults: 0, children: 0, infants: 0 },
    tripDays: 3,
    accommodationNights: 2
  };
  const res = travellerEngine.validateTripGeneration(zeroParams);
  assert.strictEqual(res.isValid, false);
  assert.strictEqual(res.errors.some(e => e.includes("at least 1")), true);
});

// -----------------------------------------------------------------------------
// 14. Trip days and accommodation nights independently (Nova HQ Approved Specs)
// -----------------------------------------------------------------------------
runTest("Trip duration 1: trip_days = 1, accommodation_nights = 0 is valid (day trip)", () => {
  const res = travellerEngine.validateTripDuration(1, 0);
  assert.strictEqual(res.isValid, true);
  assert.strictEqual(res.isDayTrip, true);
  assert.strictEqual(res.errors.length, 0);
  assert.strictEqual(res.tripDays, 1);
  assert.strictEqual(res.accommodationNights, 0);
});

runTest("Trip duration 2: trip_days = 3, accommodation_nights = 2 is valid", () => {
  const res = travellerEngine.validateTripDuration(3, 2);
  assert.strictEqual(res.isValid, true);
  assert.strictEqual(res.isDayTrip, false);
  assert.strictEqual(res.errors.length, 0);
  assert.strictEqual(res.tripDays, 3);
  assert.strictEqual(res.accommodationNights, 2);
});

runTest("Trip duration 3: trip_days = 2, accommodation_nights = 3 is valid (nights > days allowed)", () => {
  const res = travellerEngine.validateTripDuration(2, 3);
  assert.strictEqual(res.isValid, true, "accommodation_nights exceeding trip_days must not be rejected");
  assert.strictEqual(res.errors.length, 0);
  assert.strictEqual(res.tripDays, 2);
  assert.strictEqual(res.accommodationNights, 3);
});

runTest("Trip duration 4: trip_days = 1, accommodation_nights = 5 is valid (independent inputs)", () => {
  const res = travellerEngine.validateTripDuration(1, 5);
  assert.strictEqual(res.isValid, true, "independent inputs: nights > days must be accepted");
  assert.strictEqual(res.errors.length, 0);
  assert.strictEqual(res.tripDays, 1);
  assert.strictEqual(res.accommodationNights, 5);
});

runTest("Trip duration 5: trip_days = 0 is invalid (must be >= 1)", () => {
  const res = travellerEngine.validateTripDuration(0, 2);
  assert.strictEqual(res.isValid, false);
  assert.strictEqual(res.errors.some(e => e.includes("at least 1")), true);
});

runTest("Trip duration 6: accommodation_nights = -1 is invalid (cannot be negative)", () => {
  const res = travellerEngine.validateTripDuration(3, -1);
  assert.strictEqual(res.isValid, false);
  assert.strictEqual(res.errors.some(e => e.includes("negative")), true);
});

runTest("Trip duration 7: Fractional and unsafe integer values are invalid", () => {
  // Fractional trip_days
  const resFracDays = travellerEngine.validateTripDuration(2.5, 2);
  assert.strictEqual(resFracDays.isValid, false);
  assert.strictEqual(resFracDays.errors.some(e => e.includes("integer")), true);

  // Fractional accommodation_nights
  const resFracNights = travellerEngine.validateTripDuration(3, 1.5);
  assert.strictEqual(resFracNights.isValid, false);
  assert.strictEqual(resFracNights.errors.some(e => e.includes("integer")), true);

  // Unsafe integer trip_days
  const resUnsafeDays = travellerEngine.validateTripDuration(Number.MAX_SAFE_INTEGER + 100, 2);
  assert.strictEqual(resUnsafeDays.isValid, false);
  assert.strictEqual(resUnsafeDays.errors.some(e => e.includes("safe integer")), true);

  // Unsafe integer accommodation_nights
  const resUnsafeNights = travellerEngine.validateTripDuration(3, Number.MAX_SAFE_INTEGER + 100);
  assert.strictEqual(resUnsafeNights.isValid, false);
  assert.strictEqual(resUnsafeNights.errors.some(e => e.includes("safe integer")), true);
});

// -----------------------------------------------------------------------------
// 15. Legacy V1 adaptation without modifying the original payload
// -----------------------------------------------------------------------------
runTest("Legacy V1 adaptation maps travellers to adults and preserves original immutability", () => {
  const legacyPayload = Object.freeze({
    savedAt: "2026-10-15T10:00:00.000Z",
    departureCity: "Pune",
    destination: "goa",
    duration: 5,
    travellers: 3, // Legacy single headcount
    totalBudget: "45000",
    travelStyle: "balanced",
    interests: Object.freeze(["beach", "food"])
  });

  const adaptedResult = travellerEngine.adaptLegacyV1Trip(legacyPayload);
  assert.strictEqual(adaptedResult.success, true);
  const trip = adaptedResult.adaptedTrip;

  assert.strictEqual(trip.destination, "goa");
  assert.strictEqual(trip.tripDays, 5);
  assert.strictEqual(trip.accommodationNights, 4, "Nights defaults to days - 1");
  assert.strictEqual(trip.adults, 3, "Legacy travellers mapped to adults");
  assert.strictEqual(trip.children, 0, "Children initialized to 0");
  assert.strictEqual(trip.infants, 0, "Infants initialized to 0");
  assert.strictEqual(trip.travellers.total, 3);
  assert.strictEqual(trip._isAdaptedFromV1, true);

  // Verify immutability of legacy payload
  assert.strictEqual(legacyPayload.travellers, 3);
  assert.strictEqual(legacyPayload.children, undefined);
  assert.strictEqual(legacyPayload.infants, undefined);
});

// -----------------------------------------------------------------------------
// 16. Correct rupee adapter values passed to TASK 006.4 (CRITICAL: NO 100x ERROR)
// -----------------------------------------------------------------------------
runTest("Correct rupee values passed to TASK 006.4 budget engine (NO 100x ERROR)", () => {
  // Scenario:
  // Accommodation: 2 rooms × 3 nights × ₹3,500.50/room/night = ₹21,003.00
  // Food: 4 days × (2 adults @ ₹1,000 + 1 child @ ₹500) = 4 × ₹2,500 = ₹10,000.00
  const accResult = travellerEngine.calculateAccommodationExpense(2, 3, 3500.50);
  assert.strictEqual(accResult.success, true);
  assert.strictEqual(accResult.expense.amount, 21003.00, "Accommodation must be ₹21,003.00 (in rupees)");

  const foodResult = travellerEngine.calculateFoodExpense(
    { adults: 2, children: 1, infants: 0 },
    { adultDailyRate: 1000, childDailyRate: 500, infantDailyRate: 0 },
    4
  );
  assert.strictEqual(foodResult.success, true);
  assert.strictEqual(foodResult.expense.amount, 10000.00, "Food must be ₹10,000.00 (in rupees)");

  // Feed directly into TASK 006.4 Itemized Budget Engine
  const budgetInput = {
    expenses: {
      accommodation: accResult.expense,
      food: foodResult.expense,
      intercityTransport: null,
      localTransport: null,
      activities: null,
      miscellaneous: null
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 1, infants: 0 }
  };

  const budgetRes = budgetEngine.calculateItemizedBudget(budgetInput);
  assert.strictEqual(budgetRes.success, true, "Budget calculation should succeed");

  const bd = budgetRes.data.breakdown;
  const sm = budgetRes.data.summary;

  // VERIFICATION OF EXACT VALUES (PROOF OF NO 100x ERROR)
  // 1. Accommodation
  assert.strictEqual(bd.accommodation.amount, 21003.00);
  assert.strictEqual(bd.accommodation.amountPaise, 2100300, "Paise should be exactly 2,100,300");
  assert.notStrictEqual(bd.accommodation.amount, 2100300, "Must NOT be 2,100,300 rupees (100x error check)");

  // 2. Food
  assert.strictEqual(bd.food.amount, 10000.00);
  assert.strictEqual(bd.food.amountPaise, 1000000, "Paise should be exactly 1,000,000");
  assert.notStrictEqual(bd.food.amount, 1000000, "Must NOT be 1,000,000 rupees (100x error check)");

  // 3. Known Subtotal: 21,003 + 10,000 = ₹31,003.00 (3,100,300 paise)
  assert.strictEqual(sm.knownSubtotal, 31003.00);
  assert.strictEqual(sm.knownSubtotalPaise, 3100300);

  // 4. Contingency (10% of 3,100,300 = 310,030 paise = ₹3,100.30)
  assert.strictEqual(sm.contingencyAmount, 3100.30);
  assert.strictEqual(sm.contingencyAmountPaise, 310030);

  // 5. Known Total: 31,003 + 3,100.30 = ₹34,103.30 (3,410,330 paise)
  assert.strictEqual(sm.knownTotal, 34103.30);
  assert.strictEqual(sm.knownTotalPaise, 3410330);

  // 6. Group Average per traveller: 3 travellers (2 adults + 1 child)
  // 3,410,330 / 3 = 1,136,776.666... -> rounded paise 1,136,777 -> ₹11,367.77
  assert.strictEqual(sm.groupAveragePerTraveller, 11367.77);
  assert.strictEqual(sm.groupAveragePerTravellerPaise, 1136777);
});

// -----------------------------------------------------------------------------
// 17. Fractional paise rounding precision
// -----------------------------------------------------------------------------
runTest("Fractional paise calculations round accurately without IEEE-754 float drift", () => {
  // Rate: ₹1234.567 -> toPaise rounds to 123457 paise
  // 3 nights, 1 room -> 370371 paise -> ₹3,703.71
  const resAcc = travellerEngine.calculateAccommodationExpense(1, 3, 1234.567);
  assert.strictEqual(resAcc.success, true);
  assert.strictEqual(resAcc.expense.amount, 3703.71);
  assert.strictEqual(resAcc.metadata.totalPaise, 370371);
});

console.log("\n================================================================");
console.log(`  TEST RESULTS: ${passedTests} PASSED, ${totalTests - passedTests} FAILED    `);
console.log("================================================================\n");

if (passedTests !== totalTests) {
  process.exit(1);
}
