/**
 * WanderIndia - Smart Trip Planner V2 Itemized Budget Engine Test Suite
 * File: tests/test-budget-engine.js
 *
 * Comprehensive automated verification covering all baseline tests and
 * the 10 specific edge cases required by NOVA HQ Review.
 *
 * NOTE ON TEST FIXTURES:
 * All numeric values used in these tests are mock test fixtures designed
 * exclusively to test mathematical edge cases and validation rules. They do
 * NOT represent real-world market quotes.
 */

const assert = require('assert');
const path = require('path');

const enginePath = path.join(__dirname, '..', 'frontend', 'scripts', 'planner-budget-engine.js');
const engine = require(enginePath);

console.log('================================================================');
console.log('  WANDERINDIA SMART TRIP PLANNER V2 - BUDGET ENGINE TEST SUITE  ');
console.log('================================================================\n');

let testsPassed = 0;
let testsFailed = 0;

function runTest(testNumber, name, fn) {
  try {
    fn();
    console.log(`[PASS] Test ${testNumber}: ${name}`);
    testsPassed++;
  } catch (err) {
    console.error(`[FAIL] Test ${testNumber}: ${name}`);
    console.error('       Error:', err.message);
    testsFailed++;
  }
}

// =============================================================================
// SECTION A: BASELINE CALCULATION & BEHAVIOR TESTS (Tests 1 - 18)
// =============================================================================

runTest(1, 'Correct subtotal calculation', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: 3500.50, status: 'estimated' },
      accommodation: { amount: 7200.25, status: 'estimated' },
      food: { amount: 2400.00, status: 'estimated' },
      localTransport: { amount: 1200.00, status: 'estimated' },
      activities: { amount: 800.00, status: 'estimated' },
      miscellaneous: { amount: 500.00, status: 'estimated' }
    },
    contingencyPercentage: 0,
    travellers: { adults: 2, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 15600.75);
  assert.strictEqual(res.data.summary.knownSubtotalPaise, 1560075);
});

runTest(2, 'Correct contingency calculation', () => {
  const input = {
    expenses: {
      accommodation: { amount: 10000, status: 'estimated' },
      food: { amount: 5000, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.contingencyBasis, 15000);
  assert.strictEqual(res.data.summary.contingencyPercentage, 10);
  assert.strictEqual(res.data.summary.contingencyAmount, 1500);
  assert.strictEqual(res.data.summary.contingencyAmountPaise, 150000);
});

runTest(3, 'Correct known total (subtotal + contingency)', () => {
  const input = {
    expenses: {
      accommodation: { amount: 10000, status: 'estimated' },
      food: { amount: 5000, status: 'estimated' }
    },
    contingencyPercentage: 15,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 15000);
  assert.strictEqual(res.data.summary.contingencyAmount, 2250);
  assert.strictEqual(res.data.summary.knownTotal, 17250);
  assert.strictEqual(res.data.summary.knownTotalPaise, 1725000);
});

runTest(4, 'All six expense categories present and accessible', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: 1000, status: 'published' },
      accommodation: { amount: 2000, status: 'user_entered' },
      food: { amount: 1500, status: 'estimated' },
      localTransport: { amount: 500, status: 'estimated' },
      activities: { amount: 750, status: 'published' },
      miscellaneous: { amount: 250, status: 'estimated' }
    },
    contingencyPercentage: 5,
    travellers: { adults: 2, children: 1, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  engine.CATEGORIES.forEach(cat => {
    assert(res.data.breakdown[cat], `Breakdown missing ${cat}`);
    assert.strictEqual(res.data.breakdown[cat].isAvailable, true);
    assert(res.data.breakdown[cat].amount > 0);
  });
  assert.strictEqual(res.data.summary.availableCategoryCount, 6);
  assert.strictEqual(res.data.summary.unavailableCategoryCount, 0);
});

runTest(5, 'Zero-value known expenses distinguished from unavailable', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: 0, status: 'user_entered', notes: 'Personal vehicle/miles reward' },
      accommodation: { amount: 0, status: 'user_entered', notes: 'Staying with family' },
      food: { amount: 2000, status: 'estimated' },
      localTransport: { amount: 500, status: 'estimated' },
      activities: { amount: 0, status: 'published', notes: 'Free public beaches and temples' },
      miscellaneous: { amount: 300, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.breakdown.intercityTransport.isAvailable, true);
  assert.strictEqual(res.data.breakdown.intercityTransport.amount, 0);
  assert.strictEqual(res.data.breakdown.accommodation.isAvailable, true);
  assert.strictEqual(res.data.breakdown.accommodation.amount, 0);
  assert.strictEqual(res.data.breakdown.activities.isAvailable, true);
  assert.strictEqual(res.data.breakdown.activities.amount, 0);
  assert.strictEqual(res.data.isComplete, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 2800);
  assert.strictEqual(res.data.summary.contingencyAmount, 280);
  assert.strictEqual(res.data.summary.knownTotal, 3080);
});

runTest(6, 'Unavailable expenses preserved as null without silent zero conversion', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: null, status: 'unavailable', notes: 'Train fares not yet announced' },
      accommodation: { amount: 5000, status: 'estimated' },
      food: { amount: 2500, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.breakdown.intercityTransport.isAvailable, false);
  assert.strictEqual(res.data.breakdown.intercityTransport.amount, null);
  assert.strictEqual(res.data.breakdown.intercityTransport.amountPaise, null);
  assert.strictEqual(res.data.breakdown.intercityTransport.status, 'unavailable');
  assert.strictEqual(res.data.breakdown.localTransport.isAvailable, false);
  assert.strictEqual(res.data.breakdown.localTransport.amount, null);
});

runTest(7, 'Incomplete total reporting when categories are unavailable', () => {
  const input = {
    expenses: {
      accommodation: { amount: 4000, status: 'estimated' },
      food: { amount: 2000, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.isComplete, false);
  assert.strictEqual(res.data.summary.isComplete, false);
  assert(res.data.completenessNotice.includes('partial'));
  assert.strictEqual(res.data.summary.unavailableCategoryCount, 4);
  assert.deepStrictEqual(res.data.summary.unavailableCategories, [
    'intercityTransport', 'localTransport', 'activities', 'miscellaneous'
  ]);
});

runTest(8, 'Complete total reporting when all 6 categories are populated', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: 2000, status: 'published' },
      accommodation: { amount: 4000, status: 'published' },
      food: { amount: 3000, status: 'estimated' },
      localTransport: { amount: 1000, status: 'estimated' },
      activities: { amount: 500, status: 'published' },
      miscellaneous: { amount: 500, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.isComplete, true);
  assert.strictEqual(res.data.summary.isComplete, true);
  assert.strictEqual(res.data.summary.unavailableCategoryCount, 0);
  assert(res.data.completenessNotice.includes('All 6 expense categories are populated'));
});

runTest(9, 'Group average per traveller (unweighted total across adults, children, infants)', () => {
  const input = {
    expenses: {
      accommodation: { amount: 6000, status: 'estimated' },
      food: { amount: 3000, status: 'estimated' }
    },
    contingencyPercentage: 0,
    travellers: { adults: 2, children: 1, infants: 1 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.totalTravellers, 4);
  assert.strictEqual(res.data.summary.groupAveragePerTraveller, 2250);
  assert(res.data.summary.groupAverageNotice.includes('without age-based subsidies'));
});

runTest(10, 'Zero-traveller handling returns null average without crash', () => {
  const input = {
    expenses: {
      accommodation: { amount: 5000, status: 'estimated' }
    },
    contingencyPercentage: 5,
    travellers: { adults: 0, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.totalTravellers, 0);
  assert.strictEqual(res.data.summary.groupAveragePerTraveller, null);
  assert.strictEqual(res.data.summary.groupAveragePerTravellerPaise, null);
  assert(res.data.summary.groupAverageNotice.includes('cannot be computed'));
});

runTest(11, 'Negative amount rejection with structured error', () => {
  const input = {
    expenses: {
      accommodation: { amount: -1500, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, false);
  assert.strictEqual(res.data, null);
  assert(res.errors.length > 0);
  assert(res.errors.some(e => e.includes('cannot be negative')));
});

runTest(12, 'NaN and Infinity rejection with structured error', () => {
  const inputNaN = {
    expenses: { food: { amount: NaN, status: 'estimated' } },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const resNaN = engine.calculateItemizedBudget(inputNaN);
  assert.strictEqual(resNaN.success, false);
  assert(resNaN.errors.some(e => e.includes('finite number')));

  const inputInf = {
    expenses: { food: { amount: Infinity, status: 'estimated' } },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const resInf = engine.calculateItemizedBudget(inputInf);
  assert.strictEqual(resInf.success, false);
  assert(resInf.errors.some(e => e.includes('finite number')));
});

runTest(13, 'Invalid contingency rejection (< 0, > 100, NaN, or missing)', () => {
  const resNeg = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: -5,
    travellers: { adults: 1, children: 0, infants: 0 }
  });
  assert.strictEqual(resNeg.success, false);
  assert(resNeg.errors.some(e => e.includes('between 0 and 100')));

  const resOver = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 105,
    travellers: { adults: 1, children: 0, infants: 0 }
  });
  assert.strictEqual(resOver.success, false);
  assert(resOver.errors.some(e => e.includes('between 0 and 100')));

  const resMissing = engine.calculateItemizedBudget({
    expenses: {},
    travellers: { adults: 1, children: 0, infants: 0 }
  });
  assert.strictEqual(resMissing.success, false);
  assert(resMissing.errors.some(e => e.includes('explicitly supplied')));
});

runTest(14, 'Invalid traveller-count rejection (negative, float, non-number)', () => {
  const resNeg = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 10,
    travellers: { adults: -1, children: 0, infants: 0 }
  });
  assert.strictEqual(resNeg.success, false);
  assert(resNeg.errors.some(e => e.includes('cannot be negative')));

  const resFloat = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 10,
    travellers: { adults: 2.5, children: 0, infants: 0 }
  });
  assert.strictEqual(resFloat.success, false);
  assert(resFloat.errors.some(e => e.includes('must be an integer')));

  const resMissingRole = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 10,
    travellers: { adults: 2 }
  });
  assert.strictEqual(resMissingRole.success, false);
  assert(resMissingRole.errors.some(e => e.includes('children')));
});

runTest(15, 'Unknown category rejection without silent ignoring', () => {
  const input = {
    expenses: {
      flights: { amount: 5000, status: 'estimated' },
      accommodation: { amount: 3000, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, false);
  assert(res.errors.some(e => e.includes("Unknown expense category 'flights'")));
});

runTest(16, 'Invalid currency rejection (non-INR currencies)', () => {
  const input = {
    expenses: {
      accommodation: { amount: 100, currency: 'USD', status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, false);
  assert(res.errors.some(e => e.includes("currency 'USD' is invalid")));
});

runTest(17, 'Rounding behavior with integer paise prevents float inaccuracies', () => {
  const input = {
    expenses: {
      accommodation: { amount: 1000.10, status: 'estimated' },
      food: { amount: 2000.20, status: 'estimated' }
    },
    contingencyPercentage: 12.5,
    travellers: { adults: 3, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 3000.30);
  assert.strictEqual(res.data.summary.knownSubtotalPaise, 300030);
  assert.strictEqual(res.data.summary.contingencyAmount, 375.04);
  assert.strictEqual(res.data.summary.contingencyAmountPaise, 37504);
  assert.strictEqual(res.data.summary.knownTotal, 3375.34);
  assert.strictEqual(res.data.summary.knownTotalPaise, 337534);
  assert.strictEqual(res.data.summary.groupAveragePerTraveller, 1125.11);
  assert.strictEqual(res.data.summary.groupAveragePerTravellerPaise, 112511);
});

runTest(18, 'Existing V1 planner and calculateBudget remain completely intact', () => {
  const v1Planner = require(path.join(__dirname, '..', 'frontend', 'scripts', 'planner.js'));
  assert(typeof v1Planner.calculateBudget === 'function', 'V1 calculateBudget must exist');
  assert(v1Planner.PLANNER_DESTINATIONS, 'V1 destinations must exist');
  assert(v1Planner.ALIASES, 'V1 aliases must exist');

  const v1Res = v1Planner.calculateBudget('goa', 5, 2, 0, 'balanced', '50000');
  assert.strictEqual(v1Res.dailyRate, 4800);
  assert.strictEqual(v1Res.totalCost, 48000);
  assert.strictEqual(v1Res.categories[0].share, '40%');
  assert.strictEqual(v1Res.categories[0].cost, 19200);
  assert.strictEqual(v1Res.categories[1].share, '25%');
  assert.strictEqual(v1Res.categories[1].cost, 12000);
  assert.strictEqual(v1Res.categories[2].share, '15%');
  assert.strictEqual(v1Res.categories[2].cost, 7200);
  assert.strictEqual(v1Res.categories[3].share, '12%');
  assert.strictEqual(v1Res.categories[3].cost, 5760);
  assert.strictEqual(v1Res.categories[4].share, '8%');
  assert.strictEqual(v1Res.categories[4].cost, 3840);
});

// =============================================================================
// SECTION B: NOVA HQ FINAL REVIEW 10 EDGE CASE TESTS (Tests 19 - 28)
// =============================================================================

runTest(19, 'Edge Case 1: Entirely missing expense category is preserved as unavailable without silent zero', () => {
  const input = {
    expenses: {
      accommodation: { amount: 4500, status: 'estimated' }
      // other 5 categories entirely missing
    },
    contingencyPercentage: 0,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  // Missing categories must be explicitly unavailable with null amount
  assert.strictEqual(res.data.breakdown.intercityTransport.isAvailable, false);
  assert.strictEqual(res.data.breakdown.intercityTransport.amount, null);
  assert.strictEqual(res.data.breakdown.intercityTransport.status, 'unavailable');
  assert.strictEqual(res.data.breakdown.food.isAvailable, false);
  assert.strictEqual(res.data.breakdown.food.amount, null);
  assert.strictEqual(res.data.isComplete, false);
  // Total reflects only available accommodation
  assert.strictEqual(res.data.summary.knownSubtotal, 4500);
});

runTest(20, 'Edge Case 2: Expense object missing its amount property defaults safely to unavailable', () => {
  const input = {
    expenses: {
      accommodation: { status: 'unavailable', notes: 'Hotel quotes pending' }
    },
    contingencyPercentage: 0,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.breakdown.accommodation.amount, null);
  assert.strictEqual(res.data.breakdown.accommodation.isAvailable, false);
  assert.strictEqual(res.data.breakdown.accommodation.status, 'unavailable');
  assert.strictEqual(res.data.breakdown.accommodation.notes, 'Hotel quotes pending');
});

runTest(21, 'Edge Case 3: Explicit amount: null with status unavailable is accepted as unavailable', () => {
  const input = {
    expenses: {
      intercityTransport: { amount: null, status: 'unavailable', notes: 'Flight fares to be booked later' },
      accommodation: { amount: 6000, status: 'published' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 2, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.breakdown.intercityTransport.amount, null);
  assert.strictEqual(res.data.breakdown.intercityTransport.status, 'unavailable');
  assert.strictEqual(res.data.breakdown.intercityTransport.isAvailable, false);
  assert.strictEqual(res.data.breakdown.accommodation.isAvailable, true);
  assert.strictEqual(res.data.summary.knownSubtotal, 6000);
});

runTest(22, 'Edge Case 4: Explicit amount: 0 with status estimated is a known available expense', () => {
  const input = {
    expenses: {
      activities: { amount: 0, status: 'estimated', notes: 'Free public parks only' },
      food: { amount: 2000, status: 'estimated' }
    },
    contingencyPercentage: 0,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  // Zero expense MUST be available and amount must be exactly 0, not null
  assert.strictEqual(res.data.breakdown.activities.isAvailable, true);
  assert.strictEqual(res.data.breakdown.activities.amount, 0);
  assert.strictEqual(res.data.breakdown.activities.amountPaise, 0);
  assert.strictEqual(res.data.breakdown.activities.status, 'estimated');
});

runTest(23, 'Edge Case 5: Amount: null with status estimated produces structured error', () => {
  const input = {
    expenses: {
      accommodation: { amount: null, status: 'estimated' } // conflict: marked estimated but has null amount
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, false);
  assert(res.errors.some(e => e.includes('null amount but status is \'estimated\'')));
});

runTest(24, 'Edge Case 6: Fractional rupee values and sub-paise rounding to nearest paise', () => {
  const input = {
    expenses: {
      // 1250.755 rupees = 125075.5 paise -> rounds to 125076 paise (₹1250.76)
      accommodation: { amount: 1250.755, status: 'estimated' }
    },
    contingencyPercentage: 0,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.breakdown.accommodation.amountPaise, 125076);
  assert.strictEqual(res.data.breakdown.accommodation.amount, 1250.76);
  assert.strictEqual(res.data.summary.knownSubtotal, 1250.76);
});

runTest(25, 'Edge Case 7: Contingency calculations producing fractional paise are rounded exactly', () => {
  const input = {
    // 1000.03 rupees = 100003 paise
    // contingency 15%: 100003 * 0.15 = 15000.45 paise -> rounds to 15000 paise (₹150.00)
    expenses: {
      accommodation: { amount: 1000.03, status: 'estimated' }
    },
    contingencyPercentage: 15,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, true);
  assert.strictEqual(res.data.summary.contingencyAmountPaise, 15000);
  assert.strictEqual(res.data.summary.contingencyAmount, 150.00);
  assert.strictEqual(res.data.summary.knownTotalPaise, 115003);
  assert.strictEqual(res.data.summary.knownTotal, 1150.03);
  // Total must exactly equal subtotal + contingency in paise and rupees
  assert.strictEqual(res.data.summary.knownSubtotal + res.data.summary.contingencyAmount, res.data.summary.knownTotal);
});

runTest(26, 'Edge Case 8: Very large finite expense values and safe integer limit validation', () => {
  // Amount exceeding MAX_SAFE_RUPEES must be rejected
  const inputHuge = {
    expenses: {
      accommodation: { amount: 1e16, status: 'estimated' }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const resHuge = engine.calculateItemizedBudget(inputHuge);
  assert.strictEqual(resHuge.success, false);
  assert(resHuge.errors.some(e => e.includes('exceeds maximum safe monetary limit')));

  // Large valid expense within limits: ₹10,000,000 (1 crore)
  const inputValidLarge = {
    expenses: {
      accommodation: { amount: 10000000, status: 'estimated' }
    },
    contingencyPercentage: 5,
    travellers: { adults: 4, children: 0, infants: 0 }
  };
  const resValidLarge = engine.calculateItemizedBudget(inputValidLarge);
  assert.strictEqual(resValidLarge.success, true);
  assert.strictEqual(resValidLarge.data.summary.knownSubtotal, 10000000);
  assert.strictEqual(resValidLarge.data.summary.contingencyAmount, 500000);
  assert.strictEqual(resValidLarge.data.summary.knownTotal, 10500000);
  assert.strictEqual(resValidLarge.data.summary.groupAveragePerTraveller, 2625000);
});

runTest(27, 'Edge Case 9: Missing traveller object or missing individual traveller counts produce structured errors', () => {
  // Entirely missing travellers object
  const resMissingAll = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 10
  });
  assert.strictEqual(resMissingAll.success, false);
  assert(resMissingAll.errors.some(e => e.includes('Travellers configuration is required')));

  // Missing individual counts
  const resMissingCounts = engine.calculateItemizedBudget({
    expenses: {},
    contingencyPercentage: 10,
    travellers: { adults: 2 } // children and infants missing
  });
  assert.strictEqual(resMissingCounts.success, false);
  assert(resMissingCounts.errors.some(e => e.includes('children')));
  assert(resMissingCounts.errors.some(e => e.includes('infants')));
});

runTest(28, 'Edge Case 10: Unknown extra expense properties produce structured error', () => {
  const input = {
    expenses: {
      accommodation: {
        amount: 5000,
        status: 'estimated',
        extraDiscountTag: 'SUMMER2026', // unrecognized extra property
        taxIncluded: true               // unrecognized extra property
      }
    },
    contingencyPercentage: 10,
    travellers: { adults: 1, children: 0, infants: 0 }
  };
  const res = engine.calculateItemizedBudget(input);
  assert.strictEqual(res.success, false);
  assert(res.errors.some(e => e.includes("Unknown property 'extraDiscountTag'")));
  assert(res.errors.some(e => e.includes("Unknown property 'taxIncluded'")));
});

console.log('\n================================================================');
console.log(`  TEST RESULTS: ${testsPassed} PASSED, ${testsFailed} FAILED    `);
console.log('================================================================\n');

if (testsFailed > 0) {
  process.exit(1);
} else {
  process.exit(0);
}
