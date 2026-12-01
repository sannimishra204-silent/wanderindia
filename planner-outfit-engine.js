/**
 * =============================================================================
 * WanderIndia - Smart Destination Outfit Recommendation Engine (ANTI-08)
 * Pure, deterministic calculation & formatting engine.
 *
 * Capabilities:
 *  - Destination-aware, month-based climate analysis & weather advisories
 *  - Official temple & religious attire etiquette rules (verified shrine boards)
 *  - Seasonal fabric, layering & footwear recommendations with reasoning
 *  - Harmonious couple styling palettes & family/kids practicality guidance
 *  - Itinerary activity-aware day-wise outfit scheduler
 *  - Curated visual lookbook references with strict image copyright attribution
 *  - Categorized seasonal packing checklist generator
 *
 * Compatible with Browser global (window.WANDERINDIA_OUTFIT_ENGINE) and
 * Node.js CommonJS (module.exports) for automated unit & integration testing.
 * =============================================================================
 */

(function () {
  "use strict";

  // Safe resolution of data module across Browser & Node environments
  let defaultData = null;
  if (typeof window !== "undefined" && window.WANDERINDIA_OUTFITS_DATA) {
    defaultData = window.WANDERINDIA_OUTFITS_DATA;
  } else if (typeof require !== "undefined") {
    try {
      defaultData = require("./data/outfits-data.js");
    } catch (e1) {
      try {
        defaultData = require("../data/outfits-data.js");
      } catch (e2) {
        defaultData = null;
      }
    }
  }

  /**
   * Color palette swatch mapper for Couple Styling
   */
  const PALETTE_SWATCH_MAP = {
    goa: [
      { name: "Ivory Linen", hex: "#FDFBF7", textDark: true },
      { name: "Sage Green", hex: "#9CAF88", textDark: false },
      { name: "Sandy Beige", hex: "#D8C7A9", textDark: true },
      { name: "Blush Pink", hex: "#E8C5C8", textDark: true }
    ],
    manali: [
      { name: "Alpine Pine", hex: "#2D5A27", textDark: false },
      { name: "Charcoal Wool", hex: "#36454F", textDark: false },
      { name: "Heather Grey", hex: "#9AA0A6", textDark: true },
      { name: "Rust Red", hex: "#B7410E", textDark: false }
    ],
    kashmir: [
      { name: "Kashmir Saffron", hex: "#F4A460", textDark: true },
      { name: "Chinar Rust", hex: "#C04000", textDark: false },
      { name: "Warm Pashmina Ivory", hex: "#F5F2EB", textDark: true },
      { name: "Olive Tweed", hex: "#556B2F", textDark: false }
    ],
    jaipur: [
      { name: "Sandstone Ochre", hex: "#D49B55", textDark: true },
      { name: "Mustard Gold", hex: "#E1AD01", textDark: true },
      { name: "Indigo Blue", hex: "#1F4E79", textDark: false },
      { name: "Terracotta Pink", hex: "#D98282", textDark: true }
    ],
    kerala: [
      { name: "Kasavu Cream", hex: "#FDFCF0", textDark: true },
      { name: "Temple Gold", hex: "#CFB53B", textDark: true },
      { name: "Backwater Teal", hex: "#006666", textDark: false },
      { name: "Forest Moss", hex: "#4B6F44", textDark: false }
    ],
    varanasi: [
      { name: "Sacred Saffron", hex: "#FF9933", textDark: true },
      { name: "Ganga Marigold", hex: "#FFAA00", textDark: true },
      { name: "Raw Khadi Ecru", hex: "#F4EBD9", textDark: true },
      { name: "Midnight Indigo", hex: "#2E3B55", textDark: false }
    ],
    darjeeling: [
      { name: "Tea Leaf Emerald", hex: "#2E8B57", textDark: false },
      { name: "Mist Grey", hex: "#B0C4DE", textDark: true },
      { name: "Warm Oatmeal", hex: "#E3DAC9", textDark: true },
      { name: "Plum Maroon", hex: "#673147", textDark: false }
    ],
    gangtok: [
      { name: "Monastery Maroon", hex: "#800020", textDark: false },
      { name: "Prayer Gold", hex: "#E5B80B", textDark: true },
      { name: "Himalayan Slate", hex: "#708090", textDark: false },
      { name: "Cloud White", hex: "#F8F9FA", textDark: true }
    ],
    mumbai: [
      { name: "Marine Navy", hex: "#002D62", textDark: false },
      { name: "Crisp White Linen", hex: "#FFFFFF", textDark: true },
      { name: "Sky Chambray", hex: "#A4C2D1", textDark: true },
      { name: "Camel Sand", hex: "#C19A6B", textDark: true }
    ],
    bhopal: [
      { name: "Lake Azure", hex: "#4682B4", textDark: false },
      { name: "Chanderi Ecru", hex: "#F7F5EB", textDark: true },
      { name: "Olive Green", hex: "#6B8E23", textDark: false },
      { name: "Warm Amber", hex: "#FFBF00", textDark: true }
    ],
    chandigarh: [
      { name: "Rose Quartz", hex: "#F7CAC9", textDark: true },
      { name: "Concrete Grey", hex: "#8C92AC", textDark: true },
      { name: "Crisp Oxford Blue", hex: "#2A52BE", textDark: false },
      { name: "Pure White", hex: "#FFFFFF", textDark: true }
    ],
    delhi: [
      { name: "Mughal Red Fort Sandstone", hex: "#9E3D34", textDark: false },
      { name: "Imperial Gold", hex: "#DAA520", textDark: true },
      { name: "Regal Emerald", hex: "#1B4D3E", textDark: false },
      { name: "Classic Navy", hex: "#1C2841", textDark: false }
    ],
    dehradun: [
      { name: "Pine Needle Green", hex: "#3A5F0B", textDark: false },
      { name: "Doon Moss", hex: "#607D3B", textDark: false },
      { name: "Valley Khaki", hex: "#C3B091", textDark: true },
      { name: "Riverbed Pebble", hex: "#8B8589", textDark: false }
    ]
  };

  /**
   * Helper: Normalize month number (1 to 12)
   */
  function normalizeMonth(month) {
    const m = parseInt(month, 10);
    if (isNaN(m) || m < 1 || m > 12) {
      return 12; // Default to December (peak travel month in India)
    }
    return m;
  }

  /**
   * Helper: Normalize destination key
   */
  function normalizeDestination(destKey) {
    if (!destKey || typeof destKey !== "string") return "goa";
    return destKey.trim().toLowerCase();
  }

  /**
   * Resolve season name and metadata from month number
   */
  function resolveSeason(monthNumber) {
    const m = normalizeMonth(monthNumber);
    if (m === 12 || m === 1 || m === 2) {
      return {
        key: "winter",
        label: "Winter",
        description: "Dry, crisp, cool-to-cold mornings and pleasant afternoons."
      };
    } else if (m >= 3 && m <= 5) {
      return {
        key: "summer",
        label: "Summer",
        description: "Hot to very hot, intense sunshine, dry or humid heat."
      };
    } else if (m >= 6 && m <= 9) {
      return {
        key: "monsoon",
        label: "Monsoon",
        description: "Southwest monsoon rains, high humidity, lush landscapes."
      };
    } else {
      return {
        key: "autumn",
        label: "Autumn / Post-Monsoon",
        description: "Clear skies, receding humidity, refreshing festive weather."
      };
    }
  }

  /**
   * Retrieve monthly climate profile and compute authentic weather advisory
   */
  function getClimateProfile(destKey, monthNumber, dataModule) {
    const data = dataModule || defaultData;
    const dest = normalizeDestination(destKey);
    const m = normalizeMonth(monthNumber);

    if (!data || !data.DESTINATION_PROFILES || !data.DESTINATION_PROFILES[dest]) {
      throw new Error(`Unknown destination profile: ${destKey}`);
    }

    const profile = data.DESTINATION_PROFILES[dest];
    const monthData = profile.monthlyClimate[m];
    const monthMeta = (data.MONTHS && data.MONTHS[m - 1]) ? data.MONTHS[m - 1] : { name: `Month ${m}` };
    const seasonMeta = resolveSeason(m);

    // Dynamic Weather Advisory & Comfort Insights based on IMD Normals
    const advisories = [];
    let severeCondition = false;

    if (monthData.tempMin <= 0 || /snow/i.test(monthData.condition)) {
      severeCondition = true;
      advisories.push(
        "Sub-Zero / Snow Advisory: Sub-zero frost or snow expected. 3-layer thermal innerwear, down parka (-10°C rated), and waterproof high-traction snow boots are non-negotiable."
      );
    } else if (monthData.tempMin < 10) {
      advisories.push(
        "Sharp Cold Advisory: Night temperatures plunge below 10°C. Heavy woollen pullovers, fleeces, or windproof jackets are required after 5:00 PM."
      );
    }

    if (monthData.tempMax >= 38) {
      severeCondition = true;
      advisories.push(
        "Extreme Heat Advisory: Peak daytime heat exceeds 38°C. Limit outdoor walking between 12:00 PM and 3:30 PM. Wear loose, light-colored breathable pure cottons/linens and stay hydrated."
      );
    } else if (monthData.tempMax >= 32) {
      advisories.push(
        "Warm Sunshine: Warm daytime sun (32°C+). High-SPF 50 sunscreen, UV400 sunglasses, and wide-brim sun hats recommended."
      );
    }

    if (monthData.rainfallMm >= 200) {
      severeCondition = true;
      advisories.push(
        "Heavy Monsoon Rainfall: Over 200 mm monthly rainfall. Waterproof rain shell/poncho, water-resistant footwear with anti-skid grip, and waterproof dry-bags for electronics are essential."
      );
    } else if (monthData.rainfallMm >= 60) {
      advisories.push(
        "Scattered Showers: Rain showers anticipated. Carry a compact wind-resistant travel umbrella and quick-dry fabrics."
      );
    }

    if (monthData.humidityPct >= 75) {
      advisories.push(
        "High Coastal/Monsoon Humidity: Relative humidity exceeds 75%. Prioritize loose, open-weave natural linen and modal cottons to prevent chafing."
      );
    }

    return {
      destinationId: dest,
      destinationName: profile.name,
      region: profile.region,
      climateZone: profile.climateZone,
      monthNumber: m,
      monthName: monthMeta.name,
      seasonKey: monthData.season || seasonMeta.key,
      seasonLabel: seasonMeta.label,
      tempMin: monthData.tempMin,
      tempMax: monthData.tempMax,
      tempRangeStr: `${monthData.tempMin}°C – ${monthData.tempMax}°C`,
      rainfallMm: monthData.rainfallMm,
      rainfallStr: `${monthData.rainfallMm} mm`,
      humidityPct: monthData.humidityPct,
      humidityStr: `${monthData.humidityPct}%`,
      condition: monthData.condition,
      advisories: advisories,
      isSevere: severeCondition
    };
  }

  /**
   * Retrieve official cultural attire rules and categorize them
   */
  function getAttireRules(destKey, dataModule) {
    const data = dataModule || defaultData;
    const dest = normalizeDestination(destKey);

    if (!data || !data.DESTINATION_PROFILES || !data.DESTINATION_PROFILES[dest]) {
      return { raw: [], temple: [], footwear: [], general: [], hasStrictCode: false };
    }

    const rawRules = data.DESTINATION_PROFILES[dest].culturalAttireRules || [];
    const templeRules = [];
    const footwearGuidelines = [];
    const generalModesty = [];

    rawRules.forEach(rule => {
      const lower = rule.toLowerCase();
      if (lower.includes("shoe") || lower.includes("sock") || lower.includes("barefoot") || lower.includes("footwear")) {
        footwearGuidelines.push(rule);
      }
      if (
        lower.includes("temple") ||
        lower.includes("church") ||
        lower.includes("mosque") ||
        lower.includes("monastery") ||
        lower.includes("gurdwara") ||
        lower.includes("shrine") ||
        lower.includes("dhoti") ||
        lower.includes("mundu") ||
        lower.includes("sanctum")
      ) {
        templeRules.push(rule);
      } else {
        generalModesty.push(rule);
      }
    });

    const hasStrictCode =
      dest === "kerala" ||
      dest === "varanasi" ||
      dest === "delhi" ||
      dest === "chandigarh" ||
      rawRules.some(r => /strictly prohibited|mandatory|no shorts|inner sanctum/i.test(r));

    return {
      raw: rawRules,
      temple: templeRules,
      footwear: footwearGuidelines,
      general: generalModesty,
      hasStrictCode: hasStrictCode
    };
  }

  /**
   * Retrieve curated lookbook images with verified license attribution
   */
  function getCuratedImages(destKey, seasonKey, dataModule) {
    const data = dataModule || defaultData;
    const dest = normalizeDestination(destKey);
    const register = (data && data.IMAGE_REGISTER) ? data.IMAGE_REGISTER : [];

    // Filter direct destination matches
    let matches = register.filter(img => img.destination === dest);

    // Fallback: match by regional / climate category if no direct destination photo
    if (matches.length === 0) {
      const profile = (data && data.DESTINATION_PROFILES) ? data.DESTINATION_PROFILES[dest] : null;
      const zone = profile ? profile.climateZone : "";

      if (zone.includes("alpine") || zone.includes("mountain") || zone.includes("highland")) {
        matches = register.filter(img => img.category === "alpine_winter" || img.category === "mountain_trail" || img.category === "adventure_trek");
      } else if (zone.includes("coastal") || zone.includes("maritime")) {
        matches = register.filter(img => img.category === "coastal_beach" || img.category === "backwater_relax");
      } else {
        matches = register.filter(img => img.category === "heritage_temple" || img.category === "heritage_royal" || img.category === "city_smart");
      }
    }

    // Safety fallback: ensure at least 1 verified licensed image is always available
    if (matches.length === 0 && register.length > 0) {
      matches = [register[0]];
    }

    return matches.map(img => ({
      id: img.id,
      title: img.title,
      category: img.category,
      destination: img.destination,
      imageUrl: img.imageUrl,
      sourceWebpage: img.sourceWebpage,
      creator: img.creator,
      licenseName: img.licenseName,
      licenseUrl: img.licenseUrl,
      attributionText: img.attributionText,
      stylePersona: img.stylePersona,
      webDisplayPermitted: img.webDisplayPermitted,
      pdfEmbeddingPermitted: img.pdfEmbeddingPermitted
    }));
  }

  /**
   * Generate comprehensive, categorized packing checklist
   */
  function getPackingChecklist(destKey, monthNumber, travellerGroup, dataModule) {
    const data = dataModule || defaultData;
    const dest = normalizeDestination(destKey);
    const m = normalizeMonth(monthNumber);

    const profile = (data && data.DESTINATION_PROFILES) ? data.DESTINATION_PROFILES[dest] : null;
    const defaultPacking = (profile && profile.packingList) ? profile.packingList : {
      clothing: ["Light cotton shirts/tops", "Comfortable walking trousers", "Modest temple wrap/scarf"],
      footwear: ["Comfortable walking shoes", "Slip-on sandals for temples"],
      weatherGear: ["Sunglasses with UV protection", "Travel umbrella"],
      toiletries: ["Sunscreen SPF 50", "Insect repellent"]
    };

    const climate = getClimateProfile(dest, m, data);
    const clothing = defaultPacking.clothing.slice();
    const footwear = defaultPacking.footwear.slice();
    const weatherGear = defaultPacking.weatherGear.slice();
    const toiletries = defaultPacking.toiletries.slice();
    const specialAdditions = [];

    // Climate-specific additions
    if (climate.tempMin <= 5) {
      clothing.unshift("Thermal tops & bottoms (merino wool base layer)");
      clothing.push("Heavy down jacket or fleece-lined winter parka");
      footwear.unshift("Insulated waterproof boots with deep rubber lug traction");
      weatherGear.push("Fleece/leather insulated gloves", "Thermal woollen beanie");
      toiletries.push("Rich barrier cold cream & beeswax lip balm");
      specialAdditions.push("Alpine Winter: Sub-zero / cold protection essentials packed.");
    } else if (climate.tempMin < 15) {
      clothing.push("Lightweight woollen pullover, cardigan, or denim jacket for evenings");
    }

    if (climate.rainfallMm >= 80) {
      weatherGear.push("High-durability wind-resistant travel umbrella");
      weatherGear.push("Waterproof dry bag or phone pouch");
      clothing.push("Quick-dry lightweight rain shell jacket with hood");
      specialAdditions.push("Monsoon: Rain protection gear included.");
    }

    if (climate.tempMax >= 32) {
      clothing.unshift("Breathable pure linen and modal cotton garments");
      weatherGear.push("Wide-brim sun protection hat (UPF 50+)");
      toiletries.push("Oral rehydration salts (ORS) electrolyte sachets");
      toiletries.push("Cooling aloe vera gel");
    }

    // Cultural & temple-specific additions
    if (dest === "varanasi" || dest === "jaipur") {
      footwear.push("Spare clean cotton socks (for walking on blistering hot marble temple courtyards)");
      specialAdditions.push("Temple Marble Socks: Essential for barefoot courtyards.");
    }
    if (dest === "kerala") {
      clothing.push("Traditional Mundu / Set-Mundu or modest dhoti wrap for sanctum entry");
    }
    if (dest === "delhi" || dest === "chandigarh") {
      weatherGear.push("Light cotton stole or scarf (mandatory head covering for Gurdwara / Mosque visits)");
    }

    // Traveller Group adjustments
    const adults = travellerGroup && travellerGroup.adults !== undefined ? parseInt(travellerGroup.adults, 10) : 2;
    const children = travellerGroup && travellerGroup.children !== undefined ? parseInt(travellerGroup.children, 10) : 0;
    const infants = travellerGroup && travellerGroup.infants !== undefined ? parseInt(travellerGroup.infants, 10) : 0;

    if (children > 0) {
      clothing.push(`Kids (${children}): 2 extra changes of easy-wash clothes per day`, `Kids: Stain-resistant dark shorts & quick-dry t-shirts`);
      footwear.push("Kids: Velcro-strap waterproof sandals (easy on/off for temples)");
      toiletries.push("Child-safe mineral sunscreen & DEET-free mosquito patches");
    }

    if (infants > 0) {
      clothing.push(`Infant (${infants}): 3–4 pure organic cotton muslin onesies per day`);
      weatherGear.push("Infant wide-brim sun bonnet with soft neck flap", "Compact lightweight travel stroller / baby carrier wrap");
      toiletries.push("Zinc-oxide diaper rash barrier cream", "Sterilised pacifiers & sensitive-skin baby wet wipes");
    }

    return {
      clothing: clothing,
      footwear: footwear,
      weatherGear: weatherGear,
      toiletries: toiletries,
      specialAdditions: specialAdditions
    };
  }

  // ===========================================================================
  // Interactive Packing Checklist Constants & Weight / Persistence Helpers
  // ===========================================================================
  const PACKING_STORAGE_KEY = "wanderindia_packing_checklists_v1";
  const PACKING_UNITS = ["pieces", "pairs", "sets", "bottles"];
  const PACKING_CATEGORY_META = {
    clothing: { key: "clothing", icon: "👕", label: "Clothing" },
    footwear: { key: "footwear", icon: "👟", label: "Footwear" },
    weatherGear: { key: "weatherGear", icon: "🎒", label: "Weather Gear & Tech" },
    toiletries: { key: "toiletries", icon: "🧴", label: "Toiletries & Care" }
  };

  function roundWeightKg(val) {
    const num = Number(val);
    if (!Number.isFinite(num) || num < 0) return 0;
    return Math.round(num * 100) / 100;
  }

  function inferPackingDefaults(rawText, category) {
    const text = String(rawText || "").trim();
    const lower = text.toLowerCase();

    // Determine unit
    let unit = "pieces";
    if (category === "footwear" || lower.includes("socks") || lower.includes("gloves") || lower.includes("pair")) {
      unit = "pairs";
    } else if (
      category === "toiletries" &&
      (lower.includes("sunscreen") || lower.includes("repellent") || lower.includes("gel") ||
        lower.includes("cream") || lower.includes("lotion") || lower.includes("spray") ||
        lower.includes("sanitizer") || lower.includes("shampoo") || lower.includes("balm"))
    ) {
      unit = "bottles";
    } else if (
      lower.includes("set") || lower.includes("kit") || lower.includes("sachets") ||
      lower.includes("patches") || lower.includes("wipes") || lower.includes("thermals") ||
      lower.includes("pacifier")
    ) {
      unit = "sets";
    }

    // Determine initial sensible quantity
    let quantity = 1;
    const rangeMatch = text.match(/^(\d+)\s*[–-]\s*(\d+)\s*x?\s+/i);
    const singleMatch = text.match(/^(\d+)\s*x?\s+(?!°)/i);
    const inlinePairMatch = text.match(/(\d+)\s+pairs?\b/i);
    if (rangeMatch) {
      quantity = Math.max(1, Math.min(20, parseInt(rangeMatch[2], 10)));
    } else if (singleMatch) {
      quantity = Math.max(1, Math.min(20, parseInt(singleMatch[1], 10)));
    } else if (inlinePairMatch) {
      quantity = Math.max(1, Math.min(20, parseInt(inlinePairMatch[1], 10)));
    } else if (lower.includes("socks")) {
      quantity = 4;
    } else if (lower.includes("shirt") || lower.includes("top") || lower.includes("t-shirt") || lower.includes("kurta") || lower.includes("garment") || lower.includes("onesie")) {
      quantity = 3;
    } else if (lower.includes("trouser") || lower.includes("pant") || lower.includes("short") || lower.includes("extra changes") || lower.includes("thermal")) {
      quantity = 2;
    }

    // Estimate realistic weight per unit in kg
    let unitWeightKg = 0.25;
    if (lower.includes("down jacket") || lower.includes("winter parka")) {
      unitWeightKg = 0.85;
    } else if (lower.includes("stroller") || lower.includes("carrier")) {
      unitWeightKg = 2.2;
    } else if (lower.includes("boots")) {
      unitWeightKg = 0.85;
    } else if (lower.includes("sneakers") || lower.includes("walking shoes") || lower.includes("loafers")) {
      unitWeightKg = 0.65;
    } else if (lower.includes("pullover") || lower.includes("cardigan") || lower.includes("jacket") || lower.includes("fleece")) {
      unitWeightKg = lower.includes("rain shell") ? 0.28 : 0.45;
    } else if (lower.includes("sandals") || lower.includes("flip-flops") || lower.includes("flats") || lower.includes("juttis")) {
      unitWeightKg = 0.35;
    } else if (lower.includes("trouser") || lower.includes("pant") || lower.includes("jeans") || lower.includes("chinos") || lower.includes("saree") || lower.includes("mundu") || lower.includes("dhoti")) {
      unitWeightKg = 0.38;
    } else if (lower.includes("umbrella")) {
      unitWeightKg = 0.32;
    } else if (lower.includes("socks")) {
      unitWeightKg = 0.06;
    } else if (lower.includes("sunglasses") || lower.includes("lip balm")) {
      unitWeightKg = 0.05;
    } else if (lower.includes("scarf") || lower.includes("stole") || lower.includes("wrap") || lower.includes("hat") || lower.includes("beanie") || lower.includes("bonnet") || lower.includes("gloves")) {
      unitWeightKg = 0.14;
    } else if (category === "clothing") {
      unitWeightKg = 0.22;
    } else if (category === "footwear") {
      unitWeightKg = 0.50;
    } else if (category === "weatherGear") {
      unitWeightKg = 0.25;
    } else if (category === "toiletries") {
      unitWeightKg = unit === "bottles" ? 0.18 : 0.10;
    }

    return {
      quantity: quantity,
      unit: unit,
      unitWeightKg: roundWeightKg(unitWeightKg)
    };
  }

  function buildInteractivePackingItems(destKey, monthNumber, travellerGroup, dataModule) {
    const base = getPackingChecklist(destKey, monthNumber, travellerGroup, dataModule);
    const items = [];
    const cats = ["clothing", "footwear", "weatherGear", "toiletries"];
    cats.forEach(cat => {
      const list = Array.isArray(base[cat]) ? base[cat] : [];
      list.forEach((label, idx) => {
        const defaults = inferPackingDefaults(label, cat);
        items.push({
          id: `pack-${cat}-${idx}`,
          category: cat,
          name: String(label || "").trim(),
          quantity: defaults.quantity,
          unit: defaults.unit,
          unitWeightKg: defaults.unitWeightKg,
          packed: false,
          isCustom: false
        });
      });
    });
    return items;
  }

  function calculateItemWeightKg(item) {
    if (!item || typeof item !== "object") return 0;
    const qty = Math.max(0, Number(item.quantity) || 0);
    const unitW = Math.max(0, Number(item.unitWeightKg) || 0);
    const centigrams = Math.round(qty * unitW * 100);
    return Math.round(centigrams) / 100;
  }

  function calculatePackingSummary(items) {
    const list = Array.isArray(items) ? items : [];
    const byCategory = {
      clothing: { count: 0, packed: 0, weightKg: 0 },
      footwear: { count: 0, packed: 0, weightKg: 0 },
      weatherGear: { count: 0, packed: 0, weightKg: 0 },
      toiletries: { count: 0, packed: 0, weightKg: 0 }
    };
    let totalItems = 0;
    let packedItems = 0;
    let totalQuantity = 0;
    let totalCentigrams = 0;
    let packedCentigrams = 0;

    list.forEach(item => {
      if (!item || typeof item !== "object") return;
      const cat = PACKING_CATEGORY_META[item.category] ? item.category : "clothing";
      const qty = Math.max(0, Number(item.quantity) || 0);
      const itemCg = Math.round(qty * Math.max(0, Number(item.unitWeightKg) || 0) * 100);
      totalItems += 1;
      totalQuantity += qty;
      totalCentigrams += itemCg;
      byCategory[cat].count += 1;
      byCategory[cat].weightKg = Math.round((byCategory[cat].weightKg * 100 + itemCg)) / 100;
      if (item.packed) {
        packedItems += 1;
        packedCentigrams += itemCg;
        byCategory[cat].packed += 1;
      }
    });

    return {
      totalItems: totalItems,
      packedItems: packedItems,
      totalQuantity: Math.round(totalQuantity * 100) / 100,
      totalWeightKg: totalCentigrams / 100,
      packedWeightKg: packedCentigrams / 100,
      byCategory: byCategory
    };
  }

  function getPackingTripKey(destKey, monthNumber, travellerGroup) {
    const dest = normalizeDestination(destKey);
    const m = normalizeMonth(monthNumber);
    const grp = travellerGroup || {};
    const adults = grp.adults !== undefined ? parseInt(grp.adults, 10) : 2;
    const children = grp.children !== undefined ? parseInt(grp.children, 10) : 0;
    const infants = grp.infants !== undefined ? parseInt(grp.infants, 10) : 0;
    return `${dest}_m${m}_a${Number.isFinite(adults) ? adults : 2}_c${Number.isFinite(children) ? children : 0}_i${Number.isFinite(infants) ? infants : 0}`;
  }

  function sanitizePackingItems(rawList) {
    if (!Array.isArray(rawList)) return [];
    const cleaned = [];
    rawList.forEach((raw, idx) => {
      if (!raw || typeof raw !== "object") return;
      const name = String(raw.name || "").trim();
      if (!name) return;
      const category = PACKING_CATEGORY_META[raw.category] ? raw.category : "clothing";
      const qtyNum = Number(raw.quantity);
      const quantity = Number.isFinite(qtyNum) ? Math.max(0, Math.min(99, Math.round(qtyNum))) : 1;
      const unitStr = String(raw.unit || "pieces").trim() || "pieces";
      const weightNum = Number(raw.unitWeightKg);
      const unitWeightKg = Number.isFinite(weightNum) ? Math.max(0, Math.min(50, roundWeightKg(weightNum))) : 0.25;
      cleaned.push({
        id: String(raw.id || `pack-${category}-${idx}-${Date.now()}`),
        category: category,
        name: name.slice(0, 140),
        quantity: quantity,
        unit: unitStr.slice(0, 24),
        unitWeightKg: unitWeightKg,
        packed: Boolean(raw.packed),
        isCustom: Boolean(raw.isCustom)
      });
    });
    return cleaned;
  }

  function readPackingStoreMap() {
    if (typeof window === "undefined" || !window.localStorage) return {};
    try {
      const raw = window.localStorage.getItem(PACKING_STORAGE_KEY);
      if (!raw) return {};
      const parsed = JSON.parse(raw);
      return parsed && typeof parsed === "object" && !Array.isArray(parsed) ? parsed : {};
    } catch (e) {
      return {};
    }
  }

  function writePackingStoreMap(map) {
    if (typeof window === "undefined" || !window.localStorage) return false;
    try {
      window.localStorage.setItem(PACKING_STORAGE_KEY, JSON.stringify(map));
      return true;
    } catch (e) {
      return false;
    }
  }

  function loadPackingChecklistState(tripKey, defaultItems) {
    const key = String(tripKey || "default");
    const map = readPackingStoreMap();
    if (Array.isArray(map[key])) {
      return sanitizePackingItems(map[key]);
    }
    return sanitizePackingItems(defaultItems);
  }

  function savePackingChecklistState(tripKey, items) {
    const key = String(tripKey || "default");
    const sanitized = sanitizePackingItems(items);
    const map = readPackingStoreMap();
    map[key] = sanitized;
    return writePackingStoreMap(map);
  }

  function resetPackingChecklistState(tripKey) {
    const key = String(tripKey || "default");
    const map = readPackingStoreMap();
    if (Object.prototype.hasOwnProperty.call(map, key)) {
      delete map[key];
      return writePackingStoreMap(map);
    }
    return true;
  }

  function escapePackingHTML(str) {
    return String(str || "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  /**
   * Shared Interactive UI Controller for Destination & Climate Packing Checklist.
   * Used cleanly by both standalone outfit.js and Trip Planner planner.js.
   */
  function mountInteractivePackingChecklist(options) {
    if (typeof document === "undefined") return null;
    const opts = options || {};
    const gridEl = typeof opts.gridEl === "string" ? document.querySelector(opts.gridEl) : opts.gridEl;
    if (!gridEl) return null;

    let toolbarEl = typeof opts.toolbarEl === "string" ? document.querySelector(opts.toolbarEl) : opts.toolbarEl;
    if (!toolbarEl) {
      toolbarEl = gridEl.previousElementSibling && gridEl.previousElementSibling.classList.contains("packing-toolbar-wrap")
        ? gridEl.previousElementSibling
        : document.createElement("div");
      if (!toolbarEl.parentNode) {
        toolbarEl.className = "packing-toolbar-wrap";
        gridEl.parentNode.insertBefore(toolbarEl, gridEl);
      }
    }

    const idPrefix = String(opts.idPrefix || "pack-");
    const tripKey = opts.tripKey || getPackingTripKey(opts.destKey, opts.monthNumber, opts.travellerGroup);
    const defaultItems = buildInteractivePackingItems(opts.destKey, opts.monthNumber, opts.travellerGroup, opts.dataModule);

    let items = Array.isArray(opts.initialItemsOverride) && opts.initialItemsOverride.length > 0
      ? sanitizePackingItems(opts.initialItemsOverride)
      : loadPackingChecklistState(tripKey, defaultItems);

    if (!items || items.length === 0) {
      items = sanitizePackingItems(defaultItems);
    }

    let editingId = null;
    let isAddFormOpen = Boolean(opts.startAddOpen);

    function notifyChange() {
      savePackingChecklistState(tripKey, items);
      if (typeof opts.onChange === "function") {
        opts.onChange(items.slice(), tripKey);
      }
    }

    function updateLiveWeightsAndSummary() {
      const summary = calculatePackingSummary(items);
      const packedEl = toolbarEl.querySelector('[data-role="summary-packed"]');
      const totalWtEl = toolbarEl.querySelector('[data-role="summary-total-weight"]');
      const packedWtEl = toolbarEl.querySelector('[data-role="summary-packed-weight"]');
      const totalQtyEl = toolbarEl.querySelector('[data-role="summary-total-qty"]');
      if (packedEl) packedEl.textContent = `${summary.packedItems} / ${summary.totalItems}`;
      if (totalQtyEl) totalQtyEl.textContent = String(summary.totalQuantity);
      if (totalWtEl) totalWtEl.textContent = `${summary.totalWeightKg.toFixed(2)} kg`;
      if (packedWtEl) packedWtEl.textContent = `${summary.packedWeightKg.toFixed(2)} kg`;

      Object.keys(summary.byCategory).forEach(catKey => {
        const badge = gridEl.querySelector(`[data-cat-weight="${catKey}"]`);
        const countBadge = gridEl.querySelector(`[data-cat-count="${catKey}"]`);
        if (badge) badge.textContent = `${summary.byCategory[catKey].weightKg.toFixed(2)} kg`;
        if (countBadge) countBadge.textContent = String(summary.byCategory[catKey].count);
      });
    }

    function renderToolbar() {
      const summary = calculatePackingSummary(items);
      toolbarEl.innerHTML = `
        <div class="packing-summary-bar" data-trip-key="${escapePackingHTML(tripKey)}">
          <div class="packing-metrics-group">
            <div class="packing-metric-pill">
              <span class="pm-label">Packed Items</span>
              <strong class="pm-val" data-role="summary-packed">${summary.packedItems} / ${summary.totalItems}</strong>
            </div>
            <div class="packing-metric-pill">
              <span class="pm-label">Total Units</span>
              <strong class="pm-val" data-role="summary-total-qty">${summary.totalQuantity}</strong>
            </div>
            <div class="packing-metric-pill">
              <span class="pm-label">Packed Weight</span>
              <strong class="pm-val" data-role="summary-packed-weight">${summary.packedWeightKg.toFixed(2)} kg</strong>
            </div>
            <div class="packing-metric-pill is-primary">
              <span class="pm-label">Total Luggage Weight</span>
              <strong class="pm-val" data-role="summary-total-weight">${summary.totalWeightKg.toFixed(2)} kg</strong>
            </div>
          </div>
          <div class="packing-toolbar-actions">
            <button type="button" class="packing-btn-add-toggle" data-action="toggle-add-form" aria-expanded="${isAddFormOpen ? "true" : "false"}">
              ${isAddFormOpen ? "− Hide Custom Item Form" : "+ Add Custom Item"}
            </button>
            <button type="button" class="packing-btn-reset" data-action="reset-defaults" title="Restore climate & destination defaults">
              ↺ Reset Default
            </button>
          </div>
        </div>
        <form class="packing-add-form" data-role="add-item-form" ${isAddFormOpen ? "" : "hidden"}>
          <div class="packing-add-field packing-add-name">
            <label for="${escapePackingHTML(idPrefix)}add-name">Item Name</label>
            <input type="text" id="${escapePackingHTML(idPrefix)}add-name" data-field="name" placeholder="e.g. Quick-dry T-shirts, Power Bank, Adapter..." maxlength="120" required>
          </div>
          <div class="packing-add-field">
            <label for="${escapePackingHTML(idPrefix)}add-cat">Category</label>
            <select id="${escapePackingHTML(idPrefix)}add-cat" data-field="category">
              <option value="clothing">👕 Clothing</option>
              <option value="footwear">👟 Footwear</option>
              <option value="weatherGear">🎒 Weather Gear &amp; Tech</option>
              <option value="toiletries">🧴 Toiletries &amp; Care</option>
            </select>
          </div>
          <div class="packing-add-field packing-add-num">
            <label for="${escapePackingHTML(idPrefix)}add-qty">Qty</label>
            <input type="number" id="${escapePackingHTML(idPrefix)}add-qty" data-field="quantity" value="1" min="1" max="99" step="1">
          </div>
          <div class="packing-add-field">
            <label for="${escapePackingHTML(idPrefix)}add-unit">Unit</label>
            <select id="${escapePackingHTML(idPrefix)}add-unit" data-field="unit">
              ${PACKING_UNITS.map(u => `<option value="${u}">${u}</option>`).join("")}
              <option value="__custom__">Custom unit...</option>
            </select>
            <input type="text" class="packing-custom-unit-input" data-field="customUnit" placeholder="e.g. packs" maxlength="20" hidden>
          </div>
          <div class="packing-add-field packing-add-num">
            <label for="${escapePackingHTML(idPrefix)}add-wt">Unit Wt (kg)</label>
            <input type="number" id="${escapePackingHTML(idPrefix)}add-wt" data-field="unitWeightKg" value="0.25" min="0" max="50" step="0.05">
          </div>
          <div class="packing-add-submit">
            <button type="submit" class="packing-btn-submit">Add Item</button>
          </div>
        </form>
      `;
    }

    function renderUnitSelectHtml(currentUnit) {
      const normalized = String(currentUnit || "pieces").trim();
      const isStandard = PACKING_UNITS.includes(normalized);
      return `
        <select class="packing-unit-select" data-role="unit-select" aria-label="Item unit">
          ${PACKING_UNITS.map(u => `<option value="${u}" ${normalized === u ? "selected" : ""}>${u}</option>`).join("")}
          ${!isStandard ? `<option value="${escapePackingHTML(normalized)}" selected>${escapePackingHTML(normalized)}</option>` : ""}
          <option value="__custom__">+ custom</option>
        </select>
      `;
    }

    function renderGrid() {
      const summary = calculatePackingSummary(items);
      const cats = ["clothing", "footwear", "weatherGear", "toiletries"];
      gridEl.innerHTML = cats.map(catKey => {
        const meta = PACKING_CATEGORY_META[catKey];
        const catItems = items.filter(it => it.category === catKey);
        const catSum = summary.byCategory[catKey];
        return `
          <div class="packing-category-col" data-category="${catKey}">
            <div class="packing-col-head">
              <h5>${meta.icon} ${meta.label} (<span data-cat-count="${catKey}">${catItems.length}</span>)</h5>
              <span class="packing-cat-wt-badge" data-cat-weight="${catKey}">${catSum.weightKg.toFixed(2)} kg</span>
            </div>
            <ul class="packing-items-list">
              ${catItems.length === 0 ? `<li class="packing-empty-cat">No items in this category yet.</li>` : ""}
              ${catItems.map((item, idx) => {
                const rowWt = calculateItemWeightKg(item);
                const inputId = `${idPrefix}${catKey}-${idx}`;
                const isEditing = editingId === item.id;
                return `
                  <li class="packing-item-card ${item.packed ? "is-packed" : ""} ${item.isCustom ? "is-custom" : ""}" data-item-id="${escapePackingHTML(item.id)}">
                    <div class="packing-item-top">
                      <label class="packing-item-label" for="${escapePackingHTML(inputId)}">
                        <input type="checkbox" id="${escapePackingHTML(inputId)}" data-action="toggle-packed" ${item.packed ? "checked" : ""}>
                        <span class="packing-item-name">${escapePackingHTML(item.name)}</span>
                        ${item.isCustom ? `<span class="packing-custom-badge">Custom</span>` : ""}
                      </label>
                      <div class="packing-item-row-actions">
                        <button type="button" class="packing-icon-btn" data-action="edit-item" title="Edit item name & category" aria-label="Edit ${escapePackingHTML(item.name)}">✏️</button>
                        <button type="button" class="packing-icon-btn is-danger" data-action="remove-item" title="Remove item" aria-label="Remove ${escapePackingHTML(item.name)}">✕</button>
                      </div>
                    </div>
                    ${isEditing ? `
                      <div class="packing-inline-edit-box">
                        <input type="text" class="packing-edit-name-input" data-field="editName" value="${escapePackingHTML(item.name)}" maxlength="120" aria-label="Edit item name">
                        <div class="packing-edit-subrow">
                          <select class="packing-edit-cat-select" data-field="editCategory" aria-label="Edit category">
                            <option value="clothing" ${item.category === "clothing" ? "selected" : ""}>👕 Clothing</option>
                            <option value="footwear" ${item.category === "footwear" ? "selected" : ""}>👟 Footwear</option>
                            <option value="weatherGear" ${item.category === "weatherGear" ? "selected" : ""}>🎒 Weather Gear</option>
                            <option value="toiletries" ${item.category === "toiletries" ? "selected" : ""}>🧴 Toiletries</option>
                          </select>
                          <button type="button" class="packing-save-edit-btn" data-action="save-edit">Save</button>
                          <button type="button" class="packing-cancel-edit-btn" data-action="cancel-edit">Cancel</button>
                        </div>
                      </div>
                    ` : ""}
                    <div class="packing-item-controls">
                      <div class="packing-qty-stepper" aria-label="Quantity controls">
                        <button type="button" class="packing-qty-btn" data-action="qty-dec" aria-label="Decrease quantity">−</button>
                        <input type="number" class="packing-qty-input" data-role="qty-input" value="${item.quantity}" min="0" max="99" step="1" aria-label="Quantity for ${escapePackingHTML(item.name)}">
                        <button type="button" class="packing-qty-btn" data-action="qty-inc" aria-label="Increase quantity">+</button>
                      </div>
                      ${renderUnitSelectHtml(item.unit)}
                      <input type="text" class="packing-inline-custom-unit" data-role="inline-custom-unit" placeholder="custom unit" maxlength="20" hidden aria-label="Custom unit name">
                      <span class="packing-wt-calc">
                        &times; <input type="number" class="packing-unit-wt-input" data-role="unit-wt-input" value="${item.unitWeightKg}" min="0" max="50" step="0.05" aria-label="Unit weight kg"> kg
                        = <strong class="packing-item-total-wt" data-role="item-weight">${rowWt.toFixed(2)} kg</strong>
                      </span>
                    </div>
                  </li>
                `;
              }).join("")}
            </ul>
          </div>
        `;
      }).join("");
    }

    function fullRender() {
      renderToolbar();
      renderGrid();
    }

    // Event bindings (rebound cleanly per mount using delegation without leaks)
    toolbarEl.onclick = function (e) {
      const btn = e.target.closest("[data-action]");
      if (!btn) return;
      const action = btn.getAttribute("data-action");
      if (action === "toggle-add-form") {
        isAddFormOpen = !isAddFormOpen;
        const form = toolbarEl.querySelector('[data-role="add-item-form"]');
        if (form) form.hidden = !isAddFormOpen;
        btn.setAttribute("aria-expanded", isAddFormOpen ? "true" : "false");
        btn.textContent = isAddFormOpen ? "− Hide Custom Item Form" : "+ Add Custom Item";
        if (isAddFormOpen && form) {
          const nameInput = form.querySelector('[data-field="name"]');
          if (nameInput) nameInput.focus();
        }
      } else if (action === "reset-defaults") {
        resetPackingChecklistState(tripKey);
        items = sanitizePackingItems(buildInteractivePackingItems(opts.destKey, opts.monthNumber, opts.travellerGroup, opts.dataModule));
        editingId = null;
        fullRender();
        notifyChange();
      }
    };

    toolbarEl.onchange = function (e) {
      if (e.target && e.target.getAttribute("data-field") === "unit") {
        const form = toolbarEl.querySelector('[data-role="add-item-form"]');
        const customInput = form ? form.querySelector('[data-field="customUnit"]') : null;
        if (customInput) {
          const isCustom = e.target.value === "__custom__";
          customInput.hidden = !isCustom;
          if (isCustom) customInput.focus();
        }
      }
    };

    toolbarEl.onsubmit = function (e) {
      const form = e.target.closest('[data-role="add-item-form"]');
      if (!form) return;
      e.preventDefault();
      const nameVal = (form.querySelector('[data-field="name"]').value || "").trim();
      if (!nameVal) return;
      const catVal = form.querySelector('[data-field="category"]').value || "clothing";
      const qtyVal = Math.max(1, Math.min(99, parseInt(form.querySelector('[data-field="quantity"]').value, 10) || 1));
      const unitSelectVal = form.querySelector('[data-field="unit"]').value;
      const customUnitVal = (form.querySelector('[data-field="customUnit"]').value || "").trim();
      const unitVal = unitSelectVal === "__custom__" ? (customUnitVal || "pieces") : unitSelectVal;
      const wtVal = roundWeightKg(Math.max(0, Math.min(50, parseFloat(form.querySelector('[data-field="unitWeightKg"]').value) || 0)));

      items.push({
        id: `pack-custom-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        category: PACKING_CATEGORY_META[catVal] ? catVal : "clothing",
        name: nameVal.slice(0, 140),
        quantity: qtyVal,
        unit: unitVal.slice(0, 24),
        unitWeightKg: wtVal,
        packed: false,
        isCustom: true
      });
      fullRender();
      notifyChange();
      const nameInput = toolbarEl.querySelector('[data-field="name"]');
      if (nameInput) nameInput.focus();
    };

    gridEl.onclick = function (e) {
      const actionEl = e.target.closest("[data-action]");
      if (!actionEl) return;
      const card = actionEl.closest("[data-item-id]");
      if (!card) return;
      const itemId = card.getAttribute("data-item-id");
      const idx = items.findIndex(it => it.id === itemId);
      if (idx === -1) return;
      const item = items[idx];
      const action = actionEl.getAttribute("data-action");

      if (action === "qty-inc" || action === "qty-dec") {
        const delta = action === "qty-inc" ? 1 : -1;
        item.quantity = Math.max(0, Math.min(99, (Number(item.quantity) || 0) + delta));
        const qtyInput = card.querySelector('[data-role="qty-input"]');
        if (qtyInput) qtyInput.value = String(item.quantity);
        const itemWtEl = card.querySelector('[data-role="item-weight"]');
        if (itemWtEl) itemWtEl.textContent = `${calculateItemWeightKg(item).toFixed(2)} kg`;
        updateLiveWeightsAndSummary();
        notifyChange();
      } else if (action === "remove-item") {
        items.splice(idx, 1);
        if (editingId === itemId) editingId = null;
        fullRender();
        notifyChange();
      } else if (action === "edit-item") {
        editingId = editingId === itemId ? null : itemId;
        fullRender();
        const editInput = gridEl.querySelector(`[data-item-id="${CSS.escape(itemId)}"] [data-field="editName"]`);
        if (editInput) editInput.focus();
      } else if (action === "cancel-edit") {
        editingId = null;
        fullRender();
      } else if (action === "save-edit") {
        const nameInput = card.querySelector('[data-field="editName"]');
        const catSelect = card.querySelector('[data-field="editCategory"]');
        const newName = nameInput ? nameInput.value.trim() : "";
        if (newName) {
          item.name = newName.slice(0, 140);
          if (catSelect && PACKING_CATEGORY_META[catSelect.value]) {
            item.category = catSelect.value;
          }
        }
        editingId = null;
        fullRender();
        notifyChange();
      }
    };

    gridEl.onchange = function (e) {
      const target = e.target;
      if (!target) return;
      const card = target.closest("[data-item-id]");
      if (!card) return;
      const itemId = card.getAttribute("data-item-id");
      const item = items.find(it => it.id === itemId);
      if (!item) return;

      const action = target.getAttribute("data-action");
      const role = target.getAttribute("data-role");
      if (action === "toggle-packed") {
        item.packed = Boolean(target.checked);
        card.classList.toggle("is-packed", item.packed);
        updateLiveWeightsAndSummary();
        notifyChange();
      } else if (role === "unit-select") {
        const inlineUnitEl = card.querySelector('[data-role="inline-custom-unit"]');
        if (target.value === "__custom__") {
          if (inlineUnitEl) {
            inlineUnitEl.hidden = false;
            inlineUnitEl.value = "";
            inlineUnitEl.focus();
          }
        } else {
          if (inlineUnitEl) inlineUnitEl.hidden = true;
          item.unit = target.value;
          notifyChange();
        }
      } else if (role === "inline-custom-unit") {
        const clean = String(target.value || "").trim().slice(0, 24);
        if (clean) {
          item.unit = clean;
          fullRender();
          notifyChange();
        }
      }
    };

    gridEl.oninput = function (e) {
      const target = e.target;
      if (!target) return;
      const card = target.closest("[data-item-id]");
      if (!card) return;
      const item = items.find(it => it.id === card.getAttribute("data-item-id"));
      if (!item) return;

      const role = target.getAttribute("data-role");
      if (role === "qty-input") {
        const val = parseFloat(target.value);
        item.quantity = Number.isFinite(val) ? Math.max(0, Math.min(99, Math.round(val))) : 0;
        const itemWtEl = card.querySelector('[data-role="item-weight"]');
        if (itemWtEl) itemWtEl.textContent = `${calculateItemWeightKg(item).toFixed(2)} kg`;
        updateLiveWeightsAndSummary();
        notifyChange();
      } else if (role === "unit-wt-input") {
        const val = parseFloat(target.value);
        item.unitWeightKg = Number.isFinite(val) ? roundWeightKg(Math.max(0, Math.min(50, val))) : 0;
        const itemWtEl = card.querySelector('[data-role="item-weight"]');
        if (itemWtEl) itemWtEl.textContent = `${calculateItemWeightKg(item).toFixed(2)} kg`;
        updateLiveWeightsAndSummary();
        notifyChange();
      }
    };

    gridEl.onkeydown = function (e) {
      if (!e.target) return;
      if (e.target.getAttribute("data-field") === "editName") {
        if (e.key === "Enter") {
          e.preventDefault();
          const saveBtn = e.target.closest(".packing-inline-edit-box")
            ? e.target.closest(".packing-inline-edit-box").querySelector('[data-action="save-edit"]')
            : null;
          if (saveBtn) saveBtn.click();
        } else if (e.key === "Escape") {
          e.preventDefault();
          editingId = null;
          fullRender();
        }
      } else if (e.target.getAttribute("data-role") === "inline-custom-unit" && e.key === "Enter") {
        e.preventDefault();
        e.target.blur();
      }
    };

    fullRender();

    return {
      getTripKey: () => tripKey,
      getItems: () => items.map(it => Object.assign({}, it)),
      getSummary: () => calculatePackingSummary(items),
      setItems: newItems => {
        items = sanitizePackingItems(newItems);
        fullRender();
        notifyChange();
      },
      resetDefaults: () => {
        resetPackingChecklistState(tripKey);
        items = sanitizePackingItems(buildInteractivePackingItems(opts.destKey, opts.monthNumber, opts.travellerGroup, opts.dataModule));
        fullRender();
        notifyChange();
      }
    };
  }

  /**
   * Main Engine Method: Generate complete outfit recommendation dossier
   */
  function generateOutfitRecommendations(options) {
    const opts = options || {};
    const data = opts.data || defaultData;
    const dest = normalizeDestination(opts.destination);
    const m = normalizeMonth(opts.month);

    if (!data || !data.DESTINATION_PROFILES || !data.DESTINATION_PROFILES[dest]) {
      throw new Error(`Unable to generate outfit recommendation: destination '${opts.destination}' is not configured.`);
    }

    const profile = data.DESTINATION_PROFILES[dest];
    const climate = getClimateProfile(dest, m, data);
    const seasonKey = climate.seasonKey;

    // Resolve seasonal outfit breakdown (safe fallback to winter if missing)
    const seasonalOutfit =
      (profile.seasonalOutfits && profile.seasonalOutfits[seasonKey])
        ? profile.seasonalOutfits[seasonKey]
        : (profile.seasonalOutfits && profile.seasonalOutfits.winter)
          ? profile.seasonalOutfits.winter
          : {
              tagline: "Comfortable Breathable Travel Attire",
              upper: "Breathable cotton or linen shirts, light jacket.",
              lower: "Comfortable trousers or chinos.",
              footwear: "Cushioned walking sneakers.",
              accessories: "Sunglasses, lightweight scarf.",
              weatherProtection: "SPF 50 Sunscreen.",
              reasoning: "Selected based on destination baseline climate."
            };

    const attireRules = getAttireRules(dest, data);
    const curatedImages = getCuratedImages(dest, seasonKey, data);
    const packingChecklist = getPackingChecklist(dest, m, {
      adults: opts.adults,
      children: opts.children,
      infants: opts.infants
    }, data);

    const coupleData = profile.couples || {
      palette: "Coordinated neutrals and soft pastels.",
      dayWear: "Breezy coordinated cottons/linens.",
      eveningWear: "Smart casual evening wear.",
      tip: "Coordinate tones rather than wearing matching prints."
    };

    const swatches = PALETTE_SWATCH_MAP[dest] || [
      { name: "Cream Linen", hex: "#FAF0E6", textDark: true },
      { name: "Warm Khaki", hex: "#C3B091", textDark: true },
      { name: "Slate Grey", hex: "#708090", textDark: false },
      { name: "Navy Blue", hex: "#000080", textDark: false }
    ];

    const familyData = profile.family || {
      adults: "Comfortable cottons, dark-neutral shorts/pants, walking sneakers.",
      kids: "Breathable quick-dry tees, elastic-waist shorts, velcro sandals.",
      infants: "Light muslin rompers, sun hat, sensitive sunscreen."
    };

    const sources = (data && data.RESEARCH_SOURCES) ? data.RESEARCH_SOURCES : {
      meteorological: "India Meteorological Department (IMD) 1991–2020 Climatological Normals",
      cultural: "Official State Tourism Boards & Shrine Management Trust Protocols"
    };

    return {
      destination: {
        id: dest,
        name: profile.name,
        region: profile.region,
        climateZone: profile.climateZone
      },
      month: {
        number: m,
        name: climate.monthName,
        seasonKey: seasonKey,
        seasonLabel: climate.seasonLabel
      },
      climate: climate,
      seasonalOutfit: seasonalOutfit,
      attireRules: attireRules,
      coupleStyling: {
        palette: coupleData.palette,
        dayWear: coupleData.dayWear,
        eveningWear: coupleData.eveningWear,
        tip: coupleData.tip,
        swatches: swatches
      },
      familyStyling: familyData,
      packingChecklist: packingChecklist,
      curatedImages: curatedImages,
      researchSources: sources
    };
  }

  /**
   * Phase 5: Day-Wise Outfit Planner
   * Maps specific itinerary activity slots to practical, contextual daily outfits.
   */
  function generateDayWiseOutfitPlan(itineraryDays, destKey, monthNumber, travellerGroup, dataModule) {
    const data = dataModule || defaultData;
    const dest = normalizeDestination(destKey);
    const m = normalizeMonth(monthNumber);
    const climate = getClimateProfile(dest, m, data);
    const rules = getAttireRules(dest, data);

    const daysInput = Array.isArray(itineraryDays) ? itineraryDays : [];
    const count = Math.max(1, daysInput.length || 5);
    const plan = [];

    for (let i = 0; i < count; i++) {
      const dayNum = i + 1;
      const rawDay = daysInput[i] || {};
      const morning = rawDay.morning || {};
      const afternoon = rawDay.afternoon || {};
      const evening = rawDay.evening || {};

      const combinedText = [
        rawDay.themeTitle || "",
        morning.title || "", morning.desc || "", morning.category || "",
        afternoon.title || "", afternoon.desc || "", afternoon.category || "",
        evening.title || "", evening.desc || "", evening.category || ""
      ].join(" ").toLowerCase();

      // Activity detection heuristics
      const isSpiritual =
        combinedText.includes("temple") ||
        combinedText.includes("ghat") ||
        combinedText.includes("aarti") ||
        combinedText.includes("church") ||
        combinedText.includes("cathedral") ||
        combinedText.includes("mosque") ||
        combinedText.includes("masjid") ||
        combinedText.includes("gurdwara") ||
        combinedText.includes("monastery") ||
        combinedText.includes("spiritual") ||
        combinedText.includes("sanctum");

      const isTrekOrAdventure =
        combinedText.includes("trek") ||
        combinedText.includes("hike") ||
        combinedText.includes("pass") ||
        combinedText.includes("peak") ||
        combinedText.includes("valley") ||
        combinedText.includes("adventure") ||
        combinedText.includes("falls") ||
        combinedText.includes("waterfall") ||
        combinedText.includes("snow") ||
        combinedText.includes("cave") ||
        combinedText.includes("nature immersion");

      const isWaterOrBeach =
        combinedText.includes("beach") ||
        combinedText.includes("cruise") ||
        combinedText.includes("boat") ||
        combinedText.includes("shikara") ||
        combinedText.includes("backwater") ||
        combinedText.includes("lake") ||
        combinedText.includes("water sports");

      const isHeritageOrPalace =
        combinedText.includes("fort") ||
        combinedText.includes("palace") ||
        combinedText.includes("museum") ||
        combinedText.includes("monument") ||
        combinedText.includes("heritage") ||
        combinedText.includes("bazaar") ||
        combinedText.includes("market");

      let dayTitle = rawDay.themeTitle || `Day ${dayNum}: Sightseeing & Exploration`;
      let daytimeTop = "";
      let daytimeBottom = "";
      let daytimeFootwear = "";
      let eveningAttire = "";
      const flags = [];
      let reasoning = "";

      // Synthesize Daytime Ensembles based on Activity + Climate
      if (isSpiritual) {
        flags.push("🕌 Temple / Sacred Site Protocol");
        if (dest === "kerala") {
          daytimeTop = "Pure white or cream cotton shirt / kurti (bare chest or angavastram for men inside traditional sanctums)";
          daytimeBottom = "Traditional cotton Mundu / Kasavu wrap or modest ankle-length skirt (strictly no shorts or denim)";
          daytimeFootwear = "Easy slip-on sandals or leather-free slides (must be deposited at the temple counter)";
        } else if (dest === "varanasi") {
          daytimeTop = "Modest full-sleeve cotton/khadi kurta or tunic covering shoulders and chest";
          daytimeBottom = "Loose cotton pyjama trousers, linen pants, or salwar (strictly below knees)";
          daytimeFootwear = "Slip-on loafers or secure slide sandals; carry clean cotton socks for hot afternoon ghat flagstones";
        } else if (dest === "delhi" || dest === "chandigarh") {
          daytimeTop = "Modest cotton shirt or kurta; mandatory cotton scarf / stole for head covering (Gurdwara/Mosque)";
          daytimeBottom = "Long cotton trousers, chinos, or maxi skirts (knees fully covered)";
          daytimeFootwear = "Slip-on shoes (removed at entrance; wash hands and feet before entering)";
        } else {
          daytimeTop = "Modest breathable cotton kurta or high-neck top covering shoulders";
          daytimeBottom = "Full-length linen trousers, chinos, or maxi skirt (no shorts or mini-dresses)";
          daytimeFootwear = "Slip-on sandals or easily removable loafers; carry spare cotton socks";
        }
        reasoning = "Visiting active sacred spaces requires strict modesty (covered shoulders and knees) and frequent shoe removal.";
      } else if (isTrekOrAdventure) {
        flags.push("🥾 Outdoor Trail & Adventure Fit");
        if (climate.tempMin <= 5) {
          daytimeTop = "Merino wool thermal base layer + breathable fleece zip-up + windproof insulated outer shell";
          daytimeBottom = "Thermal-lined abrasion-resistant trekking pants with stretch";
          daytimeFootwear = "High-ankle waterproof hiking boots with Vibram rubber tread and cushioned wool socks";
        } else {
          daytimeTop = "Moisture-wicking athletic tee or UPF 50+ long-sleeve hiking shirt";
          daytimeBottom = "Quick-dry cargo pants or lightweight stretch trekking trousers";
          daytimeFootwear = "Sturdy trail sneakers or walking boots with deep rubber lug grip";
        }
        reasoning = "Mountain trails and uneven paths demand durable, moisture-wicking fabrics and supportive high-traction footwear.";
      } else if (isWaterOrBeach) {
        flags.push("🌊 Coastal & Water Activity Attire");
        daytimeTop = "Breathable linen shirt, breezy cotton tunic, or UPF 50+ rashguard for swimming";
        daytimeBottom = "Quick-dry boardshorts or linen drawstring culottes/shorts";
        daytimeFootwear = "Waterproof slide sandals, boat shoes, or neoprene water shoes for rocky tide pools";
        reasoning = "Water activities and coastal walks require salt-water resistant, quick-drying fabrics with sun defense.";
      } else if (isHeritageOrPalace) {
        flags.push("🏰 Heritage Forts & Monument Walking");
        daytimeTop = "Crisp, photo-ready cotton button-down or block-printed Sanganeri/Khadi tunic";
        daytimeBottom = "Tailored lightweight chinos, dark cotton trousers, or breathable midi skirt";
        daytimeFootwear = "Cushioned memory-foam walking sneakers (essential for climbing steep stone ramps & cobbled fort courtyards)";
        reasoning = "Expansive historic forts and royal palaces involve 8,000–12,000 steps across uneven stone courtyards.";
      } else {
        // General sightseeing & leisure
        daytimeTop = "Breathable cotton polo, relaxed linen button-down, or soft modal t-shirt";
        daytimeBottom = "Tailored chinos, comfortable stretch jeans, or flowy culottes";
        daytimeFootwear = "Comfortable city walking sneakers or cushioned loafers";
        reasoning = "A balanced smart-casual outfit suitable for city viewpoints, local cafes, and orientation strolls.";
      }

      // Evening Transition styling based on climate
      if (climate.tempMin <= 5) {
        eveningAttire = "Alpine Evening: Add heavy duck-down jacket, thermal neck gaiter, woollen beanie, and insulated gloves. Sunset temperature drops below 2°C.";
        flags.push("❄️ Evening Freeze Protection");
      } else if (climate.tempMin < 15) {
        eveningAttire = "Crisp Evening Chill: Layer with a fine-knit merino pullover, corduroy overshirt, or tailored tweed blazer. Temperatures cool to 10°C–14°C.";
      } else if (climate.rainfallMm >= 100) {
        eveningAttire = "Rainy Dusk: Keep packable hooded rain shell handy; choose dark trousers to mask street water splatters.";
      } else {
        eveningAttire = "Balmy Sunset & Dinner: Transition to a relaxed linen evening shirt, tailored trousers, or elegant sundress with a light woven wrap for AC restaurants.";
      }

      plan.push({
        dayNumber: dayNum,
        dayTitle: dayTitle,
        morningActivity: morning.title || "Morning Exploration",
        afternoonActivity: afternoon.title || "Afternoon Highlights",
        eveningActivity: evening.title || "Evening Sunset & Dining",
        daytimeAttire: {
          upper: daytimeTop,
          lower: daytimeBottom,
          footwear: daytimeFootwear
        },
        eveningAttire: eveningAttire,
        specialFlags: flags,
        reasoning: reasoning
      });
    }

    return plan;
  }

  /**
   * Phase 6: Generate Print-Optimized HTML Guide
   */
  function generatePrintableGuideHTML(outfitData, dayWisePlan, tripMetadata) {
    const d = outfitData;
    const meta = tripMetadata || {};
    const days = dayWisePlan || [];

    const swatchesHtml = (d.coupleStyling && d.coupleStyling.swatches)
      ? d.coupleStyling.swatches
          .map(
            s => `<span class="guide-swatch" style="background:${s.hex}; color:${s.textDark ? '#1a1a1a' : '#ffffff'};" title="${s.name}">${s.name}</span>`
          )
          .join(" ")
      : "";

    const imagesHtml = (d.curatedImages && d.curatedImages.length > 0)
      ? d.curatedImages
          .map(
            img => `
            <div class="guide-image-card">
              <img src="${img.imageUrl}" alt="${img.title}" class="guide-look-img" crossorigin="anonymous">
              <div class="guide-image-meta">
                <strong>${img.title}</strong>
                <p class="guide-img-attr">${img.attributionText} &bull; <em>${img.licenseName}</em></p>
              </div>
            </div>`
          )
          .join("")
      : "";

    const daysHtml = days
      .map(
        day => `
        <div class="guide-day-row">
          <div class="guide-day-header">
            <h4>${day.dayTitle}</h4>
            <span class="guide-day-badge">${day.specialFlags.join(" &bull; ") || "Sightseeing"}</span>
          </div>
          <div class="guide-day-body">
            <p><strong>☀️ Daytime Attire:</strong> ${day.daytimeAttire.upper} with ${day.daytimeAttire.lower}.</p>
            <p><strong>👟 Footwear:</strong> ${day.daytimeAttire.footwear}.</p>
            <p><strong>🌙 Evening Attire:</strong> ${day.eveningAttire}</p>
            <p class="guide-day-note"><em>Why this outfit:</em> ${day.reasoning}</p>
          </div>
        </div>`
      )
      .join("");

    let checklistHtml = "";
    if (Array.isArray(meta.packingItems) && meta.packingItems.length > 0) {
      const summary = calculatePackingSummary(meta.packingItems);
      const cats = ["clothing", "footwear", "weatherGear", "toiletries"];
      checklistHtml = `
        <p class="guide-packing-summary"><strong>Total Estimated Luggage Weight:</strong> ${summary.totalWeightKg.toFixed(2)} kg &bull; <strong>Packed:</strong> ${summary.packedItems}/${summary.totalItems} items (${summary.packedWeightKg.toFixed(2)} kg packed)</p>
        <div class="guide-checklist-grid">
          ${cats.map(catKey => {
            const cMeta = PACKING_CATEGORY_META[catKey];
            const catItems = meta.packingItems.filter(it => it.category === catKey);
            return `
              <div class="guide-check-col">
                <h5>${cMeta.icon} ${cMeta.label} (${catItems.length})</h5>
                <ul>${catItems.map(it => `<li>${it.packed ? "✓ " : ""}${it.name} &mdash; <strong>${it.quantity} ${it.unit}</strong> (${calculateItemWeightKg(it).toFixed(2)} kg)</li>`).join("")}</ul>
              </div>
            `;
          }).join("")}
        </div>
      `;
    } else {
      checklistHtml = `
      <div class="guide-checklist-grid">
        <div class="guide-check-col">
          <h5>👕 Clothing (${d.packingChecklist.clothing.length})</h5>
          <ul>${d.packingChecklist.clothing.map(c => `<li>${c}</li>`).join("")}</ul>
        </div>
        <div class="guide-check-col">
          <h5>👟 Footwear (${d.packingChecklist.footwear.length})</h5>
          <ul>${d.packingChecklist.footwear.map(f => `<li>${f}</li>`).join("")}</ul>
        </div>
        <div class="guide-check-col">
          <h5>🎒 Weather Gear &amp; Tech</h5>
          <ul>${d.packingChecklist.weatherGear.map(w => `<li>${w}</li>`).join("")}</ul>
        </div>
        <div class="guide-check-col">
          <h5>🧴 Toiletries &amp; Sun/Bug Care</h5>
          <ul>${d.packingChecklist.toiletries.map(t => `<li>${t}</li>`).join("")}</ul>
        </div>
      </div>
    `;
    }

    return `
      <div class="wanderindia-print-guide" id="wanderindia-print-guide">
        <div class="guide-header">
          <div class="guide-brand">
            <span class="guide-logo">W</span>
            <div>
              <h2>WanderIndia &bull; Smart Destination Outfit Guide</h2>
              <p>Personalized Wardrobe, Climate Normals &amp; Cultural Etiquette Dossier</p>
            </div>
          </div>
          <div class="guide-meta-box">
            <p><strong>Destination:</strong> ${d.destination.name} (${d.destination.region})</p>
            <p><strong>Travel Month:</strong> ${d.month.name} (${d.month.seasonLabel})</p>
            <p><strong>Travellers:</strong> ${meta.travellersSummary || "Adults & Children"}</p>
            <p><strong>Generated:</strong> ${new Date().toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</p>
          </div>
        </div>

        <section class="guide-section">
          <h3>1. Climatological Overview &amp; Weather Advisory (IMD 1991–2020 Normals)</h3>
          <div class="guide-climate-strip">
            <div class="metric"><span>Temperature Range</span><strong>${d.climate.tempRangeStr}</strong></div>
            <div class="metric"><span>Monthly Rainfall</span><strong>${d.climate.rainfallStr}</strong></div>
            <div class="metric"><span>Average Humidity</span><strong>${d.climate.humidityStr}</strong></div>
            <div class="metric"><span>Seasonal Condition</span><strong>${d.climate.condition}</strong></div>
          </div>
          <div class="guide-advisory-box">
            ${d.climate.advisories.map(a => `<p class="advisory-line">⚠️ ${a}</p>`).join("")}
          </div>
        </section>

        <section class="guide-section">
          <h3>2. Official Cultural &amp; Temple Attire Guidelines</h3>
          <div class="guide-rules-list">
            ${d.attireRules.raw.map(r => `<p class="rule-item">🏛️ ${r}</p>`).join("")}
          </div>
        </section>

        <section class="guide-section">
          <h3>3. Seasonal Lookbook &amp; Style Personas</h3>
          <p class="section-tagline"><strong>${d.seasonalOutfit.tagline}</strong></p>
          <div class="guide-lookbook-strip">
            ${imagesHtml}
          </div>
          <div class="guide-personas-row">
            <div class="guide-persona-card">
              <h4>👫 Couple Styling &amp; Harmonious Palette</h4>
              <p class="palette-title">${d.coupleStyling.palette}</p>
              <div class="swatches-wrap">${swatchesHtml}</div>
              <p><strong>Day:</strong> ${d.coupleStyling.dayWear}</p>
              <p><strong>Evening:</strong> ${d.coupleStyling.eveningWear}</p>
              <p class="tip-callout"><em>Styling Tip:</em> ${d.coupleStyling.tip}</p>
            </div>
            <div class="guide-persona-card">
              <h4>👨‍👩‍👧‍👦 Family &amp; Children Practicality</h4>
              <p><strong>Adults:</strong> ${d.familyStyling.adults}</p>
              <p><strong>Kids:</strong> ${d.familyStyling.kids}</p>
              <p><strong>Infants:</strong> ${d.familyStyling.infants}</p>
            </div>
          </div>
        </section>

        <section class="guide-section page-break-before">
          <h3>4. Day-Wise Activity-Matched Outfit Plan</h3>
          <div class="guide-days-timeline">
            ${daysHtml}
          </div>
        </section>

        <section class="guide-section">
          <h3>5. Smart Destination Packing Checklist</h3>
          ${checklistHtml}
        </section>

        <footer class="guide-footer">
          <p><strong>Data &amp; Research Provenance:</strong> Meteorological data sourced from India Meteorological Department (IMD) 1991–2020 Climatological Tables. Cultural dress codes verified against state tourism bodies and temple trust charters. Images licensed under Unsplash License for editorial use.</p>
          <p class="guide-copy">&copy; WanderIndia 2026 &bull; Explore Responsibly &bull; Respect Local Culture</p>
        </footer>
      </div>
    `;
  }

  // Public API
  const WANDERINDIA_OUTFIT_ENGINE = {
    resolveSeason: resolveSeason,
    getClimateProfile: getClimateProfile,
    getAttireRules: getAttireRules,
    getCuratedImages: getCuratedImages,
    getPackingChecklist: getPackingChecklist,
    PACKING_STORAGE_KEY: PACKING_STORAGE_KEY,
    PACKING_UNITS: PACKING_UNITS,
    PACKING_CATEGORY_META: PACKING_CATEGORY_META,
    buildInteractivePackingItems: buildInteractivePackingItems,
    calculateItemWeightKg: calculateItemWeightKg,
    calculatePackingSummary: calculatePackingSummary,
    getPackingTripKey: getPackingTripKey,
    sanitizePackingItems: sanitizePackingItems,
    loadPackingChecklistState: loadPackingChecklistState,
    savePackingChecklistState: savePackingChecklistState,
    resetPackingChecklistState: resetPackingChecklistState,
    mountInteractivePackingChecklist: mountInteractivePackingChecklist,
    generateOutfitRecommendations: generateOutfitRecommendations,
    generateDayWiseOutfitPlan: generateDayWiseOutfitPlan,
    generatePrintableGuideHTML: generatePrintableGuideHTML,
    PALETTE_SWATCH_MAP: PALETTE_SWATCH_MAP
  };

  // Browser global export
  if (typeof window !== "undefined") {
    window.WANDERINDIA_OUTFIT_ENGINE = WANDERINDIA_OUTFIT_ENGINE;
  }

  // Node.js CommonJS export for automated testing
  if (typeof module !== "undefined" && module.exports) {
    module.exports = WANDERINDIA_OUTFIT_ENGINE;
  }
})();
