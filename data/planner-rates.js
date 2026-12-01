/**
 * WanderIndia - Smart Trip Planner V2 Centralized Pricing Data Store
 * File: data/planner-rates.js
 *
 * Establishes a documented, maintainable baseline for destination pricing.
 * Preserves existing WanderIndia V1 daily rates while providing schema slots
 * for upcoming V2 itemized unit rates (accommodation, meals, transport, activities).
 *
 * Operational Status:
 * - All current rates represent legacy V1 daily planning estimates.
 * - These rates are unverified baseline benchmarks, NOT live quotes or published market rates.
 * - Source metadata is set to null (unverified); no sources or dates are fabricated.
 */

(function () {
  "use strict";

  const PLANNER_RATES_METADATA = {
    schemaVersion: "2.0-foundation",
    currency: "INR",
    currencySymbol: "₹",
    pricingModel: "per_adult_day_ground_estimate",
    defaultTravelStyle: "balanced",
    travelStyles: ["budget", "balanced", "premium"],
    status: "legacy_estimates_unverified",
    notes: "All rates represent pre-existing WanderIndia V1 ground budget benchmarks. Itemized V2 pricing and verified source ingestion will follow in subsequent phases."
  };

  /**
   * Destination Pricing Registry across all 13 canonical destinations.
   *
   * Fields:
   * - destinationId: Canonical slug
   * - destinationName: Human-readable name
   * - currency: "INR"
   * - source: null (unverified legacy estimate; not fabricated)
   * - lastUpdated: null (unverified legacy estimate; not fabricated)
   * - status: "legacy_estimate_unverified"
   * - confidence: "unverified"
   * - notes: Specific assumptions or constraints
   * - legacyDailyRates: Exact V1 daily rates in INR per adult per day
   *   - budget: Backpacker / homestay baseline
   *   - balanced: Standard 3-star / private city cab baseline (default)
   *   - premium: Luxury / 4-5 star heritage resort baseline
   * - itemizedUnitRatesV2: Structured slots for future V2 unit-cost pricing (set to null; no prices invented)
   */
  const DESTINATION_RATES = {
    goa: {
      destinationId: "goa",
      destinationName: "Goa",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Konkan coast travel. Does not include peak New Year / Christmas surges or inter-city transit.",
      legacyDailyRates: {
        budget: 1800,
        balanced: 4800,
        premium: 11000
      },
      itemizedUnitRatesV2: null
    },
    manali: {
      destinationId: "manali",
      destinationName: "Manali",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Beas Valley travel. Winter heating surcharges and Rohtang permits not itemized.",
      legacyDailyRates: {
        budget: 1700,
        balanced: 4400,
        premium: 9500
      },
      itemizedUnitRatesV2: null
    },
    kashmir: {
      destinationId: "kashmir",
      destinationName: "Kashmir",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Srinagar and surrounding valleys. Gondola phase passes and shikara rides not itemized.",
      legacyDailyRates: {
        budget: 2200,
        balanced: 5500,
        premium: 12500
      },
      itemizedUnitRatesV2: null
    },
    jaipur: {
      destinationId: "jaipur",
      destinationName: "Jaipur",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Pink City heritage circuit. Composite ASI monument tickets not itemized.",
      legacyDailyRates: {
        budget: 1500,
        balanced: 4200,
        premium: 9800
      },
      itemizedUnitRatesV2: null
    },
    kerala: {
      destinationId: "kerala",
      destinationName: "Kerala",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for backwaters and coastal circuit. Private houseboat overnight charters not itemized.",
      legacyDailyRates: {
        budget: 1900,
        balanced: 5200,
        premium: 11500
      },
      itemizedUnitRatesV2: null
    },
    varanasi: {
      destinationId: "varanasi",
      destinationName: "Varanasi",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Gangetic pilgrimage and heritage travel. Dawn boat hire and special aarti seating not itemized.",
      legacyDailyRates: {
        budget: 1300,
        balanced: 3600,
        premium: 8500
      },
      itemizedUnitRatesV2: null
    },
    darjeeling: {
      destinationId: "darjeeling",
      destinationName: "Darjeeling",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Eastern Himalayan tea hills. Toy Train steam joyride fares not itemized.",
      legacyDailyRates: {
        budget: 1600,
        balanced: 4200,
        premium: 9200
      },
      itemizedUnitRatesV2: null
    },
    gangtok: {
      destinationId: "gangtok",
      destinationName: "Gangtok",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Sikkim high-altitude capital. Protected area permit vehicle costs for Tsomgo/Nathula not itemized.",
      legacyDailyRates: {
        budget: 1750,
        balanced: 4500,
        premium: 9800
      },
      itemizedUnitRatesV2: null
    },
    mumbai: {
      destinationId: "mumbai",
      destinationName: "Mumbai",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Maharashtra metropolis. South Mumbai hotel premium and suburban transit not itemized.",
      legacyDailyRates: {
        budget: 2200,
        balanced: 5800,
        premium: 14000
      },
      itemizedUnitRatesV2: null
    },
    bhopal: {
      destinationId: "bhopal",
      destinationName: "Bhopal",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Central India lakes and heritage. Excursions to Sanchi / Bhimbetka not itemized.",
      legacyDailyRates: {
        budget: 1600,
        balanced: 4200,
        premium: 9500
      },
      itemizedUnitRatesV2: null
    },
    chandigarh: {
      destinationId: "chandigarh",
      destinationName: "Chandigarh",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for planned union territory. Intra-sector taxi and Sukhna lake boating not itemized.",
      legacyDailyRates: {
        budget: 1900,
        balanced: 4600,
        premium: 11500
      },
      itemizedUnitRatesV2: null
    },
    delhi: {
      destinationId: "delhi",
      destinationName: "Delhi",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for National Capital Territory. Metro cards and ASI monument entry passes not itemized.",
      legacyDailyRates: {
        budget: 2000,
        balanced: 5200,
        premium: 13000
      },
      itemizedUnitRatesV2: null
    },
    dehradun: {
      destinationId: "dehradun",
      destinationName: "Dehradun",
      currency: "INR",
      source: null,
      lastUpdated: null,
      status: "legacy_estimate_unverified",
      confidence: "unverified",
      notes: "Legacy V1 planning baseline for Doon Valley. Mussoorie day-excursion cab fares not itemized.",
      legacyDailyRates: {
        budget: 1700,
        balanced: 4400,
        premium: 10500
      },
      itemizedUnitRatesV2: null
    }
  };

  /**
   * Helper: Retrieve daily rates object for a destination
   * @param {string} destId - Canonical destination ID
   * @returns {Object|null} { budget, balanced, premium }
   */
  function getDailyRates(destId) {
    if (!destId) return null;
    const dest = DESTINATION_RATES[destId.toLowerCase().trim()];
    return dest ? Object.assign({}, dest.legacyDailyRates) : null;
  }

  /**
   * Helper: Retrieve specific daily rate for a destination and travel style
   * @param {string} destId - Canonical destination ID
   * @param {string} style - "budget" | "balanced" | "premium"
   * @returns {number|null} Daily rate in INR
   */
  function getRate(destId, style) {
    const rates = getDailyRates(destId);
    if (!rates) return null;
    const key = (style || "balanced").toLowerCase().trim();
    return rates[key] || rates.balanced || null;
  }

  const WANDERINDIA_PLANNER_RATES = {
    metadata: PLANNER_RATES_METADATA,
    destinations: DESTINATION_RATES,
    getDailyRates: getDailyRates,
    getRate: getRate
  };

  // Browser global export (classic script architecture)
  if (typeof window !== "undefined") {
    window.WANDERINDIA_PLANNER_RATES = WANDERINDIA_PLANNER_RATES;
  }

  // Node.js CommonJS export for testing
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WANDERINDIA_PLANNER_RATES;
  }
})();
