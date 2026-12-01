/**
 * WanderIndia - Smart Trip Planner V2 Itemized Budget Calculation Engine
 * File: planner-budget-engine.js
 *
 * A reusable, predictable, pure calculation engine for itemized trip budgeting.
 * Completely independent of the legacy V1 fixed-percentage formula.
 *
 * Core Architectural Principles:
 * 1. Pure calculation functions with zero side effects.
 * 2. Integer-paise precision internal arithmetic to prevent IEEE-754 floating-point drift.
 * 3. Strict validation: no silent repair, no fabricated amounts, structured error reporting.
 * 4. Transparent distinction between known expenses, zero-cost expenses, and unavailable expenses.
 * 5. Explicit contingency calculation (0% to 100%) applied to known expenses basis only.
 * 6. Explicit group average per traveller (unweighted, no fabricated subsidies).
 * 7. Classic-script browser global (window.WANDERINDIA_BUDGET_ENGINE) & CommonJS export support.
 */

(function () {
  "use strict";

  /**
   * The 6 approved canonical expense categories for V2 itemized budgeting.
   */
  const CATEGORIES = Object.freeze([
    "intercityTransport",
    "accommodation",
    "food",
    "localTransport",
    "activities",
    "miscellaneous"
  ]);

  const CATEGORY_SET = Object.freeze(new Set(CATEGORIES));

  /**
   * Human-readable display labels for categories.
   */
  const CATEGORY_LABELS = Object.freeze({
    intercityTransport: "Intercity Transport",
    accommodation: "Accommodation",
    food: "Food & Dining",
    localTransport: "Local Transportation",
    activities: "Activities & Sightseeing",
    miscellaneous: "Miscellaneous"
  });

  /**
   * Approved status values for individual expense items.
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
   * Approved properties for individual expense items.
   */
  const VALID_EXPENSE_PROPERTIES = Object.freeze([
    "amount",
    "currency",
    "status",
    "notes",
    "source"
  ]);
  const EXPENSE_PROPERTY_SET = Object.freeze(new Set(VALID_EXPENSE_PROPERTIES));

  /**
   * Maximum safe rupee value to ensure integer paise arithmetic stays within Number.MAX_SAFE_INTEGER.
   */
  const MAX_SAFE_RUPEES = Math.floor(Number.MAX_SAFE_INTEGER / 100);

  /**
   * Currency conversion helper: Rupee amount to integer paise.
   * Eliminates floating-point rounding errors during mathematical summation.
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

  /**
   * Formats a rupee number into Indian numbering comma format (e.g., 1,25,000.50).
   * @param {number} amount
   * @param {boolean} includeDecimals
   * @returns {string}
   */
  function formatINR(amount, includeDecimals) {
    if (typeof amount !== "number" || !Number.isFinite(amount)) return "0";
    const isNegative = amount < 0;
    const absVal = Math.abs(amount);
    const paise = Math.round(absVal * 100);
    const whole = Math.floor(paise / 100);
    const fraction = paise % 100;

    const wholeStr = whole.toString();
    let result = "";
    if (wholeStr.length <= 3) {
      result = wholeStr;
    } else {
      const lastThree = wholeStr.substring(wholeStr.length - 3);
      const remaining = wholeStr.substring(0, wholeStr.length - 3);
      const withCommas = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ",");
      result = withCommas + "," + lastThree;
    }

    if (includeDecimals || fraction > 0) {
      result += "." + fraction.toString().padStart(2, "0");
    }

    return (isNegative ? "-" : "") + result;
  }

  /**
   * Validates traveller counts.
   * @param {Object} travellers - { adults, children, infants }
   * @returns {{ isValid: boolean, errors: string[], total: number, counts: { adults: number, children: number, infants: number } }}
   */
  function validateTravellers(travellers) {
    const errors = [];
    if (!travellers || typeof travellers !== "object" || Array.isArray(travellers)) {
      errors.push("Travellers configuration is required and must be an object.");
      return { isValid: false, errors: errors, total: 0, counts: { adults: 0, children: 0, infants: 0 } };
    }

    const counts = { adults: 0, children: 0, infants: 0 };
    const roles = ["adults", "children", "infants"];

    roles.forEach(role => {
      const val = travellers[role];
      if (val === undefined || val === null) {
        errors.push(`Traveller count for '${role}' is required (use 0 if none).`);
        return;
      }
      if (typeof val !== "number" || !Number.isInteger(val)) {
        errors.push(`Traveller count for '${role}' must be an integer. Received: ${val}.`);
        return;
      }
      if (val < 0) {
        errors.push(`Traveller count for '${role}' cannot be negative. Received: ${val}.`);
        return;
      }
      counts[role] = val;
    });

    // Check for unexpected extra keys
    Object.keys(travellers).forEach(key => {
      if (!roles.includes(key)) {
        errors.push(`Unknown traveller role '${key}'. Supported roles are: adults, children, infants.`);
      }
    });

    const total = counts.adults + counts.children + counts.infants;
    return {
      isValid: errors.length === 0,
      errors: errors,
      total: total,
      counts: counts
    };
  }

  /**
   * Validates contingency percentage.
   * @param {number} percentage
   * @returns {{ isValid: boolean, errors: string[], percentage: number }}
   */
  function validateContingency(percentage) {
    const errors = [];
    if (percentage === undefined || percentage === null) {
      errors.push("Contingency percentage is required and must be explicitly supplied (0 to 100).");
      return { isValid: false, errors: errors, percentage: 0 };
    }
    if (typeof percentage !== "number" || !Number.isFinite(percentage)) {
      errors.push(`Contingency percentage must be a finite number. Received: ${percentage}.`);
      return { isValid: false, errors: errors, percentage: 0 };
    }
    if (percentage < 0 || percentage > 100) {
      errors.push(`Contingency percentage must be between 0 and 100. Received: ${percentage}.`);
      return { isValid: false, errors: errors, percentage: percentage };
    }

    return {
      isValid: true,
      errors: [],
      percentage: percentage
    };
  }

  /**
   * Validates the expense input collection.
   * @param {Object} expenses
   * @returns {{ isValid: boolean, errors: string[] }}
   */
  function validateExpenseInput(expenses) {
    const errors = [];
    if (!expenses || typeof expenses !== "object" || Array.isArray(expenses)) {
      errors.push("Expenses data is required and must be an object.");
      return { isValid: false, errors: errors };
    }

    // Check for unknown categories
    Object.keys(expenses).forEach(key => {
      if (!CATEGORY_SET.has(key)) {
        errors.push(
          `Unknown expense category '${key}'. Supported categories are: ${CATEGORIES.join(", ")}.`
        );
      }
    });

    // Check each provided category item
    CATEGORIES.forEach(cat => {
      const item = expenses[cat];
      if (item === undefined || item === null) {
        // Missing category or explicitly null is permitted; it is treated as unavailable
        return;
      }
      if (typeof item !== "object" || Array.isArray(item)) {
        errors.push(`Expense category '${cat}' must be an object with amount and metadata.`);
        return;
      }

      // Check for unexpected extra properties on the expense item
      Object.keys(item).forEach(prop => {
        if (!EXPENSE_PROPERTY_SET.has(prop)) {
          errors.push(
            `Unknown property '${prop}' in category '${cat}'. Supported properties are: ${VALID_EXPENSE_PROPERTIES.join(", ")}.`
          );
        }
      });

      // Currency check
      if (item.currency !== undefined && item.currency !== null) {
        if (typeof item.currency !== "string" || !CURRENCY_SET.has(item.currency.trim().toUpperCase())) {
          errors.push(
            `Category '${cat}' currency '${item.currency}' is invalid. Supported currency: INR.`
          );
        }
      }

      // Status check
      if (item.status !== undefined && item.status !== null) {
        if (typeof item.status !== "string" || !STATUS_SET.has(item.status.trim().toLowerCase())) {
          errors.push(
            `Category '${cat}' status '${item.status}' is invalid. Supported statuses are: ${VALID_STATUSES.join(", ")}.`
          );
        }
      }

      // Amount checks
      const isUnavailableStatus = typeof item.status === "string" && item.status.trim().toLowerCase() === "unavailable";
      if (item.amount === null || item.amount === undefined) {
        // Amount is null/undefined -> must not be marked as published or user_entered with positive intent
        if (item.status && item.status !== "unavailable") {
          errors.push(
            `Category '${cat}' has null amount but status is '${item.status}'. If amount is missing, status must be 'unavailable'.`
          );
        }
      } else {
        if (typeof item.amount !== "number" || !Number.isFinite(item.amount)) {
          errors.push(`Category '${cat}' amount must be a finite number. Received: ${item.amount}.`);
        } else if (item.amount < 0) {
          errors.push(`Category '${cat}' amount cannot be negative. Received: ${item.amount}.`);
        } else if (item.amount > MAX_SAFE_RUPEES) {
          errors.push(
            `Category '${cat}' amount exceeds maximum safe monetary limit (${MAX_SAFE_RUPEES}). Received: ${item.amount}.`
          );
        } else if (isUnavailableStatus && item.amount > 0) {
          errors.push(
            `Category '${cat}' has positive amount (${item.amount}) but status is 'unavailable'. Positive amounts must not be marked unavailable.`
          );
        }
      }

      // Notes and source checks
      if (item.notes !== undefined && item.notes !== null && typeof item.notes !== "string") {
        errors.push(`Category '${cat}' notes must be a string if supplied.`);
      }
      if (item.source !== undefined && item.source !== null && typeof item.source !== "string") {
        errors.push(`Category '${cat}' source must be a string if supplied.`);
      }
    });

    return {
      isValid: errors.length === 0,
      errors: errors
    };
  }

  /**
   * Validates complete budget engine input parameters.
   * @param {Object} params
   * @returns {{ isValid: boolean, errors: string[] }}
   */
  function validateBudgetInput(params) {
    const allErrors = [];
    if (!params || typeof params !== "object" || Array.isArray(params)) {
      return { isValid: false, errors: ["Budget engine expects a parameter object."] };
    }

    const expVal = validateExpenseInput(params.expenses);
    if (!expVal.isValid) {
      allErrors.push(...expVal.errors);
    }

    const contVal = validateContingency(params.contingencyPercentage);
    if (!contVal.isValid) {
      allErrors.push(...contVal.errors);
    }

    const travVal = validateTravellers(params.travellers);
    if (!travVal.isValid) {
      allErrors.push(...travVal.errors);
    }

    return {
      isValid: allErrors.length === 0,
      errors: allErrors
    };
  }

  /**
   * Primary itemized budget calculation engine.
   *
   * @param {Object} params
   * @param {Object} params.expenses - Collection of expense categories
   * @param {number} params.contingencyPercentage - Explicit contingency percentage (0 - 100)
   * @param {Object} params.travellers - { adults: number, children: number, infants: number }
   * @param {Object} [params.options] - Optional settings
   * @returns {Object} Structured calculation result
   */
  function calculateItemizedBudget(params) {
    const validation = validateBudgetInput(params);
    if (!validation.isValid) {
      return {
        success: false,
        errors: validation.errors,
        data: null
      };
    }

    const expensesInput = params.expenses || {};
    const contingencyPercentage = params.contingencyPercentage;
    const travellers = params.travellers;
    const totalTravellers = travellers.adults + travellers.children + travellers.infants;

    const breakdown = {};
    const availableCategories = [];
    const unavailableCategories = [];
    let knownSubtotalPaise = 0;

    CATEGORIES.forEach(cat => {
      const inputItem = expensesInput[cat];
      const label = CATEGORY_LABELS[cat];

      if (!inputItem || inputItem.amount === null || inputItem.amount === undefined || inputItem.status === "unavailable") {
        // Unavailable category
        unavailableCategories.push(cat);
        breakdown[cat] = {
          category: cat,
          label: label,
          amount: null,
          amountPaise: null,
          currency: "INR",
          status: "unavailable",
          isAvailable: false,
          notes: inputItem && typeof inputItem.notes === "string" ? inputItem.notes : null,
          source: inputItem && typeof inputItem.source === "string" ? inputItem.source : null
        };
      } else {
        // Available category (amount >= 0)
        availableCategories.push(cat);
        const amountNumber = inputItem.amount;
        const amountPaise = toPaise(amountNumber);
        knownSubtotalPaise += amountPaise;

        const status = inputItem.status && STATUS_SET.has(inputItem.status.trim().toLowerCase())
          ? inputItem.status.trim().toLowerCase()
          : "estimated";

        breakdown[cat] = {
          category: cat,
          label: label,
          amount: toRupees(amountPaise),
          amountPaise: amountPaise,
          currency: "INR",
          status: status,
          isAvailable: true,
          notes: typeof inputItem.notes === "string" ? inputItem.notes : null,
          source: typeof inputItem.source === "string" ? inputItem.source : null
        };
      }
    });

    const isComplete = unavailableCategories.length === 0;

    // Contingency: calculated on known subtotal basis only (never includes itself)
    const contingencyBasisPaise = knownSubtotalPaise;
    const contingencyAmountPaise = Math.round((contingencyBasisPaise * contingencyPercentage) / 100);
    const knownTotalPaise = knownSubtotalPaise + contingencyAmountPaise;

    // Convert integer paise to display rupee amounts
    const knownSubtotal = toRupees(knownSubtotalPaise);
    const contingencyBasis = toRupees(contingencyBasisPaise);
    const contingencyAmount = toRupees(contingencyAmountPaise);
    const knownTotal = toRupees(knownTotalPaise);

    // Group average per traveller (unweighted)
    let groupAveragePerTraveller = null;
    let groupAveragePerTravellerPaise = null;
    if (totalTravellers > 0) {
      groupAveragePerTravellerPaise = Math.round(knownTotalPaise / totalTravellers);
      groupAveragePerTraveller = toRupees(groupAveragePerTravellerPaise);
    }

    const completenessNotice = isComplete
      ? "All 6 expense categories are populated with known estimates."
      : `Estimate is partial: ${unavailableCategories.length} category(ies) (${unavailableCategories.join(", ")}) currently unavailable. Known total reflects available items and contingency only.`;

    const groupAverageNotice = totalTravellers > 0
      ? `Group average cost per traveller is calculated unweighted across ${totalTravellers} total traveller(s) (${travellers.adults} adult(s), ${travellers.children} child(ren), ${travellers.infants} infant(s)) without age-based subsidies. Individual costs vary.`
      : "No travellers specified (total travellers = 0). Group average per traveller cannot be computed.";

    return {
      success: true,
      errors: [],
      data: {
        currency: "INR",
        currencySymbol: "₹",
        isComplete: isComplete,
        completenessNotice: completenessNotice,
        breakdown: breakdown,
        summary: {
          isComplete: isComplete,
          availableCategoryCount: availableCategories.length,
          unavailableCategoryCount: unavailableCategories.length,
          availableCategories: availableCategories,
          unavailableCategories: unavailableCategories,
          knownSubtotal: knownSubtotal,
          knownSubtotalPaise: knownSubtotalPaise,
          contingencyPercentage: contingencyPercentage,
          contingencyBasis: contingencyBasis,
          contingencyBasisPaise: contingencyBasisPaise,
          contingencyAmount: contingencyAmount,
          contingencyAmountPaise: contingencyAmountPaise,
          knownTotal: knownTotal,
          knownTotalPaise: knownTotalPaise,
          totalTravellers: totalTravellers,
          travellersBreakdown: Object.assign({}, travellers),
          groupAveragePerTraveller: groupAveragePerTraveller,
          groupAveragePerTravellerPaise: groupAveragePerTravellerPaise,
          groupAverageNotice: groupAverageNotice
        }
      }
    };
  }

  // Engine public interface
  const WANDERINDIA_BUDGET_ENGINE = {
    calculateItemizedBudget: calculateItemizedBudget,
    validateBudgetInput: validateBudgetInput,
    validateExpenseInput: validateExpenseInput,
    validateContingency: validateContingency,
    validateTravellers: validateTravellers,
    CATEGORIES: CATEGORIES,
    CATEGORY_LABELS: CATEGORY_LABELS,
    VALID_STATUSES: VALID_STATUSES,
    VALID_CURRENCIES: VALID_CURRENCIES,
    VALID_EXPENSE_PROPERTIES: VALID_EXPENSE_PROPERTIES,
    MAX_SAFE_RUPEES: MAX_SAFE_RUPEES,
    toPaise: toPaise,
    toRupees: toRupees,
    formatINR: formatINR
  };

  // Browser global export (classic script architecture)
  if (typeof window !== "undefined") {
    window.WANDERINDIA_BUDGET_ENGINE = WANDERINDIA_BUDGET_ENGINE;
  }

  // Node.js CommonJS export for automated testing
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WANDERINDIA_BUDGET_ENGINE;
  }
})();
