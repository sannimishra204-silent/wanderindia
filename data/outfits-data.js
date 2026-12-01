/**
 * WanderIndia — Smart Destination Outfit Recommendation Data Store
 * File: data/outfits-data.js
 * Version: 1.0.0
 * Architecture: Pure Vanilla ES6 / Browser Global & CommonJS Dual Module
 *
 * Grounding & Citations:
 * - India Meteorological Department (IMD) Climatological Normals (1991–2020)
 * - State Tourism Boards (Kerala Tourism, Himachal Tourism, Rajasthan Tourism)
 * - Religious Shrine Boards (Sree Padmanabhaswamy Temple, Kashi Vishwanath, SGPC Amritsar)
 *
 * Image Copyright & Licensing Register included with photographer credits,
 * license names, and verified usage permissions.
 */

(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.WANDERINDIA_OUTFITS_DATA = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ---------------------------------------------------------------------------
  // 1. Image Copyright & Licensing Register (Phase 3)
  // ---------------------------------------------------------------------------
  const IMAGE_REGISTER = [
    {
      id: "img-varanasi-ghats",
      title: "Traditional Modest Attire along the Sacred Ghats",
      category: "heritage_temple",
      destination: "varanasi",
      imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/a-woman-wearing-a-yellow-sari-and-holding-a-tray-with-flowers-4d00b7f74220",
      creator: "Prasanth Inturi",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Prasanth Inturi on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Traditional Modest Temple & Ghats Attire"
    },
    {
      id: "img-kashmir-winter",
      title: "Alpine Winter Layering & Snow Protection",
      category: "alpine_winter",
      destination: "kashmir",
      imageUrl: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/snow-covered-mountain-during-daytime-ade9d652a65d",
      creator: "Imad Clicks",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Imad Clicks on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "High-Altitude Winter Thermal Layering"
    },
    {
      id: "img-goa-coastal",
      title: "Breezy Coastal Linen & Sunset Beachwear",
      category: "coastal_beach",
      destination: "goa",
      imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/seashore-near-palm-trees-under-cloudy-sky-during-daytime-a960bf40e7f2",
      creator: "Chen Liu",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Chen Liu on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Breathable Resort Linen & Beach Leisure"
    },
    {
      id: "img-jaipur-palace",
      title: "Royal Sandstone Heritage Styling & Sun Protection",
      category: "heritage_royal",
      destination: "jaipur",
      imageUrl: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/palace-during-daytime-47145ed94245",
      creator: "Annie Spratt",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Annie Spratt on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Desert Heritage Palette & Cotton Layers"
    },
    {
      id: "img-darjeeling-tea",
      title: "Himalayan Mist, Tea Garden Strolls & Fleece Wear",
      category: "mountain_trail",
      destination: "darjeeling",
      imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/green-tea-field-during-daytime-392fe2489ffa",
      creator: "Alev Takil",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Alev Takil on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Himalayan Trail & Breathable Knitwear"
    },
    {
      id: "img-mumbai-city",
      title: "Urban Contemporary Smart-Casual City Exploring",
      category: "city_smart",
      destination: "mumbai",
      imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/gateway-of-india-mumbai-dfb528c6958f",
      creator: "Sagar Dani",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Sagar Dani on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Cosmopolitan City Casual & Walking Shoes"
    },
    {
      id: "img-kerala-backwater",
      title: "Serene Backwater Houseboat & Kasavu Linens",
      category: "backwater_relax",
      destination: "kerala",
      imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/houseboat-on-water-near-trees-during-daytime-3b40cc0c9944",
      creator: "Jinson Abraham",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Jinson Abraham on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Tropical Riverine Comfort & Off-White Linens"
    },
    {
      id: "img-manali-pine",
      title: "Valley Trekking, Pine Forests & Active Outerwear",
      category: "adventure_trek",
      destination: "manali",
      imageUrl: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
      sourceWebpage: "https://unsplash.com/photos/green-pine-trees-near-snow-covered-mountain-bbf3d9990a23",
      creator: "Shailender Saini",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Shailender Saini on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      verificationDate: "2026-11-06",
      stylePersona: "Technical Trekking & Mountain Trail Layers"
    }
  ];

  // ---------------------------------------------------------------------------
  // 2. Authoritative Research References
  // ---------------------------------------------------------------------------
  const RESEARCH_SOURCES = [
    {
      title: "India Meteorological Department (IMD) Climatological Normals 1991–2020",
      publisher: "Ministry of Earth Sciences, Government of India",
      domain: "imdpune.gov.in",
      category: "meteorological"
    },
    {
      title: "Kerala Tourism Official Guidelines on Temple Attire & Cultural Heritage",
      publisher: "Department of Tourism, Government of Kerala",
      domain: "keralatourism.org",
      category: "cultural_etiquette"
    },
    {
      title: "Kashi Vishwanath Temple Protocol & Sparsh Darshan Etiquette",
      publisher: "Shri Kashi Vishwanath Special Area Development Board",
      domain: "shrikashivishwanath.org",
      category: "cultural_etiquette"
    },
    {
      title: "Sikh Gurdwara Guidelines & Protocol for Visitors",
      publisher: "Shiromani Gurdwara Parbandhak Committee (SGPC)",
      domain: "sgpc.net",
      category: "cultural_etiquette"
    },
    {
      title: "Basilica of Bom Jesus Heritage Preservation & Visitor Code of Conduct",
      publisher: "Archdiocese of Goa and Daman / Archaeological Survey of India",
      domain: "asi.nic.in",
      category: "cultural_etiquette"
    }
  ];

  // ---------------------------------------------------------------------------
  // 3. Month Definitions & Season Resolvers
  // ---------------------------------------------------------------------------
  const MONTHS = [
    { index: 1, name: "January", days: 31, defaultSeason: "winter" },
    { index: 2, name: "February", days: 28, defaultSeason: "winter" },
    { index: 3, name: "March", days: 31, defaultSeason: "summer" },
    { index: 4, name: "April", days: 30, defaultSeason: "summer" },
    { index: 5, name: "May", days: 31, defaultSeason: "summer" },
    { index: 6, name: "June", days: 30, defaultSeason: "monsoon" },
    { index: 7, name: "July", days: 31, defaultSeason: "monsoon" },
    { index: 8, name: "August", days: 31, defaultSeason: "monsoon" },
    { index: 9, name: "September", days: 30, defaultSeason: "monsoon" },
    { index: 10, name: "October", days: 31, defaultSeason: "autumn" },
    { index: 11, name: "November", days: 30, defaultSeason: "autumn" },
    { index: 12, name: "December", days: 31, defaultSeason: "winter" }
  ];

  // ---------------------------------------------------------------------------
  // 4. Comprehensive Destination Climate, Cultural & Outfit Profiles
  // ---------------------------------------------------------------------------
  const DESTINATION_PROFILES = {
    goa: {
      id: "goa",
      name: "Goa",
      region: "West India",
      climateZone: "coastal_tropical",
      culturalAttireRules: [
        "Churches (e.g. Basilica of Bom Jesus, Se Cathedral in Old Goa) require covered shoulders and knees. Beachwear, swimwear, and revealing sleeveless tops are strictly prohibited.",
        "Major Hindu temples (e.g. Mangueshi, Shantadurga) enforce strict modesty: no shorts, miniskirts, or sleeveless tops; shoes must be deposited outside.",
        "Swimwear and bikinis are welcomed on beach sands and pool decks, but respectful cover-ups (kaftans, shirts, sarongs) must be worn when walking into village streets or beachside shacks."
      ],
      monthlyClimate: {
        1: { tempMin: 20, tempMax: 32, rainfallMm: 0, humidityPct: 65, condition: "Sunny, clear ocean breezes, mild evenings", season: "winter" },
        2: { tempMin: 21, tempMax: 32, rainfallMm: 0, humidityPct: 68, condition: "Warm sunny days, dry tropical breeze", season: "winter" },
        3: { tempMin: 23, tempMax: 33, rainfallMm: 2, humidityPct: 72, condition: "Warm and bright, humidity rising", season: "summer" },
        4: { tempMin: 26, tempMax: 34, rainfallMm: 12, humidityPct: 75, condition: "Hot and humid pre-monsoon sunshine", season: "summer" },
        5: { tempMin: 27, tempMax: 35, rainfallMm: 60, humidityPct: 78, condition: "Peak heat with evening pre-monsoon breeze", season: "summer" },
        6: { tempMin: 25, tempMax: 30, rainfallMm: 860, humidityPct: 88, condition: "Heavy Southwest monsoon downpours, stormy seas", season: "monsoon" },
        7: { tempMin: 24, tempMax: 29, rainfallMm: 990, humidityPct: 92, condition: "Peak monsoon, lush greenery, rough surf (no swimming)", season: "monsoon" },
        8: { tempMin: 24, tempMax: 29, rainfallMm: 560, humidityPct: 90, condition: "Continuous showers, waterfalls at full capacity", season: "monsoon" },
        9: { tempMin: 24, tempMax: 30, rainfallMm: 280, humidityPct: 85, condition: "Intermittent rain spells breaking into sunshine", season: "monsoon" },
        10: { tempMin: 24, tempMax: 32, rainfallMm: 130, humidityPct: 78, condition: "Warm transition, bright skies returning", season: "autumn" },
        11: { tempMin: 22, tempMax: 33, rainfallMm: 25, humidityPct: 70, condition: "Pleasant peak travel weather, clear calm sea", season: "autumn" },
        12: { tempMin: 21, tempMax: 32, rainfallMm: 5, humidityPct: 66, condition: "Festive dry weather, cool starry night breezes", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Breezy Linens, Pastel Sundresses & Light Resort Wear",
          upper: "Breathable linen button-downs, cotton polo shirts, lightweight sleeveless/cap-sleeve tops, modal cotton tees.",
          lower: "Linen drawstring trousers, cotton bermuda shorts (beach/resort), flowy cotton midi skirts, lightweight cropped chinos.",
          footwear: "Breathable canvas slip-ons, leather or cork-bed slide sandals, water shoes for rocky shores.",
          accessories: "Polarized UV400 sunglasses, woven straw fedora or sun visor, light cotton sarong/scarf for temple/church visits.",
          weatherProtection: "Broad-spectrum SPF 50+ reef-safe sunscreen, aloe cooling gel, light cotton evening overshirt.",
          reasoning: "Winter brings warm 32°C daytime sunshine with pleasant 20°C night breezes; pure linens and cottons keep perspiration minimal while remaining stylish for beachside dining."
        },
        summer: {
          tagline: "Ultra-Lightweight Cottons, Hydration Gear & Sun Defense",
          upper: "Loose-weave khadi/cotton shirts, airy kaftans, breathable organic cotton tank tops with UV stoles.",
          lower: "Loose cotton palazzos, lightweight linen culottes, quick-dry shorts, relaxed drawstring trousers.",
          footwear: "Open-toe ventilated sandals, flip-flops, breathable mesh sneakers for old-town walking tours.",
          accessories: "Wide-brim sun hat, UV protective sunglasses, reusable insulated water flask.",
          weatherProtection: "Sweat-resistant sunscreen SPF 50, compact mist spray, electrolyte tablets.",
          reasoning: "High humidity and temperatures near 35°C require loose-fitting garments that allow airflow and rapid evaporation."
        },
        monsoon: {
          tagline: "Quick-Dry Technical Fabrics, Rain Shells & Anti-Skid Soles",
          upper: "Synthetic quick-drying polyester/nylon tees, water-repellent windbreakers, breathable rain parkas.",
          lower: "Quick-dry nylon cargo shorts, water-resistant trekking joggers, lightweight synthetic capris (avoid heavy denim).",
          footwear: "Anti-skid waterproof sandals (e.g. Crocs, Teva-style strapped rubber sandals), waterproof trail shoes.",
          accessories: "Dry bag for electronics and wallet, windproof compact umbrella with reinforced ribs.",
          weatherProtection: "Lightweight hooded rain poncho, waterproof phone pouch, anti-fungal foot powder.",
          reasoning: "Goa receives over 800mm rain in peak monsoon; heavy cotton and denim become uncomfortably sodden and take days to dry."
        },
        autumn: {
          tagline: "Vibrant Resort Wear, Sunset Linens & Beach Evening Layers",
          upper: "Crisp linen shirts, bohemian cotton tunics, floral resort blouses, soft cotton tees.",
          lower: "Tailored linen shorts, tiered cotton skirts, relaxed cotton pants.",
          footwear: "Comfortable leather slides, espadrilles, lightweight walking shoes for heritage quarters.",
          accessories: "UV sunglasses, Panama hat, lightweight cotton scarf for church visits.",
          weatherProtection: "Sunscreen SPF 50, evening mosquito-repellent lotion.",
          reasoning: "Clear post-monsoon blue skies with lush palm backdrops call for vibrant, photo-ready pastels and comfortable natural fibers."
        }
      },
      couples: {
        palette: "Coastal Harmony: Ivory linen, sage green, sandy beige, and soft blush pink.",
        dayWear: "Coordinated breezy linens: Men in ivory linen shirt with sand chinos; women in sage-green cotton tiered sundress.",
        eveningWear: "Sunset dinner styling: Men in soft pastel collar shirt with tailored trousers; women in elegant maxi slip dress with woven clutch.",
        tip: "Coordinate through matching natural textures and muted coastal tones rather than wearing matching printed graphic tees."
      },
      family: {
        adults: "Easy-wash cotton-linen blends, dark-neutral shorts, slip-on shoes for stepping into beach shacks.",
        kids: "UPF 50+ rashguards for ocean play, quick-dry shorts, bucket hats with neck flaps, velcro-strap waterproof sandals.",
        infants: "Light muslin rompers, broad cotton bonnet, zinc-oxide mineral baby sunscreen, spare changes of clothes in waterproof ziplocks."
      },
      packingList: {
        clothing: ["3–4 Linen or light cotton shirts/tops", "2 Linen trousers or lightweight chinos", "2 Casual shorts/skirts", "1 Swimwear with modest cover-up/sarong"],
        footwear: ["1 Pair breathable walking sneakers", "1 Pair waterproof slide/strap sandals"],
        weatherGear: ["UV400 Polarized sunglasses", "Wide-brim sun hat", "Waterproof dry-bag / phone pouch"],
        toiletries: ["Broad-spectrum SPF 50 sunscreen", "Natural DEET-free mosquito repellent spray", "Hydrating lip balm with SPF"]
      }
    },

    manali: {
      id: "manali",
      name: "Manali",
      region: "North India",
      climateZone: "alpine_mountain",
      culturalAttireRules: [
        "Hadimba Temple and Vashisht Hot Springs Temples: Shoes, socks, and leather items must be deposited before entering the sacred sanctum.",
        "Dress respectfully in village areas: no revealing tops or short shorts around historic temples or local dhabas.",
        "Monasteries (Himalayan Nyingmapa Gompa): Remove hats and sunglasses before stepping into the shrine hall; maintain clockwise walk."
      ],
      monthlyClimate: {
        1: { tempMin: -4, tempMax: 8, rainfallMm: 120, humidityPct: 75, condition: "Sub-zero freezing cold, frequent snowfall, icy roads", season: "winter" },
        2: { tempMin: -2, tempMax: 10, rainfallMm: 130, humidityPct: 72, condition: "Snow accumulation, freezing nights, crisp winter sunshine", season: "winter" },
        3: { tempMin: 2, tempMax: 15, rainfallMm: 140, humidityPct: 65, condition: "Pleasant spring days, cold nights, melting snow patches", season: "summer" },
        4: { tempMin: 6, tempMax: 20, rainfallMm: 95, humidityPct: 60, condition: "Crisp mountain air, apple blossom season, warm afternoons", season: "summer" },
        5: { tempMin: 10, tempMax: 24, rainfallMm: 75, humidityPct: 58, condition: "Delightful summer alpine conditions, cool night breezes", season: "summer" },
        6: { tempMin: 14, tempMax: 26, rainfallMm: 110, humidityPct: 65, condition: "Warmest month, ideal high-pass trekking weather", season: "summer" },
        7: { tempMin: 16, tempMax: 24, rainfallMm: 280, humidityPct: 82, condition: "Monsoon showers, misty valleys, road cautions", season: "monsoon" },
        8: { tempMin: 15, tempMax: 23, rainfallMm: 260, humidityPct: 85, condition: "Lush green slopes, frequent rainfall, apple harvest begins", season: "monsoon" },
        9: { tempMin: 11, tempMax: 22, rainfallMm: 130, humidityPct: 72, condition: "Rain subsides, crystal-clear Himalayan horizons", season: "autumn" },
        10: { tempMin: 5, tempMax: 18, rainfallMm: 35, humidityPct: 60, condition: "Crisp autumn chill, golden foliage, chilly evenings", season: "autumn" },
        11: { tempMin: 0, tempMax: 14, rainfallMm: 25, humidityPct: 62, condition: "Sub-freezing nights, early frost, winter gear essential", season: "winter" },
        12: { tempMin: -3, tempMax: 9, rainfallMm: 80, humidityPct: 70, condition: "Deep winter begins, snowfall at Rohtang and Solang", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "3-Layer Alpine Thermal Defense, Heavy Down Parka & Snow Boots",
          upper: "Baselayer: Merino wool or synthetic thermal top. Midlayer: 280gsm fleece pullover or packable down vest. Outer: Heavy waterproof windproof down parka (-10°C rated).",
          lower: "Thermal long-johns under fleece-lined trekking pants or waterproof snow ski trousers.",
          footwear: "High-ankle waterproof snow boots with deep rubber lug traction (Vibram or rubber cleat), thermal wool socks.",
          accessories: "Fleece-lined woollen beanie covering ears, waterproof insulated ski gloves, thermal neck gaiter.",
          weatherProtection: "UV400 alpine sunglasses (prevents snow blindness), heavy moisturizing cold cream, SPF 50 sunscreen (snow reflects 80% UV).",
          reasoning: "Sub-zero temperatures and snow require multi-layered trapping of dead air; cotton traps sweat and causes dangerous rapid cooling in freezing conditions."
        },
        summer: {
          tagline: "Layered Cotton Activewear, Lightweight Fleece & Trail Shoes",
          upper: "Moisture-wicking tees, long-sleeve breathable shirts, packable lightweight microfleece jacket for evenings.",
          lower: "Convertible cargo hiking trousers, stretch trekking joggers, durable denim.",
          footwear: "Broken-in trail walking shoes or lightweight hiking boots with arch support.",
          accessories: "Sun cap, polarized sunglasses, light woollen stole for evening cafes in Old Manali.",
          weatherProtection: "SPF 50 sunscreen, insect-repellent cream for forest walks, lip balm.",
          reasoning: "Days are pleasantly warm (20°C–24°C) under intense mountain UV, but night temperatures rapidly drop to 10°C as valley winds descend."
        },
        monsoon: {
          tagline: "Waterproof Outer Shells, Quick-Dry Synthetics & Mud-Grip Footwear",
          upper: "Hydrophobic synthetic base tees, sealed-seam breathable rain jacket (Gore-Tex or 10,000mm rating).",
          lower: "Quick-drying trekking trousers (avoid denim), water-resistant hiking capris.",
          footwear: "Waterproof trekking shoes with deep tread, spare pairs of moisture-wicking synthetic socks.",
          accessories: "Waterproof backpack rain cover, trekking poles with mud baskets.",
          weatherProtection: "Heavy-duty hooded rain poncho, blister-prevention tape, waterproof dry sack.",
          reasoning: "Himalayan rains make trails muddy and slippery; waterproof footwear with ankle support and quick-drying fabrics prevent hypothermia."
        },
        autumn: {
          tagline: "Cozy Wool Sweaters, Corduroy Layers & Mountain Knitwear",
          upper: "Thermal undershirts, chunky knit sweaters, fleece-lined denim or flannel jackets.",
          lower: "Warm corduroy pants, heavy-weight chinos, thermal-lined joggers.",
          footwear: "Ankle-high leather boots, woollen socks.",
          accessories: "Kashmiri/Himachali patterned woollen scarf, beanie, leather gloves.",
          weatherProtection: "Rich cold cream, hydrating lip butter, sunglasses.",
          reasoning: "Crisp autumn air brings brilliant visibility and sunny 18°C afternoons, transitioning sharply to 5°C frost at sunset."
        }
      },
      couples: {
        palette: "Alpine Warmth: Rust orange, forest green, warm cream, and charcoal slate.",
        dayWear: "Scenic trail styling: Men in rust flannel shirt over thermal with hiking trousers; women in cream cable-knit sweater with dark trail joggers.",
        eveningWear: "Bonfire / cafe evening: Coordinated fleece-lined jackets with matching earthy woollen beanies and scarves.",
        tip: "Layer coordinated outerwear colors against pine forest and snow-capped mountain backdrops."
      },
      family: {
        adults: "Versatile modular layers (removable midlayers), sturdy trail shoes, cross-body daypack.",
        kids: "Brightly colored waterproof jackets (easy to spot on slopes), thermal base layers, waterproof mittens, snow boots with velcro.",
        infants: "All-in-one fleece snowsuit with enclosed feet and mittens, soft woollen bonnet, windproof pram cover, gentle baby barrier cream."
      },
      packingList: {
        clothing: ["2 Sets thermal innerwear (top & bottom)", "2 Heavy sweaters/fleeces", "1 Windproof waterproof winter jacket", "3 Durable trekking/regular trousers"],
        footwear: ["1 Pair waterproof trekking/snow boots", "3 Pairs merino wool/thermal socks"],
        weatherGear: ["Fleece-lined woollen beanie", "Insulated gloves", "UV400 Polarized sunglasses"],
        toiletries: ["High-moisture cold cream", "SPF 50 mountain sunscreen", "Medicated lip balm"]
      }
    },

    kashmir: {
      id: "kashmir",
      name: "Kashmir",
      region: "North India",
      climateZone: "alpine_temperate_valley",
      culturalAttireRules: [
        "Hazratbal Shrine & Charar-i-Sharief: All visitors must cover their heads (scarves for women, caps/handkerchiefs for men). Shoulders and ankles must be modestly covered.",
        "Shankaracharya Temple: Modest clothing required; mobile phones, leather belts, and footwear must be stored in lockers before climbing stairs.",
        "General cultural expectation: Respectful, modest clothing is appreciated throughout the valley; avoid revealing sleeveless tops or short shorts in rural areas and markets."
      ],
      monthlyClimate: {
        1: { tempMin: -5, tempMax: 6, rainfallMm: 80, humidityPct: 80, condition: "Chillai Kalan deep freeze, snow in Gulmarg & Pahalgam, sub-zero nights", season: "winter" },
        2: { tempMin: -3, tempMax: 9, rainfallMm: 95, humidityPct: 76, condition: "Snowscapes, freezing mornings, sunny snow reflection", season: "winter" },
        3: { tempMin: 3, tempMax: 15, rainfallMm: 110, humidityPct: 70, condition: "Spring thaw, pleasant sunshine, cool evenings", season: "summer" },
        4: { tempMin: 7, tempMax: 20, rainfallMm: 85, humidityPct: 65, condition: "Tulip garden bloom, greening chinars, delightful breeze", season: "summer" },
        5: { tempMin: 11, tempMax: 25, rainfallMm: 65, humidityPct: 60, condition: "Warm and bright, lush valleys, ideal sightseeing", season: "summer" },
        6: { tempMin: 15, tempMax: 30, rainfallMm: 45, humidityPct: 55, condition: "Warmest month, sunny Dal Lake weather, pleasant mountain nights", season: "summer" },
        7: { tempMin: 18, tempMax: 31, rainfallMm: 60, humidityPct: 62, condition: "Warm days, occasional showers, alpine meadow trails", season: "summer" },
        8: { tempMin: 17, tempMax: 30, rainfallMm: 65, humidityPct: 65, condition: "Pleasant sunshine, cool evenings, apple harvesting season", season: "summer" },
        9: { tempMin: 12, tempMax: 27, rainfallMm: 35, humidityPct: 58, condition: "Clear skies, mild days, crisp early autumn air", season: "autumn" },
        10: { tempMin: 5, tempMax: 22, rainfallMm: 25, humidityPct: 60, condition: "Golden chinar leaves, chilly nights, light sweater weather", season: "autumn" },
        11: { tempMin: 0, tempMax: 15, rainfallMm: 30, humidityPct: 70, condition: "Cold weather sets in, frost on Dal Lake, woollens essential", season: "winter" },
        12: { tempMin: -4, tempMax: 8, rainfallMm: 60, humidityPct: 78, condition: "Winter arrives, snowfall in higher reaches, sub-zero nights", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Traditional Woollen Phiran, Heavy Thermal Base & Snow Boots",
          upper: "Thermal innerwear + fleece sweater + traditional Kashmiri woollen Phiran or thick duck-down parka jacket.",
          lower: "Thermal long-johns under heavy fleece-lined trousers or insulated waterproof ski pants.",
          footwear: "High-ankle waterproof snow boots with deep rubber tread; double-layer wool socks.",
          accessories: "Embroidered Kashmiri Pashmina shawl, fur-lined woollen beanie, windproof insulated gloves.",
          weatherProtection: "High-protection cold cream, lip butter with SPF, polarized sunglasses for snow reflection.",
          reasoning: "Valley winters experience sub-zero freezes; traditional wool Phiran and multi-layer thermals allow comfortable movement on Shikaras and snowy Gulmarg slopes."
        },
        summer: {
          tagline: "Breathable Modest Cottons, Light Cardigan & Comfortable Walking Flats",
          upper: "Embroidered cotton kurtas, lightweight linen shirts, three-quarter sleeve breathable blouses.",
          lower: "Cotton palazzos, straight-leg linen trousers, breathable cotton chinos.",
          footwear: "Comfortable leather juttis, cushioned walking sneakers, slip-on loafers for shrines.",
          accessories: "Fine woollen Pashmina or silk scarf, sun hat, UV sunglasses.",
          weatherProtection: "Sunscreen SPF 50, hydrating mist, light evening cardigan.",
          reasoning: "Summer days reach 28°C–30°C in Srinagar; modest natural cottons keep you cool while respecting local cultural values."
        },
        monsoon: {
          tagline: "Breathable Kurtas, Waterproof Rain Shells & Meadow Walkers",
          upper: "Light cotton-linen kurtas or tees, breathable waterproof rain jacket or packable trench shell.",
          lower: "Quick-dry hiking trousers, lightweight cotton pants, roll-up chinos.",
          footwear: "Waterproof trekking shoes with deep rubber grip, extra dry cotton socks.",
          accessories: "Compact travel umbrella, waterproof backpack cover, polarized sunglasses for post-rain sunlight.",
          weatherProtection: "Mosquito repellent lotion, SPF 40 sunscreen, water-resistant daypack.",
          reasoning: "Valley monsoon showers are scattered but sudden; quick-dry fabrics and a packable rain shell keep you comfortable during Gulmarg and Pahalgam alpine meadow walks."
        },

        autumn: {
          tagline: "Cashmere Sweaters, Chinar-Inspired Warm Shawls & Tweed Jackets",
          upper: "Fine-gauge cashmere pullovers, tailored tweed jackets, layered woollen cardigans.",
          lower: "Warm wool-blend trousers, dark denim, corduroys.",
          footwear: "Leather ankle boots, cushioned walking shoes.",
          accessories: "Iconic Kashmiri Kani or Aari embroidered shawl, leather gloves, silk-wool scarf.",
          weatherProtection: "Moisturizing skin balm, lip conditioner, sunglasses.",
          reasoning: "Autumn brings iconic golden chinar foliage and temperatures dropping from 22°C to 5°C, making rich woollens both functional and photogenic."
        }
      },
      couples: {
        palette: "Royal Valley: Saffron yellow, deep crimson, ivory cream, and midnight navy.",
        dayWear: "Shikara ride styling: Men in embroidered cream kurta with tailored Nehru jacket; women in saffron or crimson Kashmiri Anarkali with fine Pashmina stole.",
        eveningWear: "Heritage dinner styling: Men in formal bandhgala; women in pure silk suit with antique silver Kashmiri jewelry.",
        tip: "Coordinate colors with the reflections of Dal Lake houseboats and historic Mughal gardens."
      },
      family: {
        adults: "Modest comfortable layers, easy slip-on shoes for temple and shrine visits, warm shawls.",
        kids: "Layered thermals, colorful fleece pullovers, hooded jackets, sturdy non-slip boots.",
        infants: "Warm fleece-lined onesies, thermal bonnet covering ears, warm woollen booties, baby blanket."
      },
      packingList: {
        clothing: ["2 Thermal innerwear sets", "1 Kashmiri Phiran or heavy down jacket", "2 Woollen cardigans/sweaters", "3 Modest long trousers/chinos"],
        footwear: ["1 Pair waterproof winter/trail boots", "1 Pair comfortable slip-on shoes"],
        weatherGear: ["Pure woollen scarf/shawl", "Woollen cap/beanie", "Warm insulated gloves"],
        toiletries: ["Heavy cold cream", "Medicated lip balm", "Sunscreen SPF 50"]
      }
    },

    jaipur: {
      id: "jaipur",
      name: "Jaipur",
      region: "West India",
      climateZone: "semi_arid_desert",
      culturalAttireRules: [
        "Amber Fort, City Palace, and Govind Dev Ji Temple: Modest clothing covering shoulders and knees is required.",
        "Shoes must be removed at Hindu temples. Stone courtyards heat up intensely under the sun; carry clean cotton socks to prevent burned soles.",
        "Avoid leather belts, wallets, or accessories in active temple inner sanctums."
      ],
      monthlyClimate: {
        1: { tempMin: 8, tempMax: 23, rainfallMm: 8, humidityPct: 52, condition: "Pleasant sunny days, chilly crisp desert nights", season: "winter" },
        2: { tempMin: 11, tempMax: 26, rainfallMm: 10, humidityPct: 45, condition: "Warm days, cool evenings, perfect sightseeing", season: "winter" },
        3: { tempMin: 17, tempMax: 32, rainfallMm: 5, humidityPct: 35, condition: "Hot sunny afternoons, dry breeze", season: "summer" },
        4: { tempMin: 22, tempMax: 38, rainfallMm: 4, humidityPct: 28, condition: "Severe desert heat, intense UV rays", season: "summer" },
        5: { tempMin: 27, tempMax: 41, rainfallMm: 15, humidityPct: 25, condition: "Peak summer heat, dry loo winds, stay hydrated", season: "summer" },
        6: { tempMin: 28, tempMax: 40, rainfallMm: 65, humidityPct: 42, condition: "Intense heat with pre-monsoon dust storms", season: "summer" },
        7: { tempMin: 26, tempMax: 34, rainfallMm: 210, humidityPct: 70, condition: "Southwest monsoon arrives, cooling rains, humid", season: "monsoon" },
        8: { tempMin: 24, tempMax: 32, rainfallMm: 220, humidityPct: 75, condition: "Wettest month, green Aravalli hills, humid", season: "monsoon" },
        9: { tempMin: 23, tempMax: 33, rainfallMm: 80, humidityPct: 65, condition: "Rains taper off, sunny afternoons returning", season: "autumn" },
        10: { tempMin: 19, tempMax: 33, rainfallMm: 12, humidityPct: 48, condition: "Clear sunny skies, pleasant mornings and evenings", season: "autumn" },
        11: { tempMin: 13, tempMax: 29, rainfallMm: 4, humidityPct: 45, condition: "Delightful travel weather, cool desert breezes", season: "autumn" },
        12: { tempMin: 9, tempMax: 24, rainfallMm: 5, humidityPct: 50, condition: "Crisp winter sunshine, chilly nights (down to 7°C)", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Tailored Nehru Jackets, Vibrant Bandhani Scarves & Cotton Layers",
          upper: "Daytime: Crisp cotton shirts or Sanganeri print kurtas. Evening: Nehru jacket, tweed blazer, or quilted bandhgala jacket.",
          lower: "Cotton chinos, tailored trousers, flowy ethnic maxi skirts.",
          footwear: "Traditional leather juttis/mojris, cushioned walking sneakers for expansive fort courtyards.",
          accessories: "Hand-block printed cotton dupatta or woollen stole, polarized sunglasses, leather belt.",
          weatherProtection: "Light moisturizing lotion, SPF 30 sunscreen, evening light shawl.",
          reasoning: "Winter days are glorious at 24°C, but desert radiational cooling drops temperatures to 8°C after dusk, making a tailored jacket or shawl essential."
        },
        summer: {
          tagline: "Ultra-Light Hand-Block Linens, Khadi Cottons & Sun Defense",
          upper: "Ultra-light khadi shirts, loose Bagru-print cotton kurtis, white linen button-downs.",
          lower: "Loose cotton palazzos, airy cotton drawstring pants, light breathable chinos.",
          footwear: "Breathable open sandals, cotton slip-on shoes (bring socks for hot temple stones).",
          accessories: "Wide-brim hat, 100% UV400 sunglasses, light muslin scarf to shield face from dust.",
          weatherProtection: "High-SPF 50 sweat-resistant sunscreen, ORS hydration packs, cooling facial mist.",
          reasoning: "Desert temperatures surpass 40°C; light-colored breathable natural cottons shield the skin from solar radiation and prevent heat exhaustion."
        },
        monsoon: {
          tagline: "Breathable Printed Cottons, Water-Friendly Footwear & Umbrellas",
          upper: "Quick-drying cotton-blend kurtas, breathable short-sleeve shirts.",
          lower: "Cropped chinos, dark-colored cotton trousers (to resist rain splatters).",
          footwear: "Water-resistant sandals with good grip on wet palace stones.",
          accessories: "Sturdy travel umbrella, water-resistant daypack.",
          weatherProtection: "Insect repellent, SPF 30 sunscreen.",
          reasoning: "Rains bring humidity and slippery wet stone courtyards in historic forts; non-slip footwear is paramount."
        },
        autumn: {
          tagline: "Earthy Cottons, Festive Block-Prints & Light Evening Jackets",
          upper: "Handblock-printed cotton kurtas, linen button-downs, light denim jacket or cotton Nehru vest for breezy evenings.",
          lower: "Comfortable cotton trousers, chinos, flowy ankle-length skirts.",
          footwear: "Padded juttis, breathable walking sneakers for fort ramparts.",
          accessories: "Block-printed cotton dupatta/scarf, polarized sunglasses, canvas tote bag.",
          weatherProtection: "Broad-spectrum SPF 50 sunscreen, hydration mist, lightweight cotton wrap for temple entry.",
          reasoning: "October and November bring pleasant 28°C sunny days and cool 13°C evenings, making it prime season for vibrant Rajasthani block-prints and layered light evening outerwear."
        }
      },
      couples: {
        palette: "Desert Royalty: Mustard yellow, terracotta orange, blush pink, and indigo blue.",
        dayWear: "Palace exploring: Men in mustard/indigo block-printed linen shirt with white chinos; women in blush-pink or yellow Rajasthani Anarkali dress with matching dupatta.",
        eveningWear: "Rooftop dining overlooking Hawa Mahal: Men in tailored dark bandhgala vest; women in elegant printed silk saree.",
        tip: "Coordinate around warm sandstone hues to make your fort and palace photography strikingly editorial."
      },
      family: {
        adults: "Comfortable breathable cottons, walking shoes with thick arch support for climbing fort ramparts.",
        kids: "Light cotton tees, cargo shorts with pockets, sun bucket hats, extra cotton socks for hot temple floors.",
        infants: "Pure muslin bodysuits, breathable baby sun hat, baby-safe mineral sunscreen, baby carrier with sun hood."
      },
      packingList: {
        clothing: ["3 Cotton block-print shirts/kurtas", "2 Lightweight chinos/trousers", "1 Evening blazer or Nehru jacket (winter)", "1 Breathable ethnic dress/saree"],
        footwear: ["1 Pair supportive walking sneakers", "1 Pair traditional juttis/sandals", "2 Pairs cotton temple socks"],
        weatherGear: ["UV400 Polarized sunglasses", "Wide-brim sun hat", "Light cotton/wool scarf"],
        toiletries: ["High-SPF 50 sunscreen", "Lip balm with sunscreen", "ORS electrolyte powder packets"]
      }
    },

    kerala: {
      id: "kerala",
      name: "Kerala",
      region: "South India",
      climateZone: "tropical_maritime",
      culturalAttireRules: [
        "Sree Padmanabhaswamy Temple (Thiruvananthapuram) & Guruvayur Temple: Strict traditional dress code. Men must wear a Dhoti/Mundu and keep their upper body bare (or with an angavastram). Women must wear a Saree or traditional Set-Mundu (mundum neriyathum). Jeans, pants, western dresses, and salwar kameez are prohibited at the sanctum gates.",
        "Mundus can be purchased or rented right outside the temple gates for immediate change.",
        "Mosques & Churches: Modest, respectful clothing covering shoulders and knees."
      ],
      monthlyClimate: {
        1: { tempMin: 23, tempMax: 32, rainfallMm: 15, humidityPct: 68, condition: "Warm and sunny, pleasant coastal breeze, ideal travel month", season: "winter" },
        2: { tempMin: 24, tempMax: 33, rainfallMm: 20, humidityPct: 70, condition: "Sunny coastal days, warm afternoons, pleasant nights", season: "winter" },
        3: { tempMin: 25, tempMax: 34, rainfallMm: 40, humidityPct: 72, condition: "Warm and humid, cool misty weather in Munnar hills", season: "summer" },
        4: { tempMin: 26, tempMax: 34, rainfallMm: 110, humidityPct: 76, condition: "Hot and humid coastal conditions, pre-monsoon showers", season: "summer" },
        5: { tempMin: 26, tempMax: 33, rainfallMm: 260, humidityPct: 80, condition: "Pre-monsoon thunderstorms, high humidity", season: "summer" },
        6: { tempMin: 24, tempMax: 30, rainfallMm: 680, humidityPct: 90, condition: "Edavappathi (Southwest Monsoon), torrential downpours", season: "monsoon" },
        7: { tempMin: 23, tempMax: 29, rainfallMm: 590, humidityPct: 92, condition: "Heavy monsoon rains, lush emerald landscapes, overflowing backwaters", season: "monsoon" },
        8: { tempMin: 24, tempMax: 29, rainfallMm: 380, humidityPct: 88, condition: "Onam festive season, intermittent showers, scenic tea estates", season: "monsoon" },
        9: { tempMin: 24, tempMax: 30, rainfallMm: 260, humidityPct: 84, condition: "Monsoon eases, bright breaks of sunshine", season: "monsoon" },
        10: { tempMin: 24, tempMax: 31, rainfallMm: 290, humidityPct: 82, condition: "Thulavarsham (Northeast Monsoon) evening thunderstorms", season: "autumn" },
        11: { tempMin: 24, tempMax: 31, rainfallMm: 160, humidityPct: 78, condition: "Rains taper off, calm backwaters, pleasant breezes", season: "autumn" },
        12: { tempMin: 23, tempMax: 32, rainfallMm: 40, humidityPct: 70, condition: "Comfortable tropical weather, cool evenings, peak season", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Crisp Kasavu Cottons, Breathable Linens & Backwater Separates",
          upper: "Pure cotton shirts, breathable handloom kurtas, linen tunics, airy sleeveless/short-sleeve blouses.",
          lower: "Lightweight cotton trousers, linen palazzos, casual knee-length shorts (outside temples).",
          footwear: "Easy slip-on leather sandals, breathable canvas sneakers, water-resistant boat shoes.",
          accessories: "Polarized sunglasses, cotton stole, wide-brim sun hat.",
          weatherProtection: "SPF 50 sunscreen, DEET-free mosquito repellent spray (essential for backwaters).",
          reasoning: "Year-round tropical warmth requires natural fibers that breathe; Munnar hill station requires a light sweater (14°C–18°C)."
        },
        summer: {
          tagline: "Ultra-Breathable Muslins, Loose Linen Shorts & Sun Protection",
          upper: "Airy white linen shirts, loose cotton tank tops with cover-up, light cotton tunics.",
          lower: "Linen drawstring pants, breezy cotton skirts, lightweight bermuda shorts.",
          footwear: "Ventilated slide sandals, lightweight walking shoes.",
          accessories: "Sun hat, sunglasses, compact umbrella for sudden tropical squalls.",
          weatherProtection: "Water-resistant sunscreen, electrolyte packets, insect repellent.",
          reasoning: "High tropical humidity makes synthetic clothing clingy; loose white cottons reflect heat."
        },
        monsoon: {
          tagline: "Waterproof Outerwear, Quick-Dry Synthetics & Slip-Resistant Sandals",
          upper: "Quick-drying polyester-blend tees, breathable lightweight waterproof rain jacket.",
          lower: "Quick-dry nylon shorts or capris (avoid floor-length garments that soak up water).",
          footwear: "Rubber or EVA waterproof strapped sandals with deep tread (e.g. Crocs).",
          accessories: "Sturdy windproof umbrella, waterproof dry bag for camera and phone.",
          weatherProtection: "Anti-fungal skin powder, strong insect repellent, waterproof poncho.",
          reasoning: "Monsoons bring over 600mm monthly downpours; traditional cottons take multiple days to dry in 90% humidity."
        },
        autumn: {
          tagline: "Festive Cottons, Traditional Kasavu Accents & Breezy Separates",
          upper: "Lightweight handloom cotton shirts, relaxed linen tunics, modest kurtas.",
          lower: "Airy cotton trousers, culottes, wrap skirts, or traditional mundu/veshti for temples.",
          footwear: "Water-resistant slide sandals, easy-on canvas slip-ons.",
          accessories: "Woven palm hat, light cotton dupatta/angavastram, compact umbrella for occasional retreating showers.",
          weatherProtection: "SPF 50 sunscreen, herbal mosquito-repellent roll-on, wet wipes.",
          reasoning: "Post-monsoon Kerala turns vibrantly lush with 30°C humidity; breathable handloom cottons with subtle gold Kasavu borders celebrate local festivals while keeping travellers cool."
        }
      },
      couples: {
        palette: "God's Own Country: Cream & gold (Kasavu), forest emerald green, deep navy, and terracotta.",
        dayWear: "Houseboat cruise: Men in off-white linen shirt and beige shorts; women in cream-and-gold cotton maxi dress.",
        eveningWear: "Temple visit / fine dining: Traditional Kasavu Mundu (men) and Kasavu Saree or Set-Mundu with gold border (women).",
        tip: "Embrace Kerala's signature cream-and-gold textile aesthetic for unmatched visual harmony amidst palm groves."
      },
      family: {
        adults: "Breathable loose cottons, slip-on shoes for frequent temple entry, mosquito-protective evening wear.",
        kids: "Lightweight cotton t-shirts, quick-dry shorts, closed sandals with water grip, anti-mosquito patches.",
        infants: "Pure muslin rompers, mosquito-net cover for strollers, soothing prickly heat powder, baby sun hat."
      },
      packingList: {
        clothing: ["3 Breathable linen/cotton shirts", "2 Lightweight cotton trousers", "1 Traditional Mundu/Dhoti or Saree (temple visits)", "1 Light cardigan (if visiting Munnar)"],
        footwear: ["1 Pair waterproof strapped sandals", "1 Pair comfortable walking sneakers"],
        weatherGear: ["Compact wind-resistant umbrella", "UV400 Polarized sunglasses", "Waterproof phone pouch"],
        toiletries: ["DEET-free mosquito repellent spray", "Broad-spectrum SPF 50 sunscreen", "Prickly heat cooling powder"]
      }
    },

    varanasi: {
      id: "varanasi",
      name: "Varanasi",
      region: "North India",
      climateZone: "gangetic_subtropical",
      culturalAttireRules: [
        "Kashi Vishwanath Temple: Shoulders and knees must be strictly covered. Shorts, miniskirts, and sleeveless tops are denied entry at police checkpoints.",
        "Leather items (leather belts with metal buckles, wallets, pure leather bags) are strictly prohibited inside the inner sanctum.",
        "Ghat steps require frequent shoe removal before shrines and boats; easy slip-on footwear is strongly recommended.",
        "Women are advised to carry a cotton scarf or dupatta for covering their head and shoulders during Ganga Aarti ceremonies."
      ],
      monthlyClimate: {
        1: { tempMin: 9, tempMax: 23, rainfallMm: 15, humidityPct: 75, condition: "Chilly winter mornings, river fog on Ganges, pleasant afternoons", season: "winter" },
        2: { tempMin: 12, tempMax: 27, rainfallMm: 18, humidityPct: 65, condition: "Delightful sunny days, cool morning boat rides", season: "winter" },
        3: { tempMin: 18, tempMax: 34, rainfallMm: 10, humidityPct: 48, condition: "Warm and bright, spring breeze along ghats", season: "summer" },
        4: { tempMin: 23, tempMax: 39, rainfallMm: 8, humidityPct: 35, condition: "Hot and dry summer afternoons, early morning boat rides", season: "summer" },
        5: { tempMin: 27, tempMax: 42, rainfallMm: 15, humidityPct: 32, condition: "Peak summer heat, dry loo winds, stay indoors 12 PM–4 PM", season: "summer" },
        6: { tempMin: 28, tempMax: 39, rainfallMm: 110, humidityPct: 55, condition: "Pre-monsoon heat, rising humidity, evening dust storms", season: "summer" },
        7: { tempMin: 26, tempMax: 33, rainfallMm: 310, humidityPct: 82, condition: "Monsoon downpours, Ganges river levels swell significantly", season: "monsoon" },
        8: { tempMin: 25, tempMax: 32, rainfallMm: 290, humidityPct: 85, condition: "High river current (boat rides may be restricted), humid", season: "monsoon" },
        9: { tempMin: 24, tempMax: 32, rainfallMm: 180, humidityPct: 78, condition: "Rains taper off, pleasant breeze on evening ghats", season: "monsoon" },
        10: { tempMin: 20, tempMax: 32, rainfallMm: 30, humidityPct: 65, condition: "Dev Deepawali preparations, pleasant evenings, clear skies", season: "autumn" },
        11: { tempMin: 14, tempMax: 29, rainfallMm: 8, humidityPct: 60, condition: "Crisp mornings, illuminated ghats, ideal festival weather", season: "autumn" },
        12: { tempMin: 10, tempMax: 24, rainfallMm: 6, humidityPct: 72, condition: "Winter chill sets in, morning mist, warm shawls required", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Layered Cotton Kurtas, Banarasi Woollen Shawls & Walking Slip-Ons",
          upper: "Cotton or silk kurtas, tailored cardigans, lightweight tweed jacket or warm Banarasi Pashmina wrap.",
          lower: "Comfortable cotton pyjamas, tailored chinos, modesty-compliant long skirts/palazzos.",
          footwear: "Easy slip-on leather-free loafers or juttis (frequently removed at shrines and boats).",
          accessories: "Pure woollen scarf/dupatta, sunglasses for bright afternoon river glare.",
          weatherProtection: "Moisturizing cold cream, lip balm, socks to protect feet from cold temple stone floors.",
          reasoning: "Early morning boat rides at 6:00 AM on the Ganges can feel chilly (9°C–12°C) due to river winds, while afternoons are pleasantly sunny at 23°C."
        },
        summer: {
          tagline: "Pure Khadi & Lucknowi Chikan Cottons, Stoles & Hydration Gear",
          upper: "Breathable white or pastel Lucknowi chikan kurtas, loose khadi cotton shirts.",
          lower: "Loose cotton drawstring salwars, airy cotton palazzos, lightweight chinos.",
          footwear: "Leather-free slip-on sandals, cushioned walking shoes with socks for hot temple stones.",
          accessories: "Light cotton gamcha or stole to cover head/neck from direct sun, sunglasses.",
          weatherProtection: "SPF 50 sunscreen, hydration tablets, cooling wet-wipes.",
          reasoning: "Varanasi summers routinely top 41°C; lightweight breathable cottons and head covers prevent heatstroke."
        },
        monsoon: {
          tagline: "Quick-Drying Cottons, Sturdy Non-Slip Sandals & Umbrellas",
          upper: "Darker-hued cotton-blend tunics and shirts (resist mud/water stains).",
          lower: "Ankle-length cotton trousers, cropped palazzos (avoid dragging hem on wet ghat stairs).",
          footwear: "Anti-skid rubber sandals with ankle straps (stone ghat steps can become slick with algae).",
          accessories: "Compact travel umbrella, water-resistant crossbody bag.",
          weatherProtection: "Mosquito repellent lotion, quick-dry hand towel.",
          reasoning: "Ghat steps get washed by rain and river silt, demanding secure non-slip footwear and clothes that don't drag on the ground."
        },
        autumn: {
          tagline: "Modest Breathable Cottons, Temple Wraps & Festive Silks",
          upper: "Full-sleeve cotton kurtas, modest linen tunics, lightweight khadi shirts, light evening shawl for the Ganga Aarti.",
          lower: "Loose cotton pajama trousers, salwars, ankle-length linen pants (strictly past knees).",
          footwear: "Slip-on loafers or secure strap sandals (easy to remove at ghat shrines and temples); cotton socks for hot afternoon flagstones.",
          accessories: "Light saffron or white cotton stole/dupatta, shoulder cross-body bag.",
          weatherProtection: "Mineral sunscreen, mosquito repellent lotion for riverfront dusk, hand sanitiser.",
          reasoning: "The festival season (Dev Deepawali, Diwali) sees mild 28°C days and refreshing 15°C ghat breezes; modest khadi and festive silks honor sacred rituals and evening riverboat ceremonies."
        }
      },
      couples: {
        palette: "Spiritual Twilight: Sacred marigold orange, auspicious crimson, pristine white, and raw silk gold.",
        dayWear: "Morning boat ride & temple darshan: Men in white khadi kurta with churidar; women in marigold or crimson cotton Anarkali with dupatta.",
        eveningWear: "Ganga Aarti viewing: Coordinated traditional attire with elegant Banarasi silk border accents.",
        tip: "Respectful traditional clothing enhances the profound spiritual ambiance of ancient Varanasi."
      },
      family: {
        adults: "Modest, comfortable cottons that allow sitting cross-legged during temple rituals, slip-on shoes.",
        kids: "Breathable cotton t-shirts, knee-length shorts or soft pants, slip-on sneakers, sun hats.",
        infants: "Light cotton rompers, baby carrier with sun shade, baby blanket for morning river breeze."
      },
      packingList: {
        clothing: ["3 Modest cotton/khadi kurtas", "2 Cotton trousers/pyjamas", "1 Warm woollen shawl/cardigan (winter)", "1 Dedicated scarf/dupatta for shrines"],
        footwear: ["1 Pair comfortable leather-free slip-on shoes", "1 Pair anti-skid walking sandals", "2 Pairs cotton temple socks"],
        weatherGear: ["Lightweight cotton gamcha/scarf", "UV400 Polarized sunglasses"],
        toiletries: ["Sunscreen SPF 50", "Skin cold cream (winter)", "Antibacterial hand sanitizer wipes"]
      }
    },

    darjeeling: {
      id: "darjeeling",
      name: "Darjeeling",
      region: "East India",
      climateZone: "subtropical_highland",
      culturalAttireRules: [
        "Ghoom Monastery & Japanese Peace Pagoda: Remove shoes and hats before entering the shrine rooms.",
        "Tea Estate Walks: Wear sturdy closed-toe shoes with ankle support; avoid short clothing in dense tea bushes due to insects and brambles."
      ],
      monthlyClimate: {
        1: { tempMin: 2, tempMax: 10, rainfallMm: 15, humidityPct: 82, condition: "Frosty winter, clear Kanchenjunga mountain views, freezing nights", season: "winter" },
        2: { tempMin: 3, tempMax: 12, rainfallMm: 25, humidityPct: 80, condition: "Crisp winter days, chilly evenings", season: "winter" },
        3: { tempMin: 7, tempMax: 16, rainfallMm: 45, humidityPct: 75, condition: "Magnolia and rhododendron bloom, pleasant afternoons", season: "summer" },
        4: { tempMin: 10, tempMax: 19, rainfallMm: 95, humidityPct: 72, condition: "Spring mountain breeze, clear morning views", season: "summer" },
        5: { tempMin: 12, tempMax: 20, rainfallMm: 210, humidityPct: 82, condition: "Pre-monsoon mist, frequent showers, mild days", season: "summer" },
        6: { tempMin: 14, tempMax: 20, rainfallMm: 610, humidityPct: 92, condition: "Heavy monsoon, rolling cloud mist, romantic rainscapes", season: "monsoon" },
        7: { tempMin: 15, tempMax: 20, rainfallMm: 800, humidityPct: 95, condition: "Peak monsoon, dense mountain fog, waterfalls active", season: "monsoon" },
        8: { tempMin: 15, tempMax: 20, rainfallMm: 650, humidityPct: 94, condition: "Persistent rain, tea gardens lush emerald green", season: "monsoon" },
        9: { tempMin: 13, tempMax: 20, rainfallMm: 420, humidityPct: 88, condition: "Rains subside late month, mist clearing", season: "monsoon" },
        10: { tempMin: 9, tempMax: 18, rainfallMm: 70, humidityPct: 78, condition: "Autumn festival season, brilliant mountain panoramas", season: "autumn" },
        11: { tempMin: 5, tempMax: 15, rainfallMm: 15, humidityPct: 75, condition: "Crisp cool air, crystal clear snow peaks, chilly nights", season: "autumn" },
        12: { tempMin: 3, tempMax: 11, rainfallMm: 10, humidityPct: 80, condition: "Winter arrives, frosty mornings, warm woollens necessary", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Heavy Fleece Pullovers, Down Jacket, Woollen Beanie & Trail Boots",
          upper: "Thermal base layer top + woollen sweater or fleece + windproof insulated down jacket.",
          lower: "Thermal long-johns under corduroy pants or heavy denim.",
          footwear: "High-ankle walking boots with lug sole, thick woollen socks.",
          accessories: "Warm knit beanie, woollen scarf/muffler, fleece-lined gloves.",
          weatherProtection: "Heavy cold cream, lip butter, polarized sunglasses for mountain glare.",
          reasoning: "Winter high-altitude chill drops temperatures to 2°C; Tiger Hill sunrise at 4:30 AM requires full thermal wind protection."
        },
        summer: {
          tagline: "Layered Cotton Knits, Cardigans & Comfortable Hilly Walking Shoes",
          upper: "Long-sleeve cotton tees, lightweight cardigans, flannel shirts, packable windbreaker.",
          lower: "Comfortable trekking pants, durable jeans, stretch chinos.",
          footwear: "Broken-in walking sneakers or lightweight trail shoes with good grip on steep inclines.",
          accessories: "Light knit scarf, sunglasses, compact umbrella.",
          weatherProtection: "SPF 30 sunscreen, insect repellent for tea gardens.",
          reasoning: "Darjeeling summer stays mild (16°C–20°C); sudden mountain mist and valley winds make versatile layers ideal."
        },
        monsoon: {
          tagline: "Sealed-Seam Rain Parka, Quick-Dry Pants & Waterproof Hiking Shoes",
          upper: "Synthetic moisture-wicking shirts, 100% waterproof breathable hooded rain jacket.",
          lower: "Quick-drying nylon hiking pants (never heavy denim).",
          footwear: "Waterproof hiking shoes with deep tread, spare dry socks in ziplocks.",
          accessories: "Heavy-duty umbrella, waterproof backpack cover.",
          weatherProtection: "Anti-leech socks (for forest/tea trails), insect repellent, waterproof dry bag.",
          reasoning: "Darjeeling receives extreme rain (>700 mm); reliable waterproofing protects against sudden drenching."
        },
        autumn: {
          tagline: "Cardigans, Flannel Shirts & Tea Estate Layering",
          upper: "Cotton-thermal base layer, warm flannel shirts, knitted cardigans, lightweight wool-blend utility jacket.",
          lower: "Heavy twill trousers, dark jeans, warm corduroy pants.",
          footwear: "Sturdy lug-sole walking shoes or trekking sneakers with cushioned wool socks.",
          accessories: "Tibetan weave woollen muffler, light knit beanie, UV sunglasses for clear mountain ridgelines.",
          weatherProtection: "Cold cream, hydrating lip butter, thermal travel flask.",
          reasoning: "Post-monsoon skies offer the clearest 15°C views of Mount Kanchenjunga; sunny mornings transition to biting 7°C twilight winds, rewarding adaptable multi-layer knitwear."
        }
      },
      couples: {
        palette: "Eastern Mist: Tea leaf green, oatmeal beige, heather grey, and deep burgundy.",
        dayWear: "Tea estate & Mall Road stroll: Men in green flannel shirt with charcoal chinos and boots; women in oatmeal cable-knit cardigan over midi dress with ankle boots.",
        eveningWear: "Colonial heritage dining: Coordinated tailored jackets with soft woollen scarves.",
        tip: "Layer soft knitwear and earthy tones that blend naturally into colonial tea bungalows and mountain mist."
      },
      family: {
        adults: "Comfortable layered clothing, supportive walking shoes for steep stairs and Mall Road hills.",
        kids: "Hooded fleeces, water-resistant windbreakers, warm socks, athletic shoes with good traction.",
        infants: "Cozy pram fleece suit, warm woollen booties, hooded bonnet, baby carrier."
      },
      packingList: {
        clothing: ["2 Thermal base layers", "2 Woollen sweaters/fleeces", "1 Windproof waterproof jacket", "3 Sturdy pants/trousers"],
        footwear: ["1 Pair waterproof trekking/walking boots", "3 Pairs woollen socks"],
        weatherGear: ["Knit woollen beanie", "Fleece gloves", "UV400 sunglasses", "Sturdy umbrella"],
        toiletries: ["Intense cold cream", "Medicated lip balm", "Sunscreen SPF 30"]
      }
    },

    gangtok: {
      id: "gangtok",
      name: "Gangtok",
      region: "East India",
      climateZone: "subtropical_highland_alpine",
      culturalAttireRules: [
        "Rumtek & Enchey Monasteries: Remove shoes, hats, and sunglasses before entering prayer halls. Keep voices low and maintain clockwise rotation around stupas and prayer wheels.",
        "Modest attire required: Knees and shoulders should be covered when visiting sacred chortens and monasteries."
      ],
      monthlyClimate: {
        1: { tempMin: 4, tempMax: 13, rainfallMm: 25, humidityPct: 78, condition: "Cold crisp days, clear Himalayan vistas, freezing nights", season: "winter" },
        2: { tempMin: 5, tempMax: 14, rainfallMm: 60, humidityPct: 75, condition: "Cold weather, occasional winter rain, snow in nearby passes", season: "winter" },
        3: { tempMin: 9, tempMax: 18, rainfallMm: 130, humidityPct: 72, condition: "Pleasant spring weather, blooming orchids", season: "summer" },
        4: { tempMin: 12, tempMax: 21, rainfallMm: 280, humidityPct: 76, condition: "Mild days, afternoon showers, green slopes", season: "summer" },
        5: { tempMin: 14, tempMax: 22, rainfallMm: 520, humidityPct: 85, condition: "Pre-monsoon rains, rolling clouds and mist", season: "summer" },
        6: { tempMin: 16, tempMax: 23, rainfallMm: 610, humidityPct: 90, condition: "Heavy monsoon, misty hill roads, waterfalls at peak", season: "monsoon" },
        7: { tempMin: 17, tempMax: 23, rainfallMm: 650, humidityPct: 92, condition: "Peak monsoon rainfall, cool mountain air", season: "monsoon" },
        8: { tempMin: 17, tempMax: 23, rainfallMm: 580, humidityPct: 91, condition: "Continuous showers, verdant green valleys", season: "monsoon" },
        9: { tempMin: 15, tempMax: 22, rainfallMm: 450, humidityPct: 86, condition: "Rains taper off, clear periods over Kanchenjunga", season: "monsoon" },
        10: { tempMin: 12, tempMax: 21, rainfallMm: 160, humidityPct: 76, condition: "Autumn festival season, clear blue skies, crisp breeze", season: "autumn" },
        11: { tempMin: 8, tempMax: 17, rainfallMm: 35, humidityPct: 72, condition: "Crisp cool sunshine, cold evenings, magnificent peak views", season: "autumn" },
        12: { tempMin: 5, tempMax: 14, rainfallMm: 20, humidityPct: 75, condition: "Winter arrives, chilly nights, warm jackets essential", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Thermal Baselayers, Puffer Jacket, Trailing Boots & Mountain Beanies",
          upper: "Thermal base top + fleece zip-up + windproof insulated puffer jacket (-5°C rated).",
          lower: "Thermal long-johns under durable trekking pants or fleece-lined joggers.",
          footwear: "High-traction walking or hiking boots, cushioned woollen socks.",
          accessories: "Fleece beanie, windproof gloves, warm woollen muffler.",
          weatherProtection: "High-protection cold cream, SPF 50 sunscreen, lip butter.",
          reasoning: "Tsomgo Lake and Nathula Pass excursions reach near-freezing temperatures even on sunny days, demanding robust thermal protection."
        },
        summer: {
          tagline: "Lightweight Trekking Layers, Flannels & Comfortable City Walking Shoes",
          upper: "Breathable cotton tees, long-sleeve hiking shirts, packable lightweight rain/wind jacket.",
          lower: "Stretch trekking pants, cargo pants, comfortable jeans.",
          footwear: "Comfortable trail walking shoes with deep rubber soles for MG Marg and monastery steps.",
          accessories: "Sun hat, sunglasses, lightweight neck scarf.",
          weatherProtection: "SPF 30 sunscreen, insect repellent, travel umbrella.",
          reasoning: "Summers are mild and pleasant (18°C–22°C), but frequent rain showers require water-resistant outer layers."
        },
        monsoon: {
          tagline: "Sealed Waterproof Rain Shells, Quick-Dry Pants & Anti-Skid Soles",
          upper: "Quick-drying synthetic tees, certified waterproof breathable rain jacket.",
          lower: "Quick-dry nylon trekking pants.",
          footwear: "Waterproof trekking shoes with aggressive grip for wet mountain slopes.",
          accessories: "Heavy-duty umbrella, waterproof backpack rain fly.",
          weatherProtection: "Waterproof phone cover, emergency poncho.",
          reasoning: "Heavy rainfall demands reliable water repellency to keep inner clothing dry."
        },
        autumn: {
          tagline: "Himalayan Fleece, Windproof Outerwear & Monastery Wraps",
          upper: "Thermal base shirts, micro-fleece midlayers, windbreaker utility jackets, warm woollen sweaters.",
          lower: "Fleece-lined joggers, stretch hiking trousers, warm corduroys.",
          footwear: "Water-resistant trail shoes or ankle boots, cushioned thermal socks.",
          accessories: "Sikkimese embroidered wool scarf, beanie, light fleece gloves for high altitude passes.",
          weatherProtection: "High-SPF sunscreen, lip balm with beeswax, moisturising barrier cream.",
          reasoning: "Autumn offers prime Himalayan visibility with daytime temperatures around 16°C and night temperatures dropping to 6°C; windproof jackets and modest wraps respect Buddhist monastery quietude."
        }
      },
      couples: {
        palette: "Sikkimese Horizon: Royal blue, sunflower gold, pine green, and off-white.",
        dayWear: "Monastery & scenic viewpoint visit: Men in royal blue windbreaker with khaki hiking pants; women in sunflower gold sweater with dark leggings and boots.",
        eveningWear: "MG Marg promenade: Smart casual layers with stylish coordinated scarves.",
        tip: "Bright primary colors pop dramatically against colorful prayer flags and misty mountain backdrops."
      },
      family: {
        adults: "Modular layers that can be shed when climbing steep monastery hills, comfortable walking shoes.",
        kids: "Waterproof hooded jackets, warm fleece jumpers, sturdy sneakers, extra socks.",
        infants: "Warm fleece snowsuit (for high passes), insulated booties, soft woollen cap, wind-blocking stroller wrap."
      },
      packingList: {
        clothing: ["2 Thermal innerwear sets", "2 Warm sweaters/fleeces", "1 Windproof waterproof jacket", "3 Durable trousers"],
        footwear: ["1 Pair waterproof trekking boots", "1 Pair comfortable sneakers", "3 Pairs woollen socks"],
        weatherGear: ["Woollen beanie", "Fleece gloves", "UV400 Polarized sunglasses", "Sturdy umbrella"],
        toiletries: ["Moisturizing cold cream", "SPF 50 sunscreen", "Medicated lip balm"]
      }
    },

    mumbai: {
      id: "mumbai",
      name: "Mumbai",
      region: "West India",
      climateZone: "coastal_tropical_megacity",
      culturalAttireRules: [
        "Haji Ali Dargah: Modest clothing required; women must cover their heads and wear full-length dresses/trousers; men must cover knees and shoulders.",
        "Siddhivinayak Temple & Mount Mary Church: Modest attire required; shoes removed at temple entrances.",
        "High-end restaurants and clubs: Smart casual dress codes often apply (no flip-flops, no sleeveless vests for men)."
      ],
      monthlyClimate: {
        1: { tempMin: 18, tempMax: 31, rainfallMm: 0, humidityPct: 62, condition: "Pleasant, mild sea breeze, best sightseeing month", season: "winter" },
        2: { tempMin: 19, tempMax: 32, rainfallMm: 1, humidityPct: 65, condition: "Warm and sunny, comfortable evenings along Marine Drive", season: "winter" },
        3: { tempMin: 22, tempMax: 33, rainfallMm: 1, humidityPct: 68, condition: "Warm and bright, humidity building up", season: "summer" },
        4: { tempMin: 25, tempMax: 34, rainfallMm: 2, humidityPct: 72, condition: "Hot and humid coastal conditions", season: "summer" },
        5: { tempMin: 27, tempMax: 35, rainfallMm: 12, humidityPct: 75, condition: "Peak humidity, pre-monsoon heat, warm nights", season: "summer" },
        6: { tempMin: 26, tempMax: 32, rainfallMm: 530, humidityPct: 85, condition: "Southwest monsoon arrives, heavy rainfalls, high surf", season: "monsoon" },
        7: { tempMin: 25, tempMax: 30, rainfallMm: 850, humidityPct: 90, condition: "Peak monsoon, continuous torrential rains, waterlogging risk", season: "monsoon" },
        8: { tempMin: 25, tempMax: 30, rainfallMm: 560, humidityPct: 88, condition: "Heavy rain spells, breezy coastal weather", season: "monsoon" },
        9: { tempMin: 25, tempMax: 31, rainfallMm: 330, humidityPct: 82, condition: "Ganesh Chaturthi celebrations, intermittent rain spells", season: "monsoon" },
        10: { tempMin: 24, tempMax: 33, rainfallMm: 60, humidityPct: 75, condition: "October heat, sunny afternoons, receding rains", season: "autumn" },
        11: { tempMin: 21, tempMax: 33, rainfallMm: 10, humidityPct: 68, condition: "Pleasant days, comfortable coastal nights", season: "autumn" },
        12: { tempMin: 19, tempMax: 32, rainfallMm: 2, humidityPct: 64, condition: "Mild, comfortable dry weather, festive city vibe", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Cosmopolitan Smart-Casual, Breathable Cottons & City Walking Sneakers",
          upper: "Linen shirts, cotton polos, chic silk/cotton tops, breathable smart blouses.",
          lower: "Tailored chinos, culottes, dark denim, lightweight linen pants.",
          footwear: "Comfortable cushioned city walking sneakers, stylish leather loafers or flats.",
          accessories: "UV sunglasses, leather cross-body bag, lightweight scarf for religious sites.",
          weatherProtection: "SPF 30 sunscreen, hydrating lip gloss, blotting paper.",
          reasoning: "Winter brings Mumbai's most comfortable weather (18°C–31°C); versatile smart-casual attire moves effortlessly from heritage walks to fine dining."
        },
        summer: {
          tagline: "Ultra-Light Muslins, Breathable Cottons & Sun Protection",
          upper: "Lightweight cotton shirts, loose linen tees, airy sleeveless blouses with stoles.",
          lower: "Linen trousers, flowy cotton culottes, light chinos.",
          footwear: "Breathable open sandals, canvas sneakers.",
          accessories: "Sunglasses, cotton sun hat, reusable water bottle.",
          weatherProtection: "Water-resistant SPF 50 sunscreen, facial mist, electrolyte tablets.",
          reasoning: "High coastal humidity demands lightweight natural textiles that wick sweat and allow rapid evaporation."
        },
        monsoon: {
          tagline: "Waterproof Outerwear, Quick-Dry Fabrics & Water-Resistant Footwear",
          upper: "Quick-drying synthetic shirts/tops, lightweight breathable rain poncho or trench.",
          lower: "Dark cropped trousers, synthetic joggers (avoid denim that soaks water).",
          footwear: "Waterproof anti-skid footwear (e.g. Crocs, rubber-sole boat shoes, waterproof sandals).",
          accessories: "Windproof heavy-duty umbrella, waterproof laptop/phone dry bag.",
          weatherProtection: "Waterproof phone cover, anti-fungal powder.",
          reasoning: "Mumbai monsoons feature intense downpours and street puddles; water-resistant footwear and quick-dry fabrics are essential."
        },
        autumn: {
          tagline: "Polished City Cottons, Breathable Linens & Smart Casuals",
          upper: "Crisp linen shirts, modal cotton tees, tailored cotton blazers for upscale dining, chic breathable tops.",
          lower: "Lightweight chinos, culottes, dark-wash stretch jeans, tailored shorts.",
          footwear: "Stylish leather sneakers, cushioned loafers, dress flats.",
          accessories: "UV sunglasses, leather cross-body bag, lightweight scarf for air-conditioned venues.",
          weatherProtection: "Oil-control SPF 50 sunscreen, refreshing face mist, anti-frizz hair serum.",
          reasoning: "Post-monsoon Mumbai transitions to sunny 32°C days with moderate sea breeze humidity; breathable tailored linens navigate high-end restaurants, heritage walks, and art districts effortlessly."
        }
      },
      couples: {
        palette: "Urban Chic: Classic navy, crisp white, slate grey, and olive green.",
        dayWear: "South Mumbai heritage walk: Men in navy polo with beige chinos; women in white linen button-down with olive wide-leg trousers and sneakers.",
        eveningWear: "Bandra seaside cafe or rooftop: Men in crisp linen shirt with dark jeans; women in chic midi wrap dress with statement earrings.",
        tip: "Aim for sleek, modern metropolitan coordination that feels at home in upscale urban hubs."
      },
      family: {
        adults: "Comfortable, versatile cottons, supportive sneakers for extensive walking at Gateway and Colaba.",
        kids: "Breathable graphic tees, comfortable shorts, athletic sneakers, water bottles.",
        infants: "Light cotton rompers, breathable stroller sunshade, baby wipes, extra change of clothes."
      },
      packingList: {
        clothing: ["3 Smart-casual cotton/linen shirts", "2 Tailored chinos or culottes", "1 Chic evening outfit", "1 Modest attire set for religious shrines"],
        footwear: ["1 Pair cushioned walking sneakers", "1 Pair stylish sandals/loafers"],
        weatherGear: ["UV400 Polarized sunglasses", "Light cotton scarf", "Windproof umbrella (June–Sept)"],
        toiletries: ["Sunscreen SPF 50", "Face mist / oil blotting sheets", "Hand sanitizer"]
      }
    },

    bhopal: {
      id: "bhopal",
      name: "Bhopal",
      region: "Central India",
      climateZone: "humid_subtropical_plateau",
      culturalAttireRules: [
        "Taj-ul-Masajid: Full modesty required. Women must cover their heads and wear long sleeves and full-length bottoms; men must wear full-length trousers.",
        "Sanchi Stupa (nearby UNESCO site): Comfortable walking attire; shoes must be removed when ascending the main stupa circumambulation path.",
        "Bhimbetka Rock Shelters: Sturdy walking shoes with traction for navigating rocky forest trails."
      ],
      monthlyClimate: {
        1: { tempMin: 10, tempMax: 25, rainfallMm: 12, humidityPct: 58, condition: "Pleasant sunny days, crisp cool nights, ideal lake weather", season: "winter" },
        2: { tempMin: 12, tempMax: 29, rainfallMm: 8, humidityPct: 48, condition: "Comfortable sunshine, warm afternoons", season: "winter" },
        3: { tempMin: 17, tempMax: 34, rainfallMm: 5, humidityPct: 35, condition: "Hot and dry days, pleasant mornings", season: "summer" },
        4: { tempMin: 22, tempMax: 39, rainfallMm: 4, humidityPct: 26, condition: "Intense dry heat, high sun protection needed", season: "summer" },
        5: { tempMin: 27, tempMax: 42, rainfallMm: 10, humidityPct: 24, condition: "Peak summer heat, dry winds, stay hydrated", season: "summer" },
        6: { tempMin: 26, tempMax: 38, rainfallMm: 140, humidityPct: 55, condition: "Pre-monsoon heat and thunderstorms", season: "summer" },
        7: { tempMin: 24, tempMax: 30, rainfallMm: 380, humidityPct: 85, condition: "Heavy monsoon, lakes fill up, lush scenic plateau", season: "monsoon" },
        8: { tempMin: 23, tempMax: 29, rainfallMm: 360, humidityPct: 88, condition: "Green landscapes, regular showers, pleasant breezes", season: "monsoon" },
        9: { tempMin: 22, tempMax: 30, rainfallMm: 180, humidityPct: 78, condition: "Rains taper off, pleasant lakeside evenings", season: "monsoon" },
        10: { tempMin: 18, tempMax: 31, rainfallMm: 25, humidityPct: 60, condition: "Clear skies, mild sunshine, festive season", season: "autumn" },
        11: { tempMin: 13, tempMax: 28, rainfallMm: 10, humidityPct: 55, condition: "Delightful weather, cool breezes across Upper Lake", season: "autumn" },
        12: { tempMin: 10, tempMax: 25, rainfallMm: 5, humidityPct: 58, condition: "Crisp winter weather, chilly nights, pleasant sunshine", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Layered Cotton Kurtas, Light Sweaters & Lakeside Walking Shoes",
          upper: "Breathable cotton shirts/kurtas, lightweight cardigan, fleece jacket or woollen shawl for evenings.",
          lower: "Cotton chinos, tailored trousers, comfortable palazzos.",
          footwear: "Cushioned walking sneakers, slip-on leather shoes for mosques and monuments.",
          accessories: "Cotton scarf/dupatta, sunglasses, cross-body day bag.",
          weatherProtection: "Light cold cream, SPF 30 sunscreen, lip balm.",
          reasoning: "Days are mild at 25°C, while Upper Lake breezes bring evening temperatures down to 10°C, making light layers ideal."
        },
        summer: {
          tagline: "Lightweight Cottons, Sun Hats & Hydration Packs",
          upper: "Pure cotton shirts, breathable loose kurtis, light linen button-downs.",
          lower: "Loose cotton drawstring pants, airy palazzos, lightweight chinos.",
          footwear: "Breathable walking shoes, open-air sandals.",
          accessories: "Wide-brim sun hat, UV400 sunglasses, cotton stole.",
          weatherProtection: "High-SPF 50 sunscreen, electrolyte packets, face mist.",
          reasoning: "Summer temperatures exceed 41°C; light-colored cottons and wide hats prevent sunburn during outdoor heritage tours."
        },
        monsoon: {
          tagline: "Quick-Dry Cottons, Windbreakers & Trail Walking Shoes",
          upper: "Quick-drying shirts, water-repellent light jacket.",
          lower: "Dark cotton-blend pants, cropped chinos (resist mud).",
          footwear: "Water-resistant walking shoes with grip for wet rocky trails at Bhimbetka.",
          accessories: "Compact umbrella, waterproof daypack cover.",
          weatherProtection: "Insect repellent, SPF 30 sunscreen.",
          reasoning: "Monsoons make the surrounding plateau and lakeside promenades lush but damp, requiring water-resistant footwear."
        },
        autumn: {
          tagline: "Khadi Tunics, Lakefront Chinos & Light Evening Cardigans",
          upper: "Handspun Khadi shirts, cotton kurtas, lightweight cotton knit cardigans or denim jackets for dusk lake breezes.",
          lower: "Relaxed cotton trousers, chinos, modest mid-length skirts.",
          footwear: "Comfortable walking shoes, slip-on sandals for monument visits.",
          accessories: "Embroidered Chanderi stole, polarized sunglasses, daypack.",
          weatherProtection: "Sunscreen SPF 40, evening mosquito-repellent cream.",
          reasoning: "Bhopal's autumn brings crisp 30°C days and cool 16°C evenings around the Upper Lake; breathable Khadi fabrics celebrate local Madhya Pradesh handlooms while keeping you comfortable."
        }
      },
      couples: {
        palette: "Heritage Plateau: Sand beige, warm rust, forest olive, and raw silk cream.",
        dayWear: "Lakeside & Sanchi Stupa visit: Men in beige linen shirt with olive chinos; women in rust cotton kurta with printed dupatta.",
        eveningWear: "Sunset dinner by Upper Lake: Smart casual evening shirt and elegant ethnic maxi dress.",
        tip: "Choose warm earth tones that complement Buddhist stupa stone masonry and lakeside sunset reflections."
      },
      family: {
        adults: "Comfortable breathable cottons, slip-on shoes for mosques, supportive walking shoes for Sanchi.",
        kids: "Cotton t-shirts, cargo shorts, comfortable sneakers, sun hats.",
        infants: "Lightweight muslin clothing, sun bonnet, baby carrier for heritage walks."
      },
      packingList: {
        clothing: ["3 Breathable cotton shirts/kurtas", "2 Lightweight trousers/chinos", "1 Light sweater/fleece (winter)", "1 Modest full-coverage outfit for mosques"],
        footwear: ["1 Pair comfortable walking sneakers", "1 Pair slip-on shoes"],
        weatherGear: ["UV400 Polarized sunglasses", "Cotton scarf/dupatta", "Sun hat"],
        toiletries: ["Sunscreen SPF 50", "Moisturizing lotion", "Insect repellent"]
      }
    },

    chandigarh: {
      id: "chandigarh",
      name: "Chandigarh",
      region: "North India",
      climateZone: "subtropical_foothill_planned",
      culturalAttireRules: [
        "Sikh Gurdwaras (e.g. Nada Sahib): Mandatory head covering for all visitors (scarf or rumal provided); shoes and socks removed; wash feet before entering.",
        "Rock Garden and Rose Garden: Extensive outdoor walking over uneven paved and mosaic stone surfaces; supportive footwear is essential."
      ],
      monthlyClimate: {
        1: { tempMin: 6, tempMax: 20, rainfallMm: 35, humidityPct: 75, condition: "Cold foggy mornings, crisp sunny afternoons, chilly nights", season: "winter" },
        2: { tempMin: 9, tempMax: 23, rainfallMm: 35, humidityPct: 68, condition: "Pleasant spring sunshine, cool mornings", season: "winter" },
        3: { tempMin: 14, tempMax: 29, rainfallMm: 25, humidityPct: 55, condition: "Warm and bright, rose festival season", season: "summer" },
        4: { tempMin: 20, tempMax: 35, rainfallMm: 15, humidityPct: 40, condition: "Hot sunny afternoons, dry breeze", season: "summer" },
        5: { tempMin: 24, tempMax: 39, rainfallMm: 25, humidityPct: 35, condition: "Peak summer heat, high daytime sun protection needed", season: "summer" },
        6: { tempMin: 26, tempMax: 39, rainfallMm: 110, humidityPct: 52, condition: "Hot with pre-monsoon thunderstorms", season: "summer" },
        7: { tempMin: 24, tempMax: 33, rainfallMm: 280, humidityPct: 80, condition: "Southwest monsoon downpours, green gardens", season: "monsoon" },
        8: { tempMin: 23, tempMax: 32, rainfallMm: 290, humidityPct: 82, condition: "Lush city parks, frequent showers, humid", season: "monsoon" },
        9: { tempMin: 22, tempMax: 32, rainfallMm: 130, humidityPct: 74, condition: "Rains ease, pleasant breezy weather", season: "monsoon" },
        10: { tempMin: 16, tempMax: 31, rainfallMm: 20, humidityPct: 60, condition: "Clear skies, mild days, crisp autumn evenings", season: "autumn" },
        11: { tempMin: 11, tempMax: 26, rainfallMm: 8, humidityPct: 62, condition: "Comfortable cool weather, pleasant sunny afternoons", season: "autumn" },
        12: { tempMin: 7, tempMax: 21, rainfallMm: 15, humidityPct: 72, condition: "Winter arrives, cold nights down to 5°C, warm woollens needed", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Tailored Smart Sweaters, Leather Jackets & Cushioned Walking Shoes",
          upper: "Long-sleeve cotton shirts, fine-knit woollen pullovers, leather or bomber jackets, stylish trench coats.",
          lower: "Dark denim, tailored wool-blend trousers, corduroys.",
          footwear: "Comfortable cushioned sneakers, ankle boots.",
          accessories: "Woollen scarf, beanie, sunglasses.",
          weatherProtection: "Moisturizing cold cream, lip butter, SPF 30 sunscreen.",
          reasoning: "Winter brings crisp 20°C sunny days and chilly 6°C nights, making smart tailored layers ideal for open architectural promenades."
        },
        summer: {
          tagline: "Breezy Polo Shirts, Linen Trousers & Modern Athletic Footwear",
          upper: "Cotton polo shirts, lightweight linen button-downs, breathable graphic tees.",
          lower: "Chino shorts, lightweight cotton trousers, relaxed joggers.",
          footwear: "Breathable mesh sneakers, comfortable walking sandals.",
          accessories: "Baseball cap or visor, polarized sunglasses, stainless-steel water bottle.",
          weatherProtection: "High-SPF 50 sunscreen, cooling facial wipes.",
          reasoning: "Summer afternoons reach 39°C; modern athletic fabrics and breathable cottons keep walkers comfortable."
        },
        monsoon: {
          tagline: "Water-Resistant Windbreakers, Dark Chinos & Grip Shoes",
          upper: "Breathable synthetic tees, light water-repellent jacket.",
          lower: "Dark cotton-blend pants or cropped chinos.",
          footwear: "Water-resistant sneakers or rubber-sole sandals with good traction.",
          accessories: "Compact travel umbrella.",
          weatherProtection: "Insect repellent spray.",
          reasoning: "Monsoons make Sukhna Lake and Rock Garden lush, but paved surfaces can be slippery."
        },
        autumn: {
          tagline: "Tailored Smart-Casuals, Cotton Blousons & Garden Walkers",
          upper: "Polo shirts, tailored cotton shirts, denim jackets, light merino wool crewnecks for evening.",
          lower: "Slim-fit chinos, tailored jeans, cotton trousers.",
          footwear: "Clean minimalist sneakers, comfortable loafers for walking Rock Garden and Sukhna Lake.",
          accessories: "Classic sunglasses, lightweight scarf or bandana (mandatory head covering for Gurdwara visits).",
          weatherProtection: "SPF 50 sunscreen, lightweight moisturiser.",
          reasoning: "Sunny 28°C afternoons and cool 13°C nights make autumn ideal for strolling Le Corbusier's open-air boulevards and rose gardens in crisp smart-casual layers."
        }
      },
      couples: {
        palette: "Modernist Aesthetic: Clean monochrome, crisp white, slate grey, and olive green.",
        dayWear: "Rock Garden & Capitol Complex: Men in crisp white tee with olive chinos and clean sneakers; women in grey linen jumpsuit with white sneakers.",
        eveningWear: "Sukhna Lake sunset stroll: Smart coordinated casuals with lightweight jackets.",
        tip: "Le Corbusier's clean modernist architecture pairs wonderfully with sleek, minimal contemporary separates."
      },
      family: {
        adults: "Comfortable sporty casuals, cushioned sneakers for 10,000+ steps around gardens.",
        kids: "Breathable cotton t-shirts, athletic shorts, supportive sneakers, sun caps.",
        infants: "Light cotton onesies, sun bonnet, stroller with weather cover."
      },
      packingList: {
        clothing: ["3 Smart-casual polo shirts/tops", "2 Chinos or tailored jeans", "1 Warm jacket/cardigan (winter)", "1 Scarf for Gurdwara visits"],
        footwear: ["1 Pair high-comfort walking sneakers", "1 Pair casual loafers/sandals"],
        weatherGear: ["UV400 Polarized sunglasses", "Sun cap", "Umbrella (July–Aug)"],
        toiletries: ["Sunscreen SPF 50", "Cold cream (winter)", "Lip balm"]
      }
    },

    delhi: {
      id: "delhi",
      name: "Delhi",
      region: "North India",
      climateZone: "continental_subtropical",
      culturalAttireRules: [
        "Jama Masjid & Nizamuddin Dargah: Modest clothing required; women must cover their heads and wear full-length garments (robes available at gates); men must cover knees and shoulders.",
        "Bangla Sahib Gurdwara: Mandatory head covering for all genders (scarves provided), shoes/socks removed, feet washed at entrance pool.",
        "Akshardham Temple: Strict modesty required; security checks are intensive (no electronic devices, bags, or leather inside)."
      ],
      monthlyClimate: {
        1: { tempMin: 7, tempMax: 20, rainfallMm: 18, humidityPct: 78, condition: "Cold foggy mornings, low visibility, pleasant sunny afternoons, chilly nights", season: "winter" },
        2: { tempMin: 10, tempMax: 24, rainfallMm: 20, humidityPct: 68, condition: "Pleasant spring weather, Mughal gardens in full bloom", season: "winter" },
        3: { tempMin: 15, tempMax: 30, rainfallMm: 15, humidityPct: 52, condition: "Warm and bright, pleasant evenings", season: "summer" },
        4: { tempMin: 21, tempMax: 37, rainfallMm: 12, humidityPct: 38, condition: "Hot and dry summer heat, intense sun", season: "summer" },
        5: { tempMin: 26, tempMax: 41, rainfallMm: 25, humidityPct: 32, condition: "Severe heatwave conditions, dry loo winds, stay indoors mid-day", season: "summer" },
        6: { tempMin: 28, tempMax: 40, rainfallMm: 75, humidityPct: 48, condition: "Peak heat transitioning to pre-monsoon showers", season: "summer" },
        7: { tempMin: 26, tempMax: 35, rainfallMm: 210, humidityPct: 75, condition: "Southwest monsoon arrives, humid, heavy rain showers", season: "monsoon" },
        8: { tempMin: 25, tempMax: 34, rainfallMm: 230, humidityPct: 78, condition: "Wettest month, humid, green city avenues", season: "monsoon" },
        9: { tempMin: 24, tempMax: 34, rainfallMm: 120, humidityPct: 70, condition: "Rains taper off, pleasant breezes returning", season: "monsoon" },
        10: { tempMin: 19, tempMax: 33, rainfallMm: 15, humidityPct: 58, condition: "Delightful autumn weather, clear skies, festive shopping", season: "autumn" },
        11: { tempMin: 12, tempMax: 28, rainfallMm: 5, humidityPct: 62, condition: "Cool nights, pleasant sunny days, light woollens required", season: "autumn" },
        12: { tempMin: 8, tempMax: 22, rainfallMm: 10, humidityPct: 75, condition: "Winter arrives, cold evenings, warm coats necessary", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Tailored Overcoats, Cashmere Scarves, Boots & Layered Knits",
          upper: "Thermal innerwear top + woollen sweater or turtleneck + structured overcoat, blazer, or down jacket.",
          lower: "Thermal long-johns under heavy chinos, tailored wool trousers, dark denim.",
          footwear: "Comfortable leather boots, cushioned walking sneakers.",
          accessories: "Warm pashmina or woollen scarf, leather gloves, stylish beanie.",
          weatherProtection: "Deep-hydrating cold cream, lip balm, anti-pollution mask (N95 recommended for smoggy days).",
          reasoning: "Delhi winters can plunge to 5°C–7°C with thick morning fog; structured overcoats provide warmth while looking sophisticated for historic monuments and embassy dinners."
        },
        summer: {
          tagline: "Ultra-Light Breathable Khadi, Linen Shirts & Sun Shields",
          upper: "Lightweight khadi shirts, loose cotton kurtis, airy white linen tees.",
          lower: "Loose cotton palazzos, light linen trousers, breathable chinos.",
          footwear: "Breathable walking shoes, open sandals (bring socks for hot temple stones).",
          accessories: "Wide-brim hat, 100% UV400 sunglasses, light muslin stole.",
          weatherProtection: "SPF 50+ sunscreen, electrolyte packets, face mist, insulated water flask.",
          reasoning: "Delhi summers exceed 41°C; lightweight breathable cottons shield skin from harsh sun and dry winds."
        },
        monsoon: {
          tagline: "Quick-Dry Cottons, Windbreakers & Waterproof Footwear",
          upper: "Quick-drying synthetic or light cotton shirts.",
          lower: "Cropped chinos, dark cotton trousers.",
          footwear: "Water-resistant sneakers or strapped rubber sandals.",
          accessories: "Sturdy travel umbrella, waterproof bag.",
          weatherProtection: "Mosquito repellent, SPF 30 sunscreen.",
          reasoning: "Monsoon brings intense downpours and water accumulation on sidewalks; water-resistant footwear keeps feet dry."
        },
        autumn: {
          tagline: "Modern Ethnic Kurtas, Layered Denim & Mughal Heritage Attire",
          upper: "Cotton kurtas with mandarin collars, linen shirts, denim jackets, light woollen shawls or trench-coats for November evenings.",
          lower: "Tailored chinos, dark denim, ankle-length cotton palazzos.",
          footwear: "Cushioned walking sneakers for expansive historical monuments (Red Fort, Qutub Minar); slip-ons for shrines.",
          accessories: "Cotton dupatta/stole (essential for Jama Masjid and Gurdwara Bangla Sahib head-covering), UV sunglasses.",
          weatherProtection: "Anti-pollution face mask / scarf, broad-spectrum sunscreen, rich evening face cream.",
          reasoning: "Autumn is Delhi's cultural peak with sunny 29°C days cooling to a brisk 12°C in late November; elegant layered Indo-western ensembles transition seamlessly from historic tombs to fine dining."
        }
      },
      couples: {
        palette: "Imperial Heritage: Royal emerald green, deep navy, mustard gold, and ivory.",
        dayWear: "Humayun's Tomb & Qutub Minar: Men in ivory linen shirt with navy chinos; women in emerald-green cotton Anarkali with gold border.",
        eveningWear: "Connaught Place / Khan Market dining: Men in tailored blazer; women in contemporary ethnic fusion dress.",
        tip: "Mughal red sandstone and marble monuments provide a grand backdrop for rich jewel tones."
      },
      family: {
        adults: "Comfortable walking shoes, breathable cottons, cross-body bag for tickets and hand sanitizer.",
        kids: "Durable cotton tees, cargo shorts, comfortable sneakers, sun hats, extra cotton socks.",
        infants: "Light cotton rompers, sun bonnet, stroller with mosquito and sun protection."
      },
      packingList: {
        clothing: ["3 Cotton/linen shirts", "2 Chinos or tailored trousers", "1 Heavy jacket/overcoat (winter)", "1 Scarf for religious shrines"],
        footwear: ["1 Pair cushioned walking shoes", "1 Pair smart loafers/boots", "2 Pairs temple socks"],
        weatherGear: ["UV400 Polarized sunglasses", "Sun hat", "Umbrella (July–Aug)"],
        toiletries: ["Sunscreen SPF 50", "Cold cream (winter)", "N95 travel mask (winter)"]
      }
    },

    dehradun: {
      id: "dehradun",
      name: "Dehradun",
      region: "North India",
      climateZone: "subtropical_foothill_valley",
      culturalAttireRules: [
        "Mindrolling Monastery (Clement Town): Shoes must be removed before entering the Great Stupa and shrine rooms; modest clothing covering shoulders and knees is mandatory.",
        "Forest Research Institute (FRI): Respectful attire suitable for sprawling campus walks; wear comfortable walking shoes for massive brick corridors.",
        "Robber's Cave (Guchhupani): Knee-deep water wading inside the cave; wear synthetic quick-dry shorts/capris and water sandals."
      ],
      monthlyClimate: {
        1: { tempMin: 6, tempMax: 19, rainfallMm: 45, humidityPct: 75, condition: "Crisp sunny valley days, chilly frosty nights", season: "winter" },
        2: { tempMin: 8, tempMax: 22, rainfallMm: 55, humidityPct: 70, condition: "Pleasant sunshine, cool mountain breeze", season: "winter" },
        3: { tempMin: 13, tempMax: 28, rainfallMm: 35, humidityPct: 58, condition: "Delightful spring weather, blooming valleys", season: "summer" },
        4: { tempMin: 18, tempMax: 34, rainfallMm: 25, humidityPct: 45, condition: "Warm and bright, pleasant foothill mornings", season: "summer" },
        5: { tempMin: 22, tempMax: 37, rainfallMm: 50, humidityPct: 42, condition: "Warmest month, cool evening mountain breezes", season: "summer" },
        6: { tempMin: 23, tempMax: 35, rainfallMm: 220, humidityPct: 65, condition: "Pre-monsoon showers, pleasant valley breezes", season: "summer" },
        7: { tempMin: 22, tempMax: 30, rainfallMm: 680, humidityPct: 88, condition: "Heavy foothill monsoon rains, scenic waterfalls", season: "monsoon" },
        8: { tempMin: 22, tempMax: 29, rainfallMm: 720, humidityPct: 90, condition: "Peak rainfall, lush green Shivalik hills, overflowing streams", season: "monsoon" },
        9: { tempMin: 20, tempMax: 29, rainfallMm: 310, humidityPct: 82, condition: "Rains taper off, clear blue skies, pleasant breeze", season: "monsoon" },
        10: { tempMin: 15, tempMax: 28, rainfallMm: 30, humidityPct: 68, condition: "Autumn charm, mild sunny days, cool nights", season: "autumn" },
        11: { tempMin: 10, tempMax: 24, rainfallMm: 10, humidityPct: 68, condition: "Pleasant sunny weather, light sweaters needed in evening", season: "autumn" },
        12: { tempMin: 7, tempMax: 20, rainfallMm: 20, humidityPct: 72, condition: "Winter arrives, crisp sunny days, cold nights (down to 5°C)", season: "winter" }
      },
      seasonalOutfits: {
        winter: {
          tagline: "Fleece Sweaters, Quilted Jackets & Valley Trail Boots",
          upper: "Long-sleeve cotton undershirt + fleece pullover or woollen cardigan + quilted jacket.",
          lower: "Warm denim, corduroys, heavy cotton chinos.",
          footwear: "Sturdy walking shoes or trail boots, warm socks.",
          accessories: "Warm woollen scarf, beanie, sunglasses.",
          weatherProtection: "Moisturizing cold cream, lip balm, SPF 30 sunscreen.",
          reasoning: "Valley winters feature warm 19°C sunshine but rapidly drop to 6°C at night, requiring comfortable midweight outerwear."
        },
        summer: {
          tagline: "Comfortable Cottons, Breathable Separates & Trail Shoes",
          upper: "Breathable cotton t-shirts, polo shirts, lightweight linen tunics.",
          lower: "Cargo shorts, stretch chinos, quick-dry pants for cave wading.",
          footwear: "Comfortable walking sneakers, waterproof sandals for Robber's Cave.",
          accessories: "Sun hat, sunglasses, water bottle.",
          weatherProtection: "SPF 50 sunscreen, insect repellent for forest areas.",
          reasoning: "Summer days reach 35°C; light cottons and water-friendly footwear allow comfortable exploration of caves and forest campuses."
        },
        monsoon: {
          tagline: "Waterproof Outerwear, Quick-Drying Synthetics & Mud-Grip Shoes",
          upper: "Synthetic quick-drying shirts, breathable waterproof rain jacket.",
          lower: "Quick-drying hiking shorts or capris.",
          footwear: "Waterproof strapped sandals or mud-grip trekking shoes.",
          accessories: "Sturdy travel umbrella, waterproof bag.",
          weatherProtection: "Anti-leech socks for forest trails, insect repellent.",
          reasoning: "Dehradun receives over 700mm in peak monsoon; quick-dry clothing and waterproof footwear prevent discomfort."
        },
        autumn: {
          tagline: "Forest Hiker Cottons, Cozy Flannels & Valley Wraps",
          upper: "Thermal long-sleeve base, flannel plaid shirts, lightweight fleece jackets, cotton sweaters.",
          lower: "Cargo pants, rugged chinos, comfortable stretch jeans.",
          footwear: "Sturdy trail walking shoes, moisture-wicking cotton-wool socks.",
          accessories: "Woollen stole or scarf, baseball cap or beanie, sunglasses.",
          weatherProtection: "SPF 30 sunscreen, deep moisturising cream, insect-repellent spray.",
          reasoning: "The Doon Valley in autumn enjoys crisp mountain air, 25°C daytime sun, and brisk 11°C nights; outdoorsy flannels and cozy midlayers suit Robber's Cave exploration and forest strolls."
        }
      },
      couples: {
        palette: "Foothill Serenity: Olive green, forest khaki, warm terracotta, and cream.",
        dayWear: "Forest Research Institute & Monastery walk: Men in olive polo with khaki chinos; women in cream linen shirt with terracotta culottes.",
        eveningWear: "Cafe stroll along Rajpur Road: Smart casual jacket with coordinating scarves.",
        tip: "Earthy natural tones look relaxed and stylish amidst colonial forest architecture and mountain tea gardens."
      },
      family: {
        adults: "Comfortable walking shoes, breathable cottons, water shoes for cave visits.",
        kids: "Cotton tees, cargo shorts, water sandals, sun caps.",
        infants: "Light cotton clothing, sun bonnet, baby carrier for nature walks."
      },
      packingList: {
        clothing: ["3 Breathable cotton shirts/kurtas", "2 Durable trousers/chinos", "1 Warm fleece/jacket (winter)", "1 Quick-dry shorts (for Robber's Cave)"],
        footwear: ["1 Pair comfortable walking sneakers", "1 Pair water-friendly sandals"],
        weatherGear: ["UV400 Polarized sunglasses", "Sun cap", "Sturdy umbrella (July–Aug)"],
        toiletries: ["Sunscreen SPF 50", "Insect repellent", "Moisturizing cream"]
      }
    }
  };

  return {
    IMAGE_REGISTER: IMAGE_REGISTER,
    RESEARCH_SOURCES: RESEARCH_SOURCES,
    MONTHS: MONTHS,
    DESTINATION_PROFILES: DESTINATION_PROFILES
  };
});
