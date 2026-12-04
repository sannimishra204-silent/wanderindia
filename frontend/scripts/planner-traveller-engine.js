/**
 * WanderIndia - Smart Trip Planner V2 Traveller & Accommodation Calculation Engine
 * File: planner-traveller-engine.js
 *
 * Implements the approved TASK 006.5C revised blueprint.
 * A pure-function module for traveller counts, room suggestions, accommodation costs,
 * food dining expenses, trip duration validation, and legacy V1 trip adaptation.
 *
 * Architectural Principles:
 * 1. Pure calculation functions with zero DOM or storage side effects.
 * 2. Integer-paise precision internal arithmetic to prevent IEEE-754 drift.
 * 3. Crucial Currency Boundary: Emits final expense amounts in RUPEES (floats with 2 decimals)
 *    for 100% compatibility with TASK 006.4 planner-budget-engine.js.
 *    NEVER emits integer-paise as the expense amount.
 * 4. Strict validation: no silent repair, structured error and advisory reporting.
 * 5. Transparent distinction between known zero expenses and unavailable expenses.
 * 6. Decoupled durations: Trip Days and Accommodation Nights are independently handled.
 * 7. Classic script browser global (window.WANDERINDIA_TRAVELLER_ENGINE) & CommonJS export.
 */

(function () {
  "use strict";

  /**
   * Approved status values matching TASK 006.4.
   */
  const VALID_STATUSES = Object.freeze([
    "estimated",
    "user_entered",
    "published",
    "unavailable"
  ]);
  const STATUS_SET = Object.freeze(new Set(VALID_STATUSES));

  /**
   * Approved currency codes.
   */
  const VALID_CURRENCIES = Object.freeze(["INR"]);
  const CURRENCY_SET = Object.freeze(new Set(VALID_CURRENCIES));

  /**
   * Maximum safe rupee value to ensure integer paise arithmetic stays within Number.MAX_SAFE_INTEGER.
   */
  const MAX_SAFE_RUPEES = Math.floor(Number.MAX_SAFE_INTEGER / 100);

  /**
   * V1 LocalStorage Key preserved for backwards compatibility.
   */
  const V1_STORAGE_KEY = "wanderindia_saved_trip";

  // ===========================================================================
  // 1. Math & Currency Conversion Helpers (Integer Paise)
  // ===========================================================================

  /**
   * Currency conversion helper: Rupee amount to integer paise.
   * @param {number} rupees
   * @returns {number} Integer paise
   */
  function toPaise(rupees) {
    if (typeof rupees !== "number" || !Number.isFinite(rupees)) {
      throw new TypeError("toPaise expects a finite number");
    }
    const paise = Math.round((rupees + Number.EPSILON) * 100);
    if (!Number.isSafeInteger(paise)) {
      throw new RangeError("Amount in paise exceeds safe integer range");
    }
    return paise;
  }

  /**
   * Currency conversion helper: Integer paise to Rupee float with 2 decimal precision.
   * @param {number} paise - Integer paise
   * @returns {number} Rupee amount
   */
  function toRupees(paise) {
    if (typeof paise !== "number" || !Number.isFinite(paise)) {
      throw new TypeError("toRupees expects a finite number");
    }
    return Math.round(paise) / 100;
  }

  // ===========================================================================
  // 2. Traveller Validation Helper
  // ===========================================================================

  /**
   * Validates adult, child, and infant counts.
   * Accepts either (adults, children, infants) or an object { adults, children, infants }.
   *
   * @param {number|Object} adultsOrObj
   * @param {number} [children]
   * @param {number} [infants]
   * @returns {{ isValid: boolean, errors: string[], counts: { adults: number, children: number, infants: number }, total: number }}
   */
  function validateTravellerCounts(adultsOrObj, children, infants) {
    const errors = [];
    let a = adultsOrObj;
    let c = children;
    let inf = infants;

    if (typeof adultsOrObj === "object" && adultsOrObj !== null && !Array.isArray(adultsOrObj)) {
      a = adultsOrObj.adults;
      c = adultsOrObj.children;
      inf = adultsOrObj.infants;

      // Check for unknown keys
      const knownRoles = new Set(["adults", "children", "infants"]);
      Object.keys(adultsOrObj).forEach(k => {
        if (!knownRoles.has(k)) {
          errors.push(`Unknown traveller role '${k}'. Supported roles: adults, children, infants.`);
        }
      });
    }

    const roles = [
      { name: "adults", val: a },
      { name: "children", val: c },
      { name: "infants", val: inf }
    ];

    const counts = { adults: 0, children: 0, infants: 0 };

    roles.forEach(r => {
      if (r.val === undefined || r.val === null) {
        errors.push(`Traveller count for '${r.name}' is required (use 0 if none).`);
        return;
      }
      if (typeof r.val !== "number" || !Number.isFinite(r.val)) {
        errors.push(`Traveller count for '${r.name}' must be a finite number. Received: ${r.val}.`);
        return;
      }
      if (!Number.isInteger(r.val)) {
        errors.push(`Traveller count for '${r.name}' must be an integer. Received: ${r.val}.`);
        return;
      }
      if (r.val < 0) {
        errors.push(`Traveller count for '${r.name}' cannot be negative. Received: ${r.val}.`);
        return;
      }
      if (!Number.isSafeInteger(r.val) || r.val > 1000) {
        errors.push(`Traveller count for '${r.name}' exceeds safe maximum limit (1000). Received: ${r.val}.`);
        return;
      }
      counts[r.name] = r.val;
    });

    const total = counts.adults + counts.children + counts.infants;

    return {
      isValid: errors.length === 0,
      errors: errors,
      counts: counts,
      total: total
    };
  }

  // ===========================================================================
  // 3. Room Suggestion Engine
  // ===========================================================================

  /**
   * Deterministically calculates suggested room quantity based on group composition.
   *
   * Business Rules:
   * - Baseline: 2 adults per room (ceil(adults / 2)).
   * - Accompanying children and infants share rooms with adults in the initial suggestion.
   * - Unaccompanied minors (0 adults, minors > 0): ceil((children + infants) / 2) with chaperone advisory.
   * - Zero travellers: suggestedRooms = 0.
   * - Chaperone warnings are advisory, not legal conclusions.
   *
   * @param {number|Object} adultsOrObj
   * @param {number} [children]
   * @param {number} [infants]
   * @returns {{ success: boolean, errors: string[], suggestedRooms: number|null, basis: string|null, notes: string, warnings: string[] }}
   */
  function calculateSuggestedRooms(adultsOrObj, children, infants) {
    const val = validateTravellerCounts(adultsOrObj, children, infants);
    if (!val.isValid) {
      return {
        success: false,
        errors: val.errors,
        suggestedRooms: null,
        basis: null,
        notes: "Invalid traveller counts.",
        warnings: []
      };
    }

    const counts = val.counts;
    const total = val.total;

    if (total === 0) {
      return {
        success: true,
        errors: [],
        suggestedRooms: 0,
        basis: "zero_travellers",
        notes: "No travellers specified (total travellers = 0).",
        warnings: ["Zero travellers specified."]
      };
    }

    // Unaccompanied minors scenario (0 adults, minors present)
    if (counts.adults === 0) {
      const minors = counts.children + counts.infants;
      const suggested = Math.max(1, Math.ceil(minors / 2));
      return {
        success: true,
        errors: [],
        suggestedRooms: suggested,
        basis: "unaccompanied_minors",
        notes: `Suggested ${suggested} room(s) based on ${minors} minor(s) (2 per room). Adult chaperone advisory applies.`,
        warnings: [
          "Advisory: Group has children or infants without accompanying adults (0 adults). Minimum hotel check-in age and chaperone policies typically require an adult guardian."
        ]
      };
    }

    // Standard baseline: 2 adults per room
    const suggested = Math.max(1, Math.ceil(counts.adults / 2));
    const warnings = [];

    // Capacity advisory if high child-to-adult ratio
    if (counts.children > counts.adults * 2) {
      warnings.push(
        "Advisory: High child-to-adult ratio. Additional rooms or family suites may be recommended depending on hotel room occupancy limits."
      );
    }

    return {
      success: true,
      errors: [],
      suggestedRooms: suggested,
      basis: "standard_adult_capacity",
      notes: `Suggested ${suggested} room(s) based on 2 adults per room (${counts.adults} adult(s)). Accompanying children (${counts.children}) and infants (${counts.infants}) share rooms in initial estimate.`,
      warnings: warnings
    };
  }

  // ===========================================================================
  // 4. Room Selection Validation
  // ===========================================================================

  /**
   * Validates manually selected room quantity against adult count.
   * Never prevents the user from manually adjusting room quantity below or above suggestion.
   *
   * @param {number|Object} adultsOrObj
   * @param {number} [selectedRooms]
   * @returns {{ isValid: boolean, errors: string[], warnings: string[], suggestedRooms: number|null, selectedRooms: number|null, isBelowSuggested: boolean }}
   */
  function validateRoomSelection(adultsOrObj, selectedRooms) {
    let adults = adultsOrObj;
    let rooms = selectedRooms;

    if (typeof adultsOrObj === "object" && adultsOrObj !== null) {
      adults = adultsOrObj.adults;
      rooms = adultsOrObj.selectedRooms !== undefined ? adultsOrObj.selectedRooms : adultsOrObj.selected_rooms;
    }

    const errors = [];
    const warnings = [];

    if (adults === undefined || adults === null || typeof adults !== "number" || !Number.isInteger(adults) || adults < 0) {
      errors.push(`Adult count must be a non-negative integer. Received: ${adults}.`);
    }

    if (rooms === undefined || rooms === null || typeof rooms !== "number" || !Number.isInteger(rooms) || rooms < 0) {
      errors.push(`Selected room count must be a non-negative integer. Received: ${rooms}.`);
    } else if (rooms > 500) {
      errors.push(`Selected room count exceeds maximum allowable limit (500). Received: ${rooms}.`);
    }

    if (errors.length > 0) {
      return {
        isValid: false,
        errors: errors,
        warnings: [],
        suggestedRooms: null,
        selectedRooms: null,
        isBelowSuggested: false
      };
    }

    const suggested = adults > 0 ? Math.max(1, Math.ceil(adults / 2)) : 0;
    const isBelowSuggested = rooms < suggested;

    if (rooms === 0 && adults > 0) {
      warnings.push(
        `Advisory: 0 rooms selected for ${adults} adult(s). Accommodation expense will be ₹0 (e.g., day trip, overnight transit, or staying with host).`
      );
    } else if (isBelowSuggested && rooms > 0) {
      warnings.push(
        `Advisory: Selected room count (${rooms}) is less than suggested (${suggested}). Ensure rooms accommodate your party according to hotel occupancy rules.`
      );
    }

    return {
      isValid: true,
      errors: [],
      warnings: warnings,
      suggestedRooms: suggested,
      selectedRooms: rooms,
      isBelowSuggested: isBelowSuggested
    };
  }

  // ===========================================================================
  // 5. Trip Duration Validation
  // ===========================================================================

  /**
   * Validates trip days and accommodation nights independently.
   * Strictly decouples trip duration (days) from hotel duration (nights).
   *
   * @param {number|Object} tripDaysOrObj
   * @param {number} [accommodationNights]
   * @returns {{ isValid: boolean, errors: string[], warnings: string[], tripDays: number|null, accommodationNights: number|null, isDayTrip: boolean }}
   */
  function validateTripDuration(tripDaysOrObj, accommodationNights) {
    let days = tripDaysOrObj;
    let nights = accommodationNights;

    if (typeof tripDaysOrObj === "object" && tripDaysOrObj !== null) {
      days = tripDaysOrObj.tripDays !== undefined ? tripDaysOrObj.tripDays : tripDaysOrObj.trip_days;
      nights = tripDaysOrObj.accommodationNights !== undefined ? tripDaysOrObj.accommodationNights : tripDaysOrObj.accommodation_nights;
    }

    const errors = [];
    const warnings = [];

    // trip_days: safe integer >= 1
    if (days === undefined || days === null || typeof days !== "number" || !Number.isFinite(days)) {
      errors.push(`Trip duration in days is required and must be a finite number. Received: ${days}.`);
    } else if (!Number.isInteger(days)) {
      errors.push(`Trip duration in days must be an integer. Received: ${days}.`);
    } else if (!Number.isSafeInteger(days)) {
      errors.push(`Trip duration in days exceeds safe integer limit. Received: ${days}.`);
    } else if (days < 1) {
      errors.push(`Trip duration in days must be at least 1. Received: ${days}.`);
    }

    // accommodation_nights: safe integer >= 0
    if (nights === undefined || nights === null || typeof nights !== "number" || !Number.isFinite(nights)) {
      errors.push(`Accommodation nights is required and must be a finite number. Received: ${nights}.`);
    } else if (!Number.isInteger(nights)) {
      errors.push(`Accommodation nights must be an integer. Received: ${nights}.`);
    } else if (!Number.isSafeInteger(nights)) {
      errors.push(`Accommodation nights exceeds safe integer limit. Received: ${nights}.`);
    } else if (nights < 0) {
      errors.push(`Accommodation nights cannot be negative. Received: ${nights}.`);
    }

    if (errors.length > 0) {
      return {
        isValid: false,
        errors: errors,
        warnings: [],
        tripDays: null,
        accommodationNights: null,
        isDayTrip: false
      };
    }

    const isDayTrip = nights === 0;
    if (isDayTrip) {
      warnings.push("Day trip itinerary: 0 accommodation nights specified.");
    }

    return {
      isValid: true,
      errors: [],
      warnings: warnings,
      tripDays: days,
      accommodationNights: nights,
      isDayTrip: isDayTrip
    };
  }

  // ===========================================================================
  // 6. Accommodation Expense Calculator
  // ===========================================================================

  /**
   * Calculates accommodation expense according to:
   *   selectedRooms × accommodationNights × roomNightRate
   *
   * Critical Rules:
   * - Emits amount in RUPEES (float with 2 decimal places), NEVER in paise.
   * - If nights === 0 or rooms === 0, produces a known zero with valid status (e.g. estimated/user_entered).
   * - If nights > 0 and rate is null or unavailable, emits amount: null, status: "unavailable".
   * - NEVER silently converts unavailable prices into ₹0.
   * - Explicit zero rates remain valid known zeros when status is valid.
   *
   * @param {number} selectedRooms - Number of rooms selected (>= 0)
   * @param {number} accommodationNights - Number of nights (>= 0)
   * @param {Object|number|null} rateObj - Rate configuration { amount, currency, status, notes, source } or numeric rate
   * @returns {{ success: boolean, errors: string[], isAvailable: boolean, expense: Object|null, metadata: Object }}
   */
  function calculateAccommodationExpense(selectedRooms, accommodationNights, rateObj) {
    const errors = [];

    // Validate rooms
    if (selectedRooms === undefined || selectedRooms === null || typeof selectedRooms !== "number" || !Number.isInteger(selectedRooms) || selectedRooms < 0) {
      errors.push(`Selected room count must be a non-negative integer. Received: ${selectedRooms}.`);
    } else if (selectedRooms > 500) {
      errors.push(`Selected room count exceeds safe limit (500). Received: ${selectedRooms}.`);
    }

    // Validate nights
    if (accommodationNights === undefined || accommodationNights === null || typeof accommodationNights !== "number" || !Number.isInteger(accommodationNights) || accommodationNights < 0) {
      errors.push(`Accommodation nights must be a non-negative integer. Received: ${accommodationNights}.`);
    } else if (!Number.isSafeInteger(accommodationNights)) {
      errors.push(`Accommodation nights exceeds safe integer limit. Received: ${accommodationNights}.`);
    }

    if (errors.length > 0) {
      return {
        success: false,
        errors: errors,
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    // Extract rate details
    let rateAmount = null;
    let rateStatus = "estimated";
    let rateCurrency = "INR";
    let rateNotes = null;
    let rateSource = null;

    if (typeof rateObj === "number") {
      rateAmount = rateObj;
      rateStatus = "user_entered";
    } else if (typeof rateObj === "object" && rateObj !== null) {
      rateAmount = rateObj.amount !== undefined ? rateObj.amount : (rateObj.rate !== undefined ? rateObj.rate : null);
      if (rateObj.status && STATUS_SET.has(rateObj.status.trim().toLowerCase())) {
        rateStatus = rateObj.status.trim().toLowerCase();
      }
      if (rateObj.currency && CURRENCY_SET.has(rateObj.currency.trim().toUpperCase())) {
        rateCurrency = rateObj.currency.trim().toUpperCase();
      }
      rateNotes = typeof rateObj.notes === "string" ? rateObj.notes : null;
      rateSource = typeof rateObj.source === "string" ? rateObj.source : null;
    }

    // Case 1: Zero nights or Zero rooms -> Definitive ₹0 known expense
    if (accommodationNights === 0 || selectedRooms === 0) {
      const note = accommodationNights === 0
        ? "Zero accommodation nights (0 nights); accommodation expense is ₹0."
        : "Zero rooms selected (0 rooms); accommodation expense is ₹0.";

      // Status for a known ₹0 must not be "unavailable"
      const statusForZero = (rateStatus !== "unavailable") ? rateStatus : "estimated";

      return {
        success: true,
        errors: [],
        isAvailable: true,
        expense: {
          amount: 0, // In RUPEES, NOT paise
          currency: "INR",
          status: statusForZero,
          notes: rateNotes ? `${note} ${rateNotes}` : note,
          source: rateSource
        },
        metadata: {
          selectedRooms: selectedRooms,
          accommodationNights: accommodationNights,
          roomNightRate: rateAmount,
          totalPaise: 0
        }
      };
    }

    // Case 2: Positive nights & rooms, but missing or unavailable rate
    const isUnavailable = rateAmount === null || rateAmount === undefined || rateStatus === "unavailable";
    if (isUnavailable) {
      return {
        success: true,
        errors: [],
        isAvailable: false,
        expense: {
          amount: null,
          currency: "INR",
          status: "unavailable",
          notes: rateNotes || "Accommodation nightly rate is unavailable.",
          source: rateSource
        },
        metadata: {
          selectedRooms: selectedRooms,
          accommodationNights: accommodationNights,
          roomNightRate: null,
          totalPaise: null
        }
      };
    }

    // Case 3: Rate is present -> Validate rate value
    if (typeof rateAmount !== "number" || !Number.isFinite(rateAmount)) {
      return {
        success: false,
        errors: [`Room night rate must be a finite number or null. Received: ${rateAmount}.`],
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    if (rateAmount < 0) {
      return {
        success: false,
        errors: [`Room night rate cannot be negative. Received: ${rateAmount}.`],
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    if (rateAmount > MAX_SAFE_RUPEES) {
      return {
        success: false,
        errors: [`Room night rate exceeds safe monetary limit (${MAX_SAFE_RUPEES}). Received: ${rateAmount}.`],
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    // Explicit zero rate check
    if (rateAmount === 0) {
      return {
        success: true,
        errors: [],
        isAvailable: true,
        expense: {
          amount: 0, // In RUPEES
          currency: "INR",
          status: rateStatus,
          notes: rateNotes || "Zero accommodation rate explicitly provided.",
          source: rateSource
        },
        metadata: {
          selectedRooms: selectedRooms,
          accommodationNights: accommodationNights,
          roomNightRate: 0,
          totalPaise: 0
        }
      };
    }

    // Case 4: Positive calculation using integer paise
    let ratePaise;
    try {
      ratePaise = toPaise(rateAmount);
    } catch (e) {
      return {
        success: false,
        errors: [e.message],
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    const totalPaise = selectedRooms * accommodationNights * ratePaise;
    if (!Number.isSafeInteger(totalPaise) || totalPaise > Number.MAX_SAFE_INTEGER) {
      return {
        success: false,
        errors: ["Calculated accommodation expense exceeds JavaScript safe integer limit."],
        isAvailable: false,
        expense: null,
        metadata: { selectedRooms, accommodationNights }
      };
    }

    const totalRupees = toRupees(totalPaise);

    return {
      success: true,
      errors: [],
      isAvailable: true,
      expense: {
        amount: totalRupees, // In RUPEES, NEVER in paise
        currency: "INR",
        status: rateStatus,
        notes: rateNotes || `Accommodation for ${selectedRooms} room(s) × ${accommodationNights} night(s) at ₹${rateAmount}/room/night.`,
        source: rateSource
      },
      metadata: {
        selectedRooms: selectedRooms,
        accommodationNights: accommodationNights,
        roomNightRate: rateAmount,
        roomNightRatePaise: ratePaise,
        totalPaise: totalPaise
      }
    };
  }

  // ===========================================================================
  // 7. Food Expense Calculator
  // ===========================================================================

  /**
   * Helper: Extracts daily rate for a traveller category from ratesObj.
   * Supports both flat properties (adultDailyRate) and nested properties (rates.adults).
   */
  function extractCategoryRate(ratesObj, role) {
    if (!ratesObj || typeof ratesObj !== "object") return null;

    const aliases = {
      adults: ["adultDailyRate", "adults", "adult", "adultRate"],
      children: ["childDailyRate", "children", "child", "childRate"],
      infants: ["infantDailyRate", "infants", "infant", "infantRate"]
    };

    const keys = aliases[role] || [role];

    // Check flat keys
    for (const k of keys) {
      if (ratesObj[k] !== undefined) return ratesObj[k];
    }

    // Check nested rates dictionary
    if (ratesObj.rates && typeof ratesObj.rates === "object") {
      for (const k of keys) {
        if (ratesObj.rates[k] !== undefined) return ratesObj.rates[k];
      }
    }

    return null;
  }

  /**
   * Calculates food expense according to:
   *   tripDays × sum(N_category × categoryDailyRate)
   *
   * Business Rules:
   * - Emits final amount in RUPEES (float with 2 decimal places), NEVER in paise.
   * - Missing rates for active traveller groups make the food expense unavailable.
   * - Missing rates for inactive traveller groups (count === 0) DO NOT invalidate food calculations.
   * - Explicit zero rates remain valid known zeros when status is valid.
   * - Validates all counts and rates before calculations.
   * - Prevents integer overflow.
   *
   * @param {Object} travellersObj - { adults, children, infants }
   * @param {Object} ratesObj - Rate configuration with rates per group
   * @param {number} tripDays - Trip duration in days (>= 1)
   * @returns {{ success: boolean, errors: string[], isAvailable: boolean, expense: Object|null, metadata: Object }}
   */
  function calculateFoodExpense(travellersObj, ratesObj, tripDays) {
    const travVal = validateTravellerCounts(travellersObj);
    if (!travVal.isValid) {
      return {
        success: false,
        errors: travVal.errors,
        isAvailable: false,
        expense: null,
        metadata: { travellers: travellersObj, tripDays }
      };
    }

    const errors = [];
    if (tripDays === undefined || tripDays === null || typeof tripDays !== "number" || !Number.isInteger(tripDays)) {
      errors.push(`Trip duration in days must be an integer. Received: ${tripDays}.`);
    } else if (!Number.isSafeInteger(tripDays)) {
      errors.push(`Trip duration in days exceeds safe integer limit. Received: ${tripDays}.`);
    } else if (tripDays < 1) {
      errors.push(`Trip duration in days must be at least 1 day. Received: ${tripDays}.`);
    }

    if (errors.length > 0) {
      return {
        success: false,
        errors: errors,
        isAvailable: false,
        expense: null,
        metadata: { travellers: travVal.counts, tripDays }
      };
    }

    const counts = travVal.counts;
    const totalTravellers = travVal.total;

    // Zero travellers edge case
    if (totalTravellers === 0) {
      return {
        success: true,
        errors: [],
        isAvailable: true,
        expense: {
          amount: 0,
          currency: "INR",
          status: "estimated",
          notes: "Zero travellers specified; food expense is ₹0.",
          source: null
        },
        metadata: { tripDays, dailyPaise: 0, totalPaise: 0 }
      };
    }

    // Determine active and inactive traveller roles
    const roles = ["adults", "children", "infants"];
    const activeRoles = roles.filter(r => counts[r] > 0);
    const missingActiveRoles = [];
    const extractedRates = {};

    for (const role of roles) {
      const raw = extractCategoryRate(ratesObj, role);
      let rateNum = null;
      let isExplicitlyUnavailable = false;

      if (raw === null || raw === undefined) {
        rateNum = null;
      } else if (typeof raw === "number") {
        rateNum = raw;
      } else if (typeof raw === "object" && raw !== null) {
        rateNum = raw.amount !== undefined ? raw.amount : (raw.rate !== undefined ? raw.rate : null);
        if (raw.status === "unavailable") {
          isExplicitlyUnavailable = true;
        }
      }

      extractedRates[role] = rateNum;

      if (counts[role] > 0) {
        if (rateNum === null || rateNum === undefined || isExplicitlyUnavailable) {
          missingActiveRoles.push(role);
        } else if (typeof rateNum !== "number" || !Number.isFinite(rateNum) || rateNum < 0 || rateNum > MAX_SAFE_RUPEES) {
          errors.push(`Daily food rate for active role '${role}' must be a finite positive number. Received: ${rateNum}.`);
        }
      }
    }

    if (errors.length > 0) {
      return {
        success: false,
        errors: errors,
        isAvailable: false,
        expense: null,
        metadata: { travellers: counts, tripDays }
      };
    }

    // If any active role is missing its rate, the entire food category is UNAVAILABLE
    if (missingActiveRoles.length > 0) {
      return {
        success: true,
        errors: [],
        isAvailable: false,
        expense: {
          amount: null,
          currency: "INR",
          status: "unavailable",
          notes: `Food expense is unavailable: missing daily dining rate for active traveller group(s): ${missingActiveRoles.join(", ")}.`,
          source: ratesObj && typeof ratesObj === "object" ? ratesObj.source : null
        },
        metadata: {
          tripDays: tripDays,
          missingActiveRoles: missingActiveRoles,
          activeRoles: activeRoles
        }
      };
    }

    // Compute food cost in integer paise
    let dailyPaise = 0;
    try {
      roles.forEach(role => {
        if (counts[role] > 0) {
          const rateRupees = extractedRates[role];
          const ratePaise = toPaise(rateRupees);
          const categoryDailyPaise = counts[role] * ratePaise;
          dailyPaise += categoryDailyPaise;
        }
      });
    } catch (e) {
      return {
        success: false,
        errors: [e.message],
        isAvailable: false,
        expense: null,
        metadata: { travellers: counts, tripDays }
      };
    }

    const totalPaise = tripDays * dailyPaise;
    if (!Number.isSafeInteger(totalPaise) || totalPaise > Number.MAX_SAFE_INTEGER) {
      return {
        success: false,
        errors: ["Calculated food expense exceeds JavaScript safe integer limit."],
        isAvailable: false,
        expense: null,
        metadata: { travellers: counts, tripDays }
      };
    }

    const totalRupees = toRupees(totalPaise);

    let finalStatus = "estimated";
    if (ratesObj && typeof ratesObj === "object" && ratesObj.status && STATUS_SET.has(ratesObj.status.trim().toLowerCase())) {
      finalStatus = ratesObj.status.trim().toLowerCase();
    } else if (totalRupees === 0) {
      finalStatus = "user_entered";
    }

    return {
      success: true,
      errors: [],
      isAvailable: true,
      expense: {
        amount: totalRupees, // In RUPEES, NEVER in paise
        currency: "INR",
        status: finalStatus,
        notes: (ratesObj && typeof ratesObj.notes === "string")
          ? ratesObj.notes
          : `Food dining estimate for ${tripDays} day(s) across ${totalTravellers} traveller(s).`,
        source: ratesObj && typeof ratesObj === "object" ? ratesObj.source : null
      },
      metadata: {
        tripDays: tripDays,
        dailyPaise: dailyPaise,
        totalPaise: totalPaise,
        ratesUsed: {
          adultDailyRate: counts.adults > 0 ? extractedRates.adults : null,
          childDailyRate: counts.children > 0 ? extractedRates.children : null,
          infantDailyRate: counts.infants > 0 ? extractedRates.infants : null
        }
      }
    };
  }

  // ===========================================================================
  // 8. Trip-Generation Validation (Zero-Traveller Guard)
  // ===========================================================================

  /**
   * Validates trip generation parameters.
   * Explicitly ensures a zero-traveller trip fails trip generation validation.
   *
   * @param {Object} params
   * @returns {{ isValid: boolean, errors: string[] }}
   */
  function validateTripGeneration(params) {
    const allErrors = [];
    if (!params || typeof params !== "object" || Array.isArray(params)) {
      return { isValid: false, errors: ["Trip parameters must be an object."] };
    }

    const travVal = validateTravellerCounts(params.travellers || {
      adults: params.adults,
      children: params.children,
      infants: params.infants
    });

    if (!travVal.isValid) {
      allErrors.push(...travVal.errors);
    } else if (travVal.total === 0) {
      allErrors.push("Cannot generate trip: Total traveller count must be at least 1 (received 0 travellers).");
    }

    const durationVal = validateTripDuration({
      tripDays: params.tripDays !== undefined ? params.tripDays : (params.duration || params.days),
      accommodationNights: params.accommodationNights !== undefined ? params.accommodationNights : params.nights
    });

    if (!durationVal.isValid) {
      allErrors.push(...durationVal.errors);
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors
    };
  }

  // ===========================================================================
  // 9. Legacy V1 Trip Adapter
  // ===========================================================================

  /**
   * Adapts a legacy WanderIndia V1 saved-trip payload to V2 format.
   *
   * Compatibility Rules:
   * - Preserves the existing V1 storage key and schema completely.
   * - Maps a legacy `travellers` integer to `adults`.
   * - Sets legacy `children` and `infants` to zero if not present.
   * - Never overwrites or mutates the original saved payload in memory or storage.
   * - Decouples duration: tripDays = duration, accommodationNights = max(0, duration - 1).
   *
   * @param {Object} legacyPayload - Raw V1 saved trip payload
   * @returns {{ success: boolean, errors: string[], adaptedTrip: Object|null }}
   */
  function adaptLegacyV1Trip(legacyPayload) {
    if (!legacyPayload || typeof legacyPayload !== "object" || Array.isArray(legacyPayload)) {
      return {
        success: false,
        errors: ["Invalid legacy trip payload: expected a non-empty object."],
        adaptedTrip: null
      };
    }

    // Extract destination
    const destination = typeof legacyPayload.destination === "string" ? legacyPayload.destination : "";

    // Extract duration
    let tripDays = 5;
    if (legacyPayload.duration !== undefined && legacyPayload.duration !== null) {
      const parsedDays = parseInt(legacyPayload.duration, 10);
      if (Number.isInteger(parsedDays) && parsedDays > 0) {
        tripDays = parsedDays;
      }
    }

    // Default accommodation nights to tripDays - 1 (or 0 if 1 day)
    const accommodationNights = Math.max(0, tripDays - 1);

    // Extract travellers
    let adults = 2;
    let children = 0;
    let infants = 0;

    if (legacyPayload.adults !== undefined && legacyPayload.adults !== null) {
      const parsedAdults = parseInt(legacyPayload.adults, 10);
      if (Number.isInteger(parsedAdults) && parsedAdults >= 0) {
        adults = parsedAdults;
      }
      if (legacyPayload.children !== undefined && legacyPayload.children !== null) {
        const parsedChildren = parseInt(legacyPayload.children, 10);
        if (Number.isInteger(parsedChildren) && parsedChildren >= 0) {
          children = parsedChildren;
        }
      }
      if (legacyPayload.infants !== undefined && legacyPayload.infants !== null) {
        const parsedInfants = parseInt(legacyPayload.infants, 10);
        if (Number.isInteger(parsedInfants) && parsedInfants >= 0) {
          infants = parsedInfants;
        }
      }
    } else if (legacyPayload.travellers !== undefined && legacyPayload.travellers !== null) {
      // Legacy V1 single-headcount field: map directly to adults, children and infants to 0
      const parsedTravellers = parseInt(legacyPayload.travellers, 10);
      if (Number.isInteger(parsedTravellers) && parsedTravellers >= 0) {
        adults = parsedTravellers;
      }
      children = 0;
      infants = 0;
    }

    // Extract optional secondary attributes
    const departureCity = typeof legacyPayload.departureCity === "string" ? legacyPayload.departureCity : "Mumbai";
    const totalBudget = legacyPayload.totalBudget !== undefined && legacyPayload.totalBudget !== null
      ? String(legacyPayload.totalBudget)
      : "";
    const interests = Array.isArray(legacyPayload.interests) ? [...legacyPayload.interests] : ["culture", "nature", "food"];
    const travelStyle = typeof legacyPayload.travelStyle === "string" ? legacyPayload.travelStyle : "balanced";
    const savedAt = typeof legacyPayload.savedAt === "string" ? legacyPayload.savedAt : new Date().toISOString();

    // Build adapted payload without mutating original
    const adaptedTrip = {
      destination: destination,
      duration: tripDays,
      tripDays: tripDays,
      accommodationNights: accommodationNights,
      adults: adults,
      children: children,
      infants: infants,
      travellers: {
        adults: adults,
        children: children,
        infants: infants,
        total: adults + children + infants
      },
      departureCity: departureCity,
      totalBudget: totalBudget,
      interests: interests,
      travelStyle: travelStyle,
      savedAt: savedAt,
      _isAdaptedFromV1: true
    };

    return {
      success: true,
      errors: [],
      adaptedTrip: adaptedTrip
    };
  }

  // ===========================================================================
  // 10. Module Exports
  // ===========================================================================

  const WANDERINDIA_TRAVELLER_ENGINE = Object.freeze({
    // Core Required API
    calculateSuggestedRooms: calculateSuggestedRooms,
    validateRoomSelection: validateRoomSelection,
    calculateAccommodationExpense: calculateAccommodationExpense,
    calculateFoodExpense: calculateFoodExpense,
    validateTripDuration: validateTripDuration,
    adaptLegacyV1Trip: adaptLegacyV1Trip,

    // Supplementary Validators & Helpers
    validateTravellerCounts: validateTravellerCounts,
    validateTripGeneration: validateTripGeneration,
    toPaise: toPaise,
    toRupees: toRupees,

    // Constants
    VALID_STATUSES: VALID_STATUSES,
    VALID_CURRENCIES: VALID_CURRENCIES,
    MAX_SAFE_RUPEES: MAX_SAFE_RUPEES,
    V1_STORAGE_KEY: V1_STORAGE_KEY
  });

  // Browser global export (classic script architecture)
  if (typeof window !== "undefined") {
    window.WANDERINDIA_TRAVELLER_ENGINE = WANDERINDIA_TRAVELLER_ENGINE;
  }

  // CommonJS export for automated Node.js testing
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WANDERINDIA_TRAVELLER_ENGINE;
  }
})();
