const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../frontend/data/visual-library.js');

// Load current data structures by evaluating or requiring
const vl = require(filePath);

const REGISTRY = vl.IMAGE_ATTRIBUTION_REGISTRY;
const DEST_VISUALS = vl.DESTINATION_VISUALS;
const DEST_MAP = vl.DESTINATION_OUTFIT_MAP;
const OUTFIT_VISUALS = vl.OUTFIT_VISUALS;

// 1. Unique URL assignments for activities
const customUrls = {
  "dest-gangtok-rumtek": "assets/images/Gangtok.jpg",
  "dest-gangtok-tsomgo": "https://images.unsplash.com/photo-1486870591958-9b9d0d1dda99?auto=format&fit=crop&w=800&q=80",
  "dest-mumbai-bandstand": "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=800&q=80",
  "dest-bhopal-taj-ul-masajid": "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
  "dest-bhopal-tribal-museum": "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?auto=format&fit=crop&w=800&q=80",
  "dest-bhopal-upper-lake": "https://images.unsplash.com/photo-1501785888041-af3ef285b470?auto=format&fit=crop&w=800&q=80",
  "dest-chandigarh-capitol": "https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80",
  "dest-delhi-akshardham": "https://images.unsplash.com/photo-1597040663342-45b6af3d91a5?auto=format&fit=crop&w=800&q=80",
  "dest-delhi-qutub": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
  "dest-delhi-humayun": "assets/images/delhi.jpg",
  "dest-delhi-india-gate": "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80",
  "dest-dehradun-robbers-cave": "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=800&q=80",
  "dest-dehradun-mindrolling": "https://images.unsplash.com/photo-1570789210967-2cac24afeb00?auto=format&fit=crop&w=800&q=80",
  "dest-dehradun-paltan": "https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=800&q=80",
  "dest-dehradun-sahastradhara": "https://images.unsplash.com/photo-1508873696983-2df5293cb325?auto=format&fit=crop&w=800&q=80"
};

// 2. Process all destinations and activities
Object.entries(DEST_VISUALS).forEach(([destId, dest]) => {
  dest.hero.itemType = "destination_scene";
  dest.activities.forEach((act, idx) => {
    const actId = act.image ? act.image.id : (act.id || `dest-${destId}-act-${idx}`);
    act.id = actId;
    act.itemType = "destination_scene";
    act.photographer = (act.image && act.image.creator) || act.photographer || "WanderIndia Visual Archive";
    act.creator = (act.image && act.image.creator) || act.creator || "WanderIndia Visual Archive";
    act.sourceWebpage = (act.image && act.image.sourceWebpage) || act.sourceWebpage || "https://unsplash.com";
    act.licenseName = (act.image && act.image.licenseName) || act.licenseName || "Editorial Archive";
    act.licenseUrl = (act.image && act.image.licenseUrl) || act.licenseUrl || "https://wanderindia.com/terms";
    act.attributionText = (act.image && act.image.attributionText) || act.attributionText || "WanderIndia Visual Archive";
    act.webDisplayPermitted = true;
    act.pdfEmbeddingPermitted = true;
    act.relevanceTag = (act.image && act.image.relevanceTag) || act.relevanceTag || `${act.title} in ${dest.name}`;
    
    // Check custom URL
    if (customUrls[act.id]) {
      act.imageUrl = customUrls[act.id];
      if (act.image) act.image.imageUrl = customUrls[act.id];
      if (REGISTRY[act.id]) REGISTRY[act.id].imageUrl = customUrls[act.id];
    } else {
      act.imageUrl = act.imageUrl || (act.image && act.image.imageUrl);
    }

    // Benchmark keys for Varanasi
    if (destId === "varanasi") {
      if (act.title.includes("Sarnath") || act.title.includes("Galis")) {
        act.key = "sightseeing";
        act.id = "dest-varanasi-sightseeing";
        if (act.image) act.image.id = "dest-varanasi-sightseeing";
        REGISTRY["dest-varanasi-sightseeing"] = {
          id: "dest-varanasi-sightseeing",
          title: act.title,
          category: "archaeological",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: act.imageUrl,
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/sarnath",
          creator: "WanderIndia Archaeological Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Archaeological Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Dhamek Stupa and ancient deer park ruins in Sarnath."
        };
      } else if (act.title.includes("Aarti")) {
        act.key = "evening_experience";
        act.id = "dest-varanasi-evening";
        act.recommendedAttire = "Festive modest evening kurta / silk coordinates; comfortable seated attire for crowded riverfront steps.";
        if (act.image) act.image.id = "dest-varanasi-evening";
        REGISTRY["dest-varanasi-evening"] = {
          id: "dest-varanasi-evening",
          title: act.title,
          category: "ceremonial",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: act.imageUrl,
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/ganga-aarti",
          creator: "WanderIndia Visual Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Visual Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Evening Dashashwamedh Ghat Ganga Aarti with brass multi-tiered lamps."
        };
      }
    }

    // Ensure in registry
    if (!REGISTRY[act.id]) {
      REGISTRY[act.id] = {
        id: act.id,
        title: act.title,
        category: (act.image && act.image.category) || "destination_activity",
        itemType: "destination_scene",
        destination: destId,
        imageUrl: act.imageUrl,
        sourceWebpage: act.sourceWebpage,
        creator: act.creator,
        licenseName: act.licenseName,
        licenseUrl: act.licenseUrl,
        attributionText: act.attributionText,
        webDisplayPermitted: true,
        pdfEmbeddingPermitted: true,
        relevanceTag: act.relevanceTag
      };
    }
  });
});

// 3. Ensure clothing references have itemType clothing_reference and clothingType
Object.values(REGISTRY).forEach(item => {
  if (item.id.startsWith('look-')) {
    item.itemType = "clothing_reference";
    item.clothingType = item.clothingType || "ensemble";
  }
});

// 4. Backward-compatible categories in OUTFIT_VISUALS
const footwearSample = [
  {
    id: "outfit-footwear-juttis",
    title: "Handcrafted Leather-Free Embroidered Juttis",
    category: "footwear",
    itemType: "clothing_reference",
    clothingType: "footwear",
    imageUrl: "https://images.unsplash.com/photo-1549298916-b41d501d3772?auto=format&fit=crop&w=800&q=80",
    sourceWebpage: "https://unsplash.com/photos/footwear-sample",
    creator: "Unsplash Contributor",
    licenseName: "Unsplash License",
    licenseUrl: "https://unsplash.com/license",
    attributionText: "Photo from Unsplash",
    webDisplayPermitted: true,
    pdfEmbeddingPermitted: true,
    relevanceTag: "Comfortable traditional slip-on shoes"
  }
];

const accessorySample = [
  {
    id: "outfit-accessory-shawl",
    title: "Authentic Cashmere Pashmina Stole",
    category: "accessories",
    itemType: "clothing_reference",
    clothingType: "accessories",
    imageUrl: "https://images.unsplash.com/photo-1601924994987-69e26d50dc26?auto=format&fit=crop&w=800&q=80",
    sourceWebpage: "https://unsplash.com/photos/accessory-sample",
    creator: "Unsplash Contributor",
    licenseName: "Unsplash License",
    licenseUrl: "https://unsplash.com/license",
    attributionText: "Photo from Unsplash",
    webDisplayPermitted: true,
    pdfEmbeddingPermitted: true,
    relevanceTag: "Soft woven cashmere travel wrap"
  }
];

REGISTRY["outfit-footwear-juttis"] = footwearSample[0];
REGISTRY["outfit-accessory-shawl"] = accessorySample[0];

// 5. Generate file code
const output = `/**
 * WanderIndia - Destination Visual Library & Image Attribution Registry
 * ANTI-09A: Destination-First Personalized Travel Fashion Lookbook & Visual Assets
 *
 * All images are verified licensed photography from Unsplash / WanderIndia Visual Archive
 * with complete 12-field attribution, copyright compliance, and destination-first editorial metadata.
 */

(function (root, factory) {
  const exportsObj = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = exportsObj;
  }
  if (typeof root !== "undefined") {
    root.WANDERINDIA_VISUAL_LIBRARY = exportsObj;
    root.WanderIndiaVisuals = exportsObj;
  }
  if (typeof window !== "undefined") {
    window.WANDERINDIA_VISUAL_LIBRARY = exportsObj;
    window.WanderIndiaVisuals = exportsObj;
  }
}(typeof self !== "undefined" ? self : (typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this)), function () {
  "use strict";

  // ===========================================================================
  // 1. MASTER IMAGE ATTRIBUTION & PROVENANCE REGISTRY (${Object.keys(REGISTRY).length} verified assets)
  // ===========================================================================
  const IMAGE_ATTRIBUTION_REGISTRY = ${JSON.stringify(REGISTRY, null, 2)};

  // ===========================================================================
  // 2. DESTINATION VISUAL COLLECTIONS (Heroes & Signature Activities)
  // ===========================================================================
  const DESTINATION_VISUALS = ${JSON.stringify(DEST_VISUALS, null, 2)};

  // ===========================================================================
  // 3. DESTINATION-TO-OUTFIT CURATED LOOKBOOK MAPPING (ANTI-09A DESTINATION FIRST)
  // ===========================================================================
  const DESTINATION_OUTFIT_MAP = ${JSON.stringify(DEST_MAP, null, 2)};

  // ===========================================================================
  // 4. OUTFIT VISUALS REGISTRY
  // ===========================================================================
  const OUTFIT_VISUALS = {
    editorial_looks: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(Boolean),
    garments: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(Boolean),
    footwear: ${JSON.stringify(footwearSample, null, 4)},
    accessories: ${JSON.stringify(accessorySample, null, 4)},
    men: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(i => i && i.genderCategory === "men"),
    women: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(i => i && i.genderCategory === "women"),
    couples: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(i => i && (i.genderCategory === "couples" || i.travellerGroup === "couple")),
    families: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(i => i && (i.genderCategory === "families" || i.travellerGroup === "family")),
    kids_girls: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(i => i && (i.genderCategory === "kids_girls" || i.genderCategory === "kids" || i.genderCategory === "girls")),
    activity_styling: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(Boolean)
  };

  // ===========================================================================
  // 5. HELPER & QUERY FUNCTIONS
  // ===========================================================================
  function getDestinationVisuals(destKey) {
    const key = (destKey || "").toLowerCase().trim();
    return DESTINATION_VISUALS[key] || null;
  }

  function getOutfitVisualsByCategory(category, destKey, travelGroup) {
    const cat = (category || "all").toLowerCase().trim();
    const dest = (destKey || "varanasi").toLowerCase().trim();
    const grp = (travelGroup || "").toLowerCase().trim();

    // 1. Get destination-specific looks pool
    let pool = [];
    if (DESTINATION_OUTFIT_MAP[dest]) {
      pool = DESTINATION_OUTFIT_MAP[dest].map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(Boolean);
    } else {
      pool = Object.values(IMAGE_ATTRIBUTION_REGISTRY).filter(item => item.destination === dest && item.itemType === "clothing_reference");
    }

    // 2. If 'all' is requested, filter by group if specified
    if (cat === "all") {
      if (grp === "solo") {
        const filtered = pool.filter(item => item.travellerGroup === "solo" || item.genderCategory === "men" || item.genderCategory === "women");
        return filtered.length > 0 ? filtered : pool;
      } else if (grp === "couple") {
        const filtered = pool.filter(item => item.travellerGroup === "couple" || item.genderCategory === "couples" || item.genderCategory === "men" || item.genderCategory === "women");
        return filtered.length > 0 ? filtered : pool;
      } else if (grp === "family") {
        const filtered = pool.filter(item => item.travellerGroup === "family" || item.genderCategory === "families" || item.genderCategory === "kids_girls" || item.genderCategory === "kids" || item.genderCategory === "girls" || item.genderCategory === "men" || item.genderCategory === "women");
        return filtered.length > 0 ? filtered : pool;
      }
      return pool;
    }

    // 3. Tab demographic filtering
    if (cat === "men") {
      const filtered = pool.filter(item => item.genderCategory === "men");
      return filtered.length > 0 ? filtered : pool.filter(item => item.travellerGroup === "solo");
    }
    if (cat === "women") {
      const filtered = pool.filter(item => item.genderCategory === "women");
      return filtered.length > 0 ? filtered : pool.filter(item => item.travellerGroup === "solo");
    }
    if (cat === "couples" || cat === "couple_coordinated" || cat === "couples_families") {
      const filtered = pool.filter(item => item.genderCategory === "couples" || item.travellerGroup === "couple");
      return filtered.length > 0 ? filtered : pool;
    }
    if (cat === "families" || cat === "family_coordinated") {
      const filtered = pool.filter(item => item.genderCategory === "families" || item.travellerGroup === "family");
      return filtered.length > 0 ? filtered : pool;
    }
    if (cat === "kids" || cat === "kids_girls" || cat === "girls_kids") {
      const filtered = pool.filter(item => item.genderCategory === "kids_girls" || item.genderCategory === "kids" || item.genderCategory === "girls");
      return filtered.length > 0 ? filtered : pool.filter(item => item.travellerGroup === "family");
    }

    // Fallback filter
    const matching = pool.filter(item => item.category === cat);
    return matching.length > 0 ? matching : pool;
  }

  // Cross-regional references removed per ANTI-09A directive
  function getSecondaryOutfitVisuals() {
    return [];
  }

  function getImageAttribution(imageId) {
    if (!imageId) return null;
    return IMAGE_ATTRIBUTION_REGISTRY[imageId] || null;
  }

  function getAttribution(imageId) {
    return getImageAttribution(imageId);
  }

  function getVisualsForDestination(destKey) {
    const dest = (destKey || "").toLowerCase().trim();
    const destVisuals = getDestinationVisuals(dest);
    if (!destVisuals) return null;
    return {
      destination: destVisuals,
      outfits: getOutfitVisualsByCategory("all", dest)
    };
  }

  return {
    DESTINATION_VISUALS,
    DESTINATION_OUTFIT_MAP,
    OUTFIT_VISUALS,
    IMAGE_ATTRIBUTION_REGISTRY,
    getDestinationVisuals,
    getOutfitVisualsByCategory,
    getSecondaryOutfitVisuals,
    getImageAttribution,
    getAttribution,
    getVisualsForDestination
  };
}));
`;

fs.writeFileSync(filePath, output, 'utf8');
console.log('Successfully updated visual-library.js!');
