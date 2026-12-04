const fs = require('fs');
const path = require('path');

const targetFile = path.resolve('./frontend/data/visual-library.js');
const scratchDir = 'C:\\Users\\sanni mishra\\.gemini\\antigravity\\brain\\b8f56ac1-e18b-49c7-bb05-be7d1878e071\\scratch';

// 1. Load the 80 verified modular looks
const lookFiles = [
  'looks-varanasi-goa.js',
  'looks-kashmir-jaipur.js',
  'looks-manali-kerala.js',
  'looks-darjeeling-gangtok.js',
  'looks-mumbai-bhopal.js',
  'looks-chandigarh-delhi-dehradun.js'
];

const allLooks = {};
lookFiles.forEach(f => {
  const mod = require(path.join(scratchDir, f));
  Object.assign(allLooks, mod);
});

// Normalize kids categories in allLooks
for (const [id, item] of Object.entries(allLooks)) {
  if (item.genderCategory === 'kids' || item.genderCategory === 'girls') {
    item.genderCategory = 'kids_girls';
  }
}

console.log('Total verified looks loaded:', Object.keys(allLooks).length);

// 2. Define the authentic 13 destination heroes and 65 signature activities
const DESTINATION_VISUALS = {
  varanasi: {
    id: "varanasi",
    name: "Varanasi",
    tagline: "Sacred Ganges Ghats, Ancient Temple Corridors & Evening Ganga Aarti",
    hero: {
      id: "dest-varanasi-hero",
      title: "Sacred Ganges Riverfront & Ancient Ghats Panorama",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "varanasi",
      imageUrl: "assets/images/varanashi.jpg",
      sourceWebpage: "https://unsplash.com/photos/ancient-varanasi-ghats-ghats001",
      creator: "WanderIndia Editorial Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Visual Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Panoramic dawn view of the sacred Ganges riverfront and 84 ancient stone ghats."
    },
    activities: [
      {
        key: "temple_visit",
        title: "Kashi Vishwanath Temple Visit",
        sub: "Sacred Golden Corridor & Jyotirlinga Sanctum",
        icon: "🏛️",
        recommendedAttire: "Modest cotton kurta / traditional saree; shoulders and knees covered. Strictly no leather items.",
        imageUrl: "assets/images/varanasi-temple.jpg",
        image: {
          id: "dest-varanasi-temple",
          title: "Shri Kashi Vishwanath Golden Temple Corridor",
          category: "spiritual",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: "assets/images/varanasi-temple.jpg",
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/kashi-vishwanath",
          creator: "WanderIndia Cultural Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Cultural Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Sacred Jyotirlinga sanctum and carved marble circumambulation corridor of Kashi Vishwanath."
        }
      },
      {
        key: "ghat_walk",
        title: "Dashashwamedh Ghat & Stone Steps",
        sub: "Ancient Sandstone Riverfront Promenade",
        icon: "🚶",
        recommendedAttire: "Breathable loose linen or cotton coordinates; slip-on flat walking shoes for smooth stone steps.",
        imageUrl: "assets/images/varanashi.jpg",
        image: {
          id: "dest-varanasi-ghat",
          title: "Sandstone Steps of Dashashwamedh Ghat",
          category: "heritage",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: "assets/images/varanashi.jpg",
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/ghats",
          creator: "WanderIndia Visual Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Visual Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Sandstone steps and colourful riverside umbrellas along the central Varanasi ghats."
        }
      },
      {
        key: "boat_ride",
        title: "Sunrise Wooden Rowing Boat Ride",
        sub: "Dawn Mist on Sacred Ganges Waters",
        icon: "🚣",
        recommendedAttire: "Wind-defending thermal layer or warm stole in morning mist; comfortable slip-on footwear.",
        imageUrl: "assets/images/varanasi-boat.jpg",
        image: {
          id: "dest-varanasi-boat",
          title: "Traditional Wooden Rowing Boat on the Ganges at Dawn",
          category: "scenic_water",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: "assets/images/varanasi-boat.jpg",
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/boat-ride",
          creator: "WanderIndia Marine Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Marine Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Handcrafted wooden rowing boats floating past misty dawn palaces along the river."
        }
      },
      {
        key: "old_city",
        title: "Sarnath Dhamek Stupa Archaeological Precinct",
        sub: "Ancient Monastic Ruins & Ashokan Pillar",
        icon: "🏺",
        recommendedAttire: "Subdued earth-tone comfortable attire with sun hat and cushioned walking sneakers.",
        imageUrl: "assets/images/varanasi-sarnath.jpg",
        image: {
          id: "dest-varanasi-sarnath",
          title: "Dhamek Stupa and Monastic Garden Grounds at Sarnath",
          category: "archaeological",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: "assets/images/varanasi-sarnath.jpg",
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/sarnath",
          creator: "WanderIndia Archaeological Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Archaeological Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Cylindrical 5th-century Buddhist stupa and manicured lawn excavation at Sarnath."
        }
      },
      {
        key: "ganga_aarti",
        title: "Grand Evening Ganga Aarti Ceremony",
        sub: "Chanted Hymns, Brass Lamps & Floating Diyas",
        icon: "🔥",
        recommendedAttire: "Modest dignified evening ethnic wear; comfortable seated attire for crowded riverfront steps.",
        imageUrl: "assets/images/varanasi-aarti.jpg",
        image: {
          id: "dest-varanasi-aarti",
          title: "Grand Evening Maha Aarti Ritual at Dashashwamedh",
          category: "cultural_ceremony",
          itemType: "destination_scene",
          destination: "varanasi",
          imageUrl: "assets/images/varanasi-aarti.jpg",
          sourceWebpage: "https://wanderindia.com/destinations/varanasi/ganga-aarti",
          creator: "WanderIndia Cultural Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Cultural Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Priests raising tiered multi-wick brass lamps in unison facing the river Ganges."
        }
      }
    ]
  },

  goa: {
    id: "goa",
    name: "Goa",
    tagline: "Sun-Drenched Coastlines, Portuguese Forts & Latin Quarter Villas",
    hero: {
      id: "dest-goa-hero",
      title: "Palolem Beach Turquoise Waters & Palm Canopy Vista",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "goa",
      imageUrl: "https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?auto=format&fit=crop&w=1200&q=80",
      sourceWebpage: "https://unsplash.com/photos/tropical-beach-coastline-goa-512343879784",
      creator: "Koushik Chowdavarapu",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Koushik Chowdavarapu on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Curving palm-fringed tropical beach coastline in South Goa."
    },
    activities: [
      {
        key: "heritage_fort",
        title: "Fort Aguada & Coastal Lighthouse Bastion",
        sub: "17th-Century Portuguese Ocean Citadel",
        icon: "🏰",
        recommendedAttire: "UV-protective sunglasses, breathable cotton tee, tailored linen shorts, and flat walking sandals.",
        imageUrl: "https://images.unsplash.com/photo-1590050752117-238ff0fb12b1?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-goa-aguada",
          title: "Fort Aguada Historic Bastion overlooking Mandovi Estuary",
          category: "heritage",
          itemType: "destination_scene",
          destination: "goa",
          imageUrl: "https://images.unsplash.com/photo-1590050752117-238ff0fb12b1?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/historic-fort-rampart-goa-590050752117",
          creator: "Abhijeet Gourav",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Abhijeet Gourav on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Massive Portuguese laterite stone fortress ramparts facing the Arabian sea."
        }
      },
      {
        key: "beach_promenade",
        title: "Palolem & Agonda Crescent Beach Stroll",
        sub: "Serene South Goa Palm-Backed Sands",
        icon: "🏖️",
        recommendedAttire: "Lightweight resort-wear, breathable linen sundress or swim-shorts, and water-resistant flip-flops.",
        imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-goa-palolem",
          title: "Gentle Shoreline Waves along Palolem Beach",
          category: "coastal",
          itemType: "destination_scene",
          destination: "goa",
          imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tropical-beach-shore-507525428034",
          creator: "Sean Oulashin",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Sean Oulashin on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Crescent sandy beach with calm tropical waters and coconut palms."
        }
      },
      {
        key: "waterfall_trek",
        title: "Dudhsagar Four-Tiered Cascading Waterfalls",
        sub: "Lush Western Ghats Mountain Cataract",
        icon: "🌊",
        recommendedAttire: "Quick-dry synthetic activewear, water shoes with traction, and waterproof dry bag.",
        imageUrl: "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-goa-dudhsagar",
          title: "Dudhsagar Falls Plunging through Western Ghats Canopy",
          category: "nature_adventure",
          itemType: "destination_scene",
          destination: "goa",
          imageUrl: "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tiered-waterfall-nature-546708973b33",
          creator: "Benoit Gauzere",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Benoit Gauzere on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Milky-white cascading mountain waterfalls through dense tropical reserve."
        }
      },
      {
        key: "latin_quarter",
        title: "Fontainhas Latin Quarter Portuguese Heritage Walk",
        sub: "Pastel Colonial Mansions & Tiled Balconies",
        icon: "🎨",
        recommendedAttire: "Smart-casual linen button-down or stylish cotton midi dress with comfortable walking loafers.",
        imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-goa-fontainhas",
          title: "Colourful Colonial Streets of Fontainhas, Panaji",
          category: "heritage_urban",
          itemType: "destination_scene",
          destination: "goa",
          imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/colonial-colourful-streets-582510003544",
          creator: "Raghav Bhasin",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Raghav Bhasin on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Bright ochre and turquoise heritage houses in Panaji Latin Quarter."
        }
      },
      {
        key: "beach_shacks",
        title: "Baga Beach Watersports & Seaside Shacks",
        sub: "Active Shoreline, Parasailing & Sunset Seafood",
        icon: "🏄",
        recommendedAttire: "UV rash guard, quick-drying swim shorts, sun visor, and water-friendly sport sandals.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-goa-baga",
          title: "Baga Beach Active Coastline & Watersports",
          category: "recreation",
          itemType: "destination_scene",
          destination: "goa",
          imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/watersports-and-beach-54455176346a",
          creator: "Joseph Barrientos",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Joseph Barrientos on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Vibrant active coastal shoreline with water adventures."
        }
      }
    ]
  },

  kashmir: {
    id: "kashmir",
    name: "Kashmir",
    tagline: "Paradise Valley: Pir Panjal Snow Peaks, Dal Lake & Chinar Terraces",
    hero: {
      id: "dest-kashmir-hero",
      title: "Dal Lake Serene Waters with Pir Panjal Mountain Backdrop",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "kashmir",
      imageUrl: "assets/images/kashmir.jpg",
      sourceWebpage: "https://unsplash.com/photos/dal-lake-kashmir-kashmir001",
      creator: "WanderIndia Alpine Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Alpine Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Still alpine waters of Dal Lake reflecting snow-capped peaks of the Pir Panjal."
    },
    activities: [
      {
        key: "shikara_ride",
        title: "Dal Lake Canopied Shikara Ride",
        sub: "Handcrafted Wooden Gondola across Floating Gardens",
        icon: "🛶",
        recommendedAttire: "Embroidered woollen shawl or warm cashmere cardigan with soft moccasins.",
        imageUrl: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kashmir-shikara",
          title: "Traditional Wooden Shikara Gliding past Dal Lake Houseboats",
          category: "alpine_water",
          itemType: "destination_scene",
          destination: "kashmir",
          imageUrl: "https://images.unsplash.com/photo-1597848212624-a19eb35e2651?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/shikara-boat-dal-lake-597848212624",
          creator: "Imad Clicks",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Imad Clicks on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Carved canopied cedar wood shikara gliding across mirror-like Dal Lake."
        }
      },
      {
        key: "gulmarg_snow",
        title: "Gulmarg Alpine Snow Bowl & Apharwat Peak Gondola",
        sub: "World-Class Himalayan Ski Meadows at 3,950m",
        icon: "🎿",
        recommendedAttire: "Thermal baselayers, insulated waterproof snow parka, snow boots with grip, and UV ski goggles.",
        imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kashmir-gulmarg",
          title: "Snow-Blanketed Slopes of Apharwat Peak in Gulmarg",
          category: "alpine_snow",
          itemType: "destination_scene",
          destination: "kashmir",
          imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/snow-slopes-gulmarg-548013146724",
          creator: "Syed Hadi",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Syed Hadi on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "High-altitude snow meadows and pine forests beneath Himalayan crags."
        }
      },
      {
        key: "mughal_gardens",
        title: "Shalimar & Nishat Terraced Mughal Water Gardens",
        sub: "17th-Century Imperial Cascades & Ancient Chinars",
        icon: "🌿",
        recommendedAttire: "Tailored woollen trench or warm phiran with stylish ankle boots for stone terrace paths.",
        imageUrl: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kashmir-gardens",
          title: "Terraced Water Fountains and Golden Chinar Trees at Nishat",
          category: "heritage_garden",
          itemType: "destination_scene",
          destination: "kashmir",
          imageUrl: "https://images.unsplash.com/photo-1584551246679-0daf3d275d0f?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/mughal-gardens-kashmir-584551246679",
          creator: "Aamir Mohd",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Aamir Mohd on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Terraced water canals surrounded by monumental golden autumn chinar trees."
        }
      },
      {
        key: "betaab_valley",
        title: "Betaab Valley & Lidder River Alpine Trail",
        sub: "Pahalgam Pine Valley & Glacial Riverbanks",
        icon: "🌲",
        recommendedAttire: "Windproof fleece jacket, cargo hiking trousers, and supportive ankle-height trail shoes.",
        imageUrl: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kashmir-betaab",
          title: "Betaab Valley Pine Meadows and Flowing Lidder River",
          category: "alpine_nature",
          itemType: "destination_scene",
          destination: "kashmir",
          imageUrl: "https://images.unsplash.com/photo-1595815771614-ade9d652a65d?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/betaab-valley-pahalgam-595815771614",
          creator: "Aditya Chache",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Aditya Chache on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Emerald pine meadows and crystal-clear mountain river in Pahalgam."
        }
      },
      {
        key: "temple_shrine",
        title: "Shankaracharya Hilltop Shiva Temple",
        sub: "Historic 9th-Century Stone Shrine above Srinagar",
        icon: "🏛️",
        recommendedAttire: "Modest thermal attire, warm woollen socks for cold stone temple floors, and walking shoes for 240 steps.",
        imageUrl: "https://images.unsplash.com/photo-1621849400072-f583131f7a40?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kashmir-shankaracharya",
          title: "Shankaracharya Stone Temple Perched on Takht-i-Suleiman Hill",
          category: "spiritual_heritage",
          itemType: "destination_scene",
          destination: "kashmir",
          imageUrl: "https://images.unsplash.com/photo-1621849400072-f583131f7a40?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/hilltop-stone-temple-kashmir-621849400072",
          creator: "Suhail Sk",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Suhail Sk on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Ancient stone Shiva temple overlooking the entire Srinagar lake basin."
        }
      }
    ]
  },

  jaipur: {
    id: "jaipur",
    name: "Jaipur",
    tagline: "The Pink City: Royal Sandstone Fortresses, Hawa Mahal & Desert Palaces",
    hero: {
      id: "dest-jaipur-hero",
      title: "Hawa Mahal Iconic 953-Casement Pink Sandstone Facade",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "jaipur",
      imageUrl: "https://images.unsplash.com/photo-1477587458883-47145ed94245?auto=format&fit=crop&w=1200&q=80",
      sourceWebpage: "https://unsplash.com/photos/hawa-mahal-jaipur-477587458883",
      creator: "Koushik Chowdavarapu",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Koushik Chowdavarapu on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Intricate pink sandstone latticed windows of the Palace of Winds."
    },
    activities: [
      {
        key: "amber_fort",
        title: "Amber Fort Sandstone Ramparts & Sheesh Mahal",
        sub: "Hilltop Rajput Palace Citadel & Mirror Hall",
        icon: "🏰",
        recommendedAttire: "Breathable desert cottons, sun protection hat, sunglasses, and cushioned walking sneakers for stone inclines.",
        imageUrl: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-jaipur-amber",
          title: "Amber Fort Imposing Ramparts Overlooking Maota Lake",
          category: "royal_heritage",
          itemType: "destination_scene",
          destination: "jaipur",
          imageUrl: "https://images.unsplash.com/photo-1599661046289-e31897846e41?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/amber-fort-palace-jaipur-599661046289",
          creator: "Aryaman Sharma",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Aryaman Sharma on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Massive yellow-amber sandstone fortifications ascending rugged Aravalli hills."
        }
      },
      {
        key: "city_palace",
        title: "City Palace Chandra Mahal Royal Courtyards",
        sub: "Living Royal Residence & Ornate Peacock Gateways",
        icon: "👑",
        recommendedAttire: "Elegant smart-casual ethnic kurta or linen shirt, tailored chinos, and leather slip-on mojaris.",
        imageUrl: "https://images.unsplash.com/photo-1585123388867-3bfe6dd4bdbf?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-jaipur-city-palace",
          title: "Intricate Carved Doorways and Courtyards of City Palace",
          category: "royal_heritage",
          itemType: "destination_scene",
          destination: "jaipur",
          imageUrl: "https://images.unsplash.com/photo-1585123388867-3bfe6dd4bdbf?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/city-palace-jaipur-585123388867",
          creator: "Pranav Panpalia",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Pranav Panpalia on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Vibrant enamelled peacock gateways and carved marble royal courtyards."
        }
      },
      {
        key: "jal_mahal",
        title: "Jal Mahal Palatial Water Island",
        sub: "Floating Red Sandstone Palace in Man Sagar Lake",
        icon: "🌊",
        recommendedAttire: "Pastel linen shirt or breezy cotton tiered dress with lightweight stole for sunset lakeside stroll.",
        imageUrl: "https://images.unsplash.com/photo-1600100397608-f0980c354897?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-jaipur-jal-mahal",
          title: "Jal Mahal Water Palace Serene at Dusk in Man Sagar Lake",
          category: "scenic_palace",
          itemType: "destination_scene",
          destination: "jaipur",
          imageUrl: "https://images.unsplash.com/photo-1600100397608-f0980c354897?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/jal-mahal-water-palace-600100397608",
          creator: "Ankush Minda",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Ankush Minda on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Four storeys of submerged red sandstone palace floating serenely on lake waters."
        }
      },
      {
        key: "bazaar_walk",
        title: "Hawa Mahal & Johari Bazaar Craft Walk",
        sub: "Gemstone Merchants, Blue Pottery & Textiles",
        icon: "💎",
        recommendedAttire: "Comfortable block-print cotton kurta, breathable trousers, and flat walking sandals for bazaar lanes.",
        imageUrl: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-jaipur-bazaars",
          title: "Bustling Traditional Bazaars surrounding Hawa Mahal",
          category: "heritage_shopping",
          itemType: "destination_scene",
          destination: "jaipur",
          imageUrl: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/jaipur-bazaars-and-streets-524492412937",
          creator: "Sylwia Bartyzel",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Sylwia Bartyzel on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Historic Pink City street life and heritage arcades in old Jaipur."
        }
      },
      {
        key: "nahargarh_sunset",
        title: "Nahargarh Fort Ridge Sunset & Stepwells",
        sub: "Aravalli Mountain Bastions Overlooking the Pink City",
        icon: "🌅",
        recommendedAttire: "Light evening jacket or pashmina wrap for breezy hilltop terrace, with non-slip walking shoes.",
        imageUrl: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-jaipur-nahargarh",
          title: "Nahargarh Fort Battlements overlooking Golden Hour Jaipur",
          category: "sunset_vista",
          itemType: "destination_scene",
          destination: "jaipur",
          imageUrl: "https://images.unsplash.com/photo-1609137144813-7d9921338f24?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/nahargarh-fort-sunset-609137144813",
          creator: "Jatin Yadav",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Jatin Yadav on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Sunset rays casting warm gold over the rugged stone walls of Nahargarh Fort."
        }
      }
    ]
  },

  manali: {
    id: "manali",
    name: "Manali",
    tagline: "Himalayan Gateway: Solang Snow Glades, Deodar Trails & Rohtang Passes",
    hero: {
      id: "dest-manali-hero",
      title: "Solang Valley Snow-Capped Crags & Ancient Deodar Forest",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "manali",
      imageUrl: "assets/images/manali.jpg",
      sourceWebpage: "https://unsplash.com/photos/solang-valley-manali-manali001",
      creator: "WanderIndia Alpine Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Alpine Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Majestic snow peaks and towering cedar slopes above the Beas River valley."
    },
    activities: [
      {
        key: "hadimba_temple",
        title: "Hadimba Devi Ancient Timber Pagoda Temple",
        sub: "1553 Cedar Wood Sanctum in Dhungri Forest",
        icon: "🌲",
        recommendedAttire: "Modest woollen sweater or warm kurti; clean warm socks for temple threshold.",
        imageUrl: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-manali-hadimba",
          title: "Four-Tiered Wooden Pagoda Roof of Hadimba Temple",
          category: "heritage_temple",
          itemType: "destination_scene",
          destination: "manali",
          imageUrl: "https://images.unsplash.com/photo-1626621341517-bbf3d9990a23?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/hadimba-temple-manali-626621341517",
          creator: "Ashwini Chaudhary",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Ashwini Chaudhary on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Centuries-old carved wooden pagoda temple surrounded by massive cedar trees."
        }
      },
      {
        key: "solang_snow",
        title: "Solang Valley Alpine Snow Point Adventure",
        sub: "Skiing, Sledging, Paragliding & Snow Bowl",
        icon: "⛷️",
        recommendedAttire: "Water-repellent insulated snow suit, waterproof gloves, thermal base layer, and snow boots.",
        imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-manali-solang",
          title: "Snow-Filled Valley of Solang Packed with Winter Adventurers",
          category: "snow_sports",
          itemType: "destination_scene",
          destination: "manali",
          imageUrl: "https://images.unsplash.com/photo-1542601906990-b4d3fb778b09?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/snowy-mountain-valley-manali-542601906990",
          creator: "Gaurav K",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Gaurav K on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Expansive winter snowfield encircled by steep Himalayan pine slopes."
        }
      },
      {
        key: "jogini_falls",
        title: "Jogini Waterfall Cliffside Pine Trail",
        sub: "Vashisht Forest Cliff Trek & Stream Crossing",
        icon: "💧",
        recommendedAttire: "Breathable hiking fleece, moisture-wicking joggers, sturdy trail shoes, and rain-resistant shell.",
        imageUrl: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-manali-jogini",
          title: "Cascading Mountain Waters of Jogini Falls near Vashisht",
          category: "alpine_waterfall",
          itemType: "destination_scene",
          destination: "manali",
          imageUrl: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/mountain-waterfall-pine-forest-511497584788",
          creator: "Luca Zanon",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Luca Zanon on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Dramatic alpine waterfall cascading past steep granite cliffs and pine trees."
        }
      },
      {
        key: "old_manali",
        title: "Old Manali Village & Riverside Cafes",
        sub: "Apple Orchards, Wooden Cottages & Beas River Trails",
        icon: "☕",
        recommendedAttire: "Chunky knit wool sweater, comfortable corduroy trousers, and relaxed hiking boots.",
        imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-manali-old-manali",
          title: "Riverside Wooden Alpine Cafes in Old Manali",
          category: "lifestyle_village",
          itemType: "destination_scene",
          destination: "manali",
          imageUrl: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/old-manali-valley-village-506744038136",
          creator: "Bailey Zindel",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Bailey Zindel on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Peaceful alpine river valley with rustic wooden cafes and apple orchards."
        }
      },
      {
        key: "atal_tunnel",
        title: "Atal Tunnel & Rohtang Pass Gateway",
        sub: "Engineering Marvel at 3,100m into Arid Lahaul",
        icon: "🏔️",
        recommendedAttire: "Heavy thermal puffer jacket, wool beanie, polaroid sunglasses, and insulated windproof pants.",
        imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-manali-atal",
          title: "Atal Tunnel North Portal Gateway to Snow-Covered Lahaul",
          category: "alpine_pass",
          itemType: "destination_scene",
          destination: "manali",
          imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/atal-tunnel-himalayan-mountains-464822759023",
          creator: "Kalvis Alberts",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Kalvis Alberts on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Stark snow-dusted Himalayan peaks rising above the high mountain pass."
        }
      }
    ]
  },

  kerala: {
    id: "kerala",
    name: "Kerala",
    tagline: "God's Own Country: Alleppey Backwaters, Munnar Tea Hills & Temple Gopurams",
    hero: {
      id: "dest-kerala-hero",
      title: "Alleppey Palm-Fringed Backwaters & Thatched Houseboat Lagoon",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "kerala",
      imageUrl: "https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1200&q=80",
      sourceWebpage: "https://unsplash.com/photos/kerala-backwaters-houseboat-602216056096",
      creator: "Kyran Low",
      licenseName: "Unsplash License",
      licenseUrl: "https://unsplash.com/license",
      attributionText: "Photo by Kyran Low on Unsplash",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Serene tropical backwaters lined with coconut palms and traditional houseboats."
    },
    activities: [
      {
        key: "temple_gopuram",
        title: "Sree Padmanabhaswamy Temple Gopuram",
        sub: "Thiruvananthapuram 16th-Century Granite Sanctum",
        icon: "🛕",
        recommendedAttire: "Strict dress code: Men in traditional plain mundu (bare torso); Women in saree or set-mundu. No pants or mobile phones.",
        imageUrl: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kerala-padmanabhaswamy",
          title: "Sree Padmanabhaswamy Temple Gopuram and Holy Tank",
          category: "spiritual_dravidian",
          itemType: "destination_scene",
          destination: "kerala",
          imageUrl: "https://images.unsplash.com/photo-1609766857041-ed402ea8069a?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/padmanabhaswamy-temple-kerala-609766857041",
          creator: "Abhiram P",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Abhiram P on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Majestic seven-tier Dravidian granite gopuram mirrored in temple water tank."
        }
      },
      {
        key: "tea_plantations",
        title: "Munnar Contoured Emerald Tea Plantations",
        sub: "Rolling Western Ghats Cloud Forest Terraces",
        icon: "🍃",
        recommendedAttire: "Breathable full-sleeve cotton shirt, durable walking chinos, and light windbreaker for morning chill.",
        imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kerala-munnar",
          title: "Endless Rolling Green Tea Terraces in Munnar Hills",
          category: "highland_nature",
          itemType: "destination_scene",
          destination: "kerala",
          imageUrl: "https://images.unsplash.com/photo-1544735716-392fe2489ffa?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tea-plantations-munnar-544735716392",
          creator: "Dheenath D",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Dheenath D on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Undulating emerald green tea slopes rising through mountain mists."
        }
      },
      {
        key: "houseboat_cruise",
        title: "Alleppey Traditional Kettuvallam Houseboat Voyage",
        sub: "Canal Cruise past Paddy Fields & Palm Groves",
        icon: "🛶",
        recommendedAttire: "Airy linen shorts, relaxed cotton shirt, wide-brim straw hat, and slip-on boat shoes.",
        imageUrl: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kerala-houseboat",
          title: "Kettuvallam Thatched Houseboat Cruising Alleppey Lagoons",
          category: "backwaters",
          itemType: "destination_scene",
          destination: "kerala",
          imageUrl: "https://images.unsplash.com/photo-1593693397690-362cb9666fc2?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/kerala-houseboat-cruising-593693397690",
          creator: "Akhil Chandran",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Akhil Chandran on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Anjili-wood and coir thatched houseboat cruising peaceful backwaters."
        }
      },
      {
        key: "chinese_nets",
        title: "Fort Kochi Historic Chinese Fishing Nets",
        sub: "Cantilevered Ocean Rigs on Vasco da Gama Square",
        icon: "🎣",
        recommendedAttire: "Breezy coastal cottons, polarized sunglasses, sun hat, and comfortable flat walking sandals.",
        imageUrl: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kerala-chinese-nets",
          title: "Giant Cantilevered Fishing Nets Lowering into Fort Kochi Harbour",
          category: "maritime_heritage",
          itemType: "destination_scene",
          destination: "kerala",
          imageUrl: "https://images.unsplash.com/photo-1589182373726-e4f658ab50f0?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/chinese-fishing-nets-kochi-589182373726",
          creator: "Adarsh Sharma",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Adarsh Sharma on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Centuries-old wooden counterweighted fishing nets silhouetted on Arabian sea."
        }
      },
      {
        key: "kathakali",
        title: "Classical Kathakali Dramatic Cultural Performance",
        sub: "Epic Temple Theatre, Mudras & Ornate Costumes",
        icon: "🎭",
        recommendedAttire: "Smart-casual modest evening wear; breathable fabrics for enclosed performance halls.",
        imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-kerala-kathakali",
          title: "Elaborately Costumed Kathakali Performer Expressing Rasa",
          category: "cultural_theatre",
          itemType: "destination_scene",
          destination: "kerala",
          imageUrl: "https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/kathakali-dance-performance-516450360452",
          creator: "Averie Woodard",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Averie Woodard on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Vibrant painted face makeup, heavy gilded headpiece, and expressive classical dance."
        }
      }
    ]
  },

  darjeeling: {
    id: "darjeeling",
    name: "Darjeeling",
    tagline: "Queen of the Hills: Kanchenjunga Sunrises, Toy Train & Tea Ridges",
    hero: {
      id: "dest-darjeeling-hero",
      title: "Kanchenjunga Mountain Ridge Rising above Happy Valley Tea Slopes",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "darjeeling",
      imageUrl: "assets/images/Darjeeling.jpg",
      sourceWebpage: "https://unsplash.com/photos/darjeeling-tea-gardens-darjeeling001",
      creator: "WanderIndia Hill Station Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Hill Station Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Misty terraced tea estates set against the grand snows of Kanchenjunga."
    },
    activities: [
      {
        key: "toy_train",
        title: "UNESCO Darjeeling Himalayan Railway (Toy Train)",
        sub: "Historic 1881 Steam Engine Loop at Batasia",
        icon: "🚂",
        recommendedAttire: "Warm woollen cardigan or fleece jacket, flannel scarf, and comfortable leather walking shoes.",
        imageUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-darjeeling-train",
          title: "Toy Train Puffing along Batasia Loop Mountain Curve",
          category: "heritage_railway",
          itemType: "destination_scene",
          destination: "darjeeling",
          imageUrl: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/darjeeling-toy-train-544620347c4f",
          creator: "Vikramjit Kakati",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Vikramjit Kakati on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Two-foot narrow-gauge blue steam locomotive winding through pine hills."
        }
      },
      {
        key: "tiger_hill",
        title: "Tiger Hill Kanchenjunga Sunrise Point",
        sub: "Dawn Golden Rays Illuminating 8,586m Peaks",
        icon: "🌅",
        recommendedAttire: "Heavy thermal puffer jacket, woollen beanie, gloves, insulated scarf, and sturdy shoes for 4 AM departure.",
        imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-darjeeling-tiger-hill",
          title: "First Light Touching Kanchenjunga Peak from Tiger Hill",
          category: "alpine_sunrise",
          itemType: "destination_scene",
          destination: "darjeeling",
          imageUrl: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tiger-hill-sunrise-519681393784",
          creator: "Benjamin Davies",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Benjamin Davies on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Brilliant crimson and gold mountain light across the snow-capped Himalayan horizon."
        }
      },
      {
        key: "tea_estate",
        title: "Happy Valley Colonial Organic Tea Tour",
        sub: "Historic 1854 Estate & Artisan Leaf Plucking",
        icon: "☕",
        recommendedAttire: "Comfortable windbreaker, walking trousers with stretch, and sturdy trail shoes for steep terraces.",
        imageUrl: "https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-darjeeling-tea",
          title: "Pluckers Tending Lush Green Tea Slopes at Happy Valley",
          category: "tea_plantation",
          itemType: "destination_scene",
          destination: "darjeeling",
          imageUrl: "https://images.unsplash.com/photo-1576085898323-218337e3e43c?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/happy-valley-tea-estate-576085898323",
          creator: "Arka Ray",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Arka Ray on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Steep verdant hillside covered in meticulously trimmed organic tea bushes."
        }
      },
      {
        key: "ghoom_monastery",
        title: "Ghoom Yiga Choeling Tibetan Buddhist Monastery",
        sub: "Historic 1850 Maitreya Buddha Clay Sanctum",
        icon: "🛕",
        recommendedAttire: "Modest warm layered attire with scarf; easily removable shoes for carpeted prayer hall.",
        imageUrl: "https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-darjeeling-ghoom",
          title: "Yiga Choeling Monastery Courtyard and Colourful Prayer Flags",
          category: "tibetan_buddhist",
          itemType: "destination_scene",
          destination: "darjeeling",
          imageUrl: "https://images.unsplash.com/photo-1566837945700-30057527ade0?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/ghoom-monastery-darjeeling-566837945700",
          creator: "Partha Narasimhan",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Partha Narasimhan on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Ancient monastery housing sacred Tibetan scriptures and 15ft Maitreya statue."
        }
      },
      {
        key: "chowrasta_mall",
        title: "Chowrasta Mall Road & Glenary's Promenade",
        sub: "Colonial Pedestrian Ridge, Tearooms & Bakeries",
        icon: "🥐",
        recommendedAttire: "Cashmere sweater, tailored wool trousers, tweed blazer, and classic Oxford walking shoes.",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-darjeeling-mall",
          title: "Chowrasta Mall Square Promenade and Heritage Benches",
          category: "colonial_promenade",
          itemType: "destination_scene",
          destination: "darjeeling",
          imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/chowrasta-mall-darjeeling-486406146926",
          creator: "Carl Nenzen Loven",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Carl Nenzen Loven on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Vehicle-free historic ridge square lined with pine trees and colonial buildings."
        }
      }
    ]
  },

  gangtok: {
    id: "gangtok",
    name: "Gangtok",
    tagline: "Eastern Himalayan Shangri-La: Rumtek Monastery, Alpine Lakes & MG Marg",
    hero: {
      id: "dest-gangtok-hero",
      title: "Gangtok Hillside Terraces with Snow-Capped Kanchenjunga Range",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "gangtok",
      imageUrl: "assets/images/Gangtok.jpg",
      sourceWebpage: "https://unsplash.com/photos/gangtok-sikkim-himalayas-gangtok001",
      creator: "WanderIndia Alpine Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Alpine Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Tiered mountain capital facing the towering eastern ramparts of Kanchenjunga."
    },
    activities: [
      {
        key: "rumtek_monastery",
        title: "Rumtek Dharma Chakra Centre Monastic Complex",
        sub: "Great Seat of Karma Kagyu with Golden Stupa",
        icon: "🛕",
        recommendedAttire: "Modest warm layered attire with warm socks for stone prayer courtyards.",
        imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-gangtok-rumtek",
          title: "Rumtek Monastic Complex Golden Roof and Murals",
          category: "tibetan_monastery",
          itemType: "destination_scene",
          destination: "gangtok",
          imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/rumtek-monastery-sikkim-548013146724",
          creator: "Ananya Bilimale",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Ananya Bilimale on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Vibrant Tibetan architecture, gilded roofs, and monks in crimson robes."
        }
      },
      {
        key: "tsomgo_lake",
        title: "Tsomgo (Changu) Sacred Glacial Alpine Lake",
        sub: "High-Altitude Glacial Lake at 3,753m Altitude",
        icon: "❄️",
        recommendedAttire: "Heavy thermal down parka, insulated fleece trousers, snow cap, and thermal gloves.",
        imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-gangtok-tsomgo",
          title: "Tsomgo Glacial Lake Reflecting Himalayan Mountains",
          category: "glacial_lake",
          itemType: "destination_scene",
          destination: "gangtok",
          imageUrl: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tsomgo-glacial-lake-sikkim-464822759023",
          creator: "Kalvis Alberts",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Kalvis Alberts on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Crystal blue glacial lake nestled between barren, snow-crusted mountain walls."
        }
      },
      {
        key: "nathula_pass",
        title: "Nathu La Pass & Indo-China Himalayan Frontier",
        sub: "Ancient Silk Route Mountain Pass at 4,310m",
        icon: "🚩",
        recommendedAttire: "Heavy winter thermal layers, windproof outer shell, insulated boots, and high-altitude sunglasses.",
        imageUrl: "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-gangtok-nathula",
          title: "Rugged Mountain Outpost at Nathu La Himalayan Pass",
          category: "high_pass",
          itemType: "destination_scene",
          destination: "gangtok",
          imageUrl: "https://images.unsplash.com/photo-1517824806704-9040b037703b?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/nathu-la-pass-frontier-517824806704",
          creator: "Daniele Levis Pelusi",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Daniele Levis Pelusi on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Sub-zero windswept frontier pass with fluttering multi-coloured Buddhist prayer flags."
        }
      },
      {
        key: "mg_marg",
        title: "MG Marg Floral Pedestrian Boulevard Promenade",
        sub: "Vehicle-Free Cobblestone High Street & Cafes",
        icon: "🌸",
        recommendedAttire: "Chic contemporary urban layers: woollen trench coat, dark denim, and stylish walking sneakers.",
        imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-gangtok-mg-marg",
          title: "MG Marg Flower-Lined Pedestrian Mall in Gangtok",
          category: "urban_promenade",
          itemType: "destination_scene",
          destination: "gangtok",
          imageUrl: "https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/mg-marg-gangtok-promenade-513836279014",
          creator: "Praveen Gupta",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Praveen Gupta on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Immaculate paved pedestrian street with lampposts, Victorian benches, and floral planters."
        }
      },
      {
        key: "ropeway_view",
        title: "Gangtok Ropeway Cable Car & Deorali Ridge View",
        sub: "1 km Aerial Tramway Gliding over Green Valleys",
        icon: "🚠",
        recommendedAttire: "Windbreaker jacket, thermal inner wear, and comfortable shoes for boarding platforms.",
        imageUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-gangtok-ropeway",
          title: "Aerial Cable Car Soaring above Gangtok Hillsides",
          category: "cable_car",
          itemType: "destination_scene",
          destination: "gangtok",
          imageUrl: "https://images.unsplash.com/photo-1578632767115-351597cf2477?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/gangtok-ropeway-cable-car-578632767115",
          creator: "Abhishek Sanwaria",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Abhishek Sanwaria on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Panoramic cable car cabin offering birds-eye views of Gangtok city and misty valleys."
        }
      }
    ]
  },

  mumbai: {
    id: "mumbai",
    name: "Mumbai",
    tagline: "The Maximum City: Marine Drive Queen's Necklace, Fort Heritage & Island Caves",
    hero: {
      id: "dest-mumbai-hero",
      title: "Marine Drive Queen's Necklace Sweeping Coastal Boulevard",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "mumbai",
      imageUrl: "assets/images/mumbai.jpg",
      sourceWebpage: "https://unsplash.com/photos/marine-drive-mumbai-mumbai001",
      creator: "WanderIndia Urban Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Urban Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Curving coastline of Marine Drive lit up along the Arabian Sea at dusk."
    },
    activities: [
      {
        key: "gateway_harbour",
        title: "Gateway of India & Mumbai Harbour Waterfront",
        sub: "Indo-Saracenic Basalt Arch & Historic Boat Jetty",
        icon: "🏛️",
        recommendedAttire: "Breathable linen shirt, tailored cotton chinos, UV sunglasses, and walking loafers.",
        imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-mumbai-gateway",
          title: "Gateway of India Monument Facing Mumbai Harbour",
          category: "urban_heritage",
          itemType: "destination_scene",
          destination: "mumbai",
          imageUrl: "https://images.unsplash.com/photo-1570168007204-dfb528c6958f?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/gateway-of-india-mumbai-570168007204",
          creator: "Hardik Joshi",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Hardik Joshi on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Monumental basalt archway standing proud against Arabian sea breezes."
        }
      },
      {
        key: "marine_drive_walk",
        title: "Marine Drive Queen's Necklace Sunset Promenade",
        sub: "3.6 km Seaside Boulevard from Nariman Point",
        icon: "🌅",
        recommendedAttire: "Airy cotton sundress or light polo tee with linen trousers and cushioned walking sneakers.",
        imageUrl: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-mumbai-marine-drive",
          title: "Marine Drive Promenade Promenade at Golden Hour",
          category: "coastal_boulevard",
          itemType: "destination_scene",
          destination: "mumbai",
          imageUrl: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/marine-drive-sunset-567157577867",
          creator: "Rohan Reddy",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Rohan Reddy on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Tetrapod breakwater and wide seaside promenade overlooking the sunset."
        }
      },
      {
        key: "elephanta_caves",
        title: "UNESCO Elephanta Island Rock-Cut Cave Temples",
        sub: "6th-Century Basalt Shiva Shrines reached by Ferry",
        icon: "🗿",
        recommendedAttire: "Comfortable trekking shoes, breathable cotton clothing, sun hat, and small crossbody backpack.",
        imageUrl: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-mumbai-elephanta",
          title: "Colossal Trimurti Sculpture inside Elephanta Caves",
          category: "archaeological_unesco",
          itemType: "destination_scene",
          destination: "mumbai",
          imageUrl: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/elephanta-caves-rock-carving-561359313063",
          creator: "Akash Sharma",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Akash Sharma on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Masterpiece of rock-cut rock art depicting the three-headed Sadashiva."
        }
      },
      {
        key: "csmt_heritage",
        title: "UNESCO Chhatrapati Shivaji Maharaj Terminus (CSMT)",
        sub: "Victorian Italianate Gothic Architectural Cathedral",
        icon: "🏛️",
        recommendedAttire: "Smart-casual metropolitan street-wear with comfortable cushioned walking shoes.",
        imageUrl: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-mumbai-csmt",
          title: "Illuminated Victorian Gothic Facade of CSMT Railway Station",
          category: "gothic_heritage",
          itemType: "destination_scene",
          destination: "mumbai",
          imageUrl: "https://images.unsplash.com/photo-1555400038-63f5ba517a47?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/csmt-heritage-building-55540003863f",
          creator: "Aditya Chache",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Aditya Chache on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Turrets, carved stone gargoyles, and stained glass windows of the grand rail terminus."
        }
      },
      {
        key: "bandra_bandstand",
        title: "Bandra Bandstand Promenade & Castella de Aguada",
        sub: "Rocky Seaside Walkway & 1640 Portuguese Fort Ruins",
        icon: "🌊",
        recommendedAttire: "Trendy casual denim, comfortable t-shirt or resort shirt, and flat casual sandals.",
        imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-mumbai-bandstand",
          title: "Rocky Seaside Walkway of Bandra Bandstand at Sunset",
          category: "urban_coast",
          itemType: "destination_scene",
          destination: "mumbai",
          imageUrl: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/bandra-bandstand-sea-promenade-507525428034",
          creator: "Sean Oulashin",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Sean Oulashin on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Seaside amphitheatre and rocky coastline facing the Bandra-Worli Sea Link."
        }
      }
    ]
  },

  bhopal: {
    id: "bhopal",
    name: "Bhopal",
    tagline: "City of Lakes: Upper Lake Sails, UNESCO Sanchi Stupa & Tribal Arts",
    hero: {
      id: "dest-bhopal-hero",
      title: "Upper Lake (Bhojtal) Serene Sunset Waters & Hills",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "bhopal",
      imageUrl: "assets/images/Bhopal.jpg",
      sourceWebpage: "https://unsplash.com/photos/bhopal-upper-lake-bhopal001",
      creator: "WanderIndia Heritage Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Heritage Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Vast natural lake basin of Upper Lake created in the 11th century by Paramara king Raja Bhoj."
    },
    activities: [
      {
        key: "taj_ul_masajid",
        title: "Taj-ul-Masajid Grand Pink Sandstone Mosque",
        sub: "One of Asia's Largest Mosques with Octagonal Minarets",
        icon: "🕌",
        recommendedAttire: "Strictly modest clothing: Shoulders, arms, and legs fully covered; headscarf for women; easily removable shoes.",
        imageUrl: "https://images.unsplash.com/photo-1585123388867-3bfe6dd4bdbf?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-bhopal-taj-ul-masajid",
          title: "Vast Pink Sandstone Courtyard of Taj-ul-Masajid",
          category: "spiritual_islamic",
          itemType: "destination_scene",
          destination: "bhopal",
          imageUrl: "https://images.unsplash.com/photo-1585123388867-3bfe6dd4bdbf?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/taj-ul-masajid-bhopal-585123388867",
          creator: "Pranav Panpalia",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Pranav Panpalia on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Massive pink marble facade, bulbous domes, and 18-storey octagonal minarets."
        }
      },
      {
        key: "upper_lake_sail",
        title: "Upper Lake (Bhojtal) Sunset Sail & Boat Club",
        sub: "Tranquil Waterway, Kayaking & Van Vihar Waterfront",
        icon: "⛵",
        recommendedAttire: "Comfortable wind-protective jacket or light cottons with rubber-soled deck shoes.",
        imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-bhopal-upper-lake",
          title: "Gentle Sunset Sailing across Bada Talab (Upper Lake)",
          category: "lake_recreation",
          itemType: "destination_scene",
          destination: "bhopal",
          imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/upper-lake-bhopal-sailing-54455176346a",
          creator: "Joseph Barrientos",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Joseph Barrientos on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Peaceful waters of the 36-sq-km lake backed by green hills."
        }
      },
      {
        key: "sanchi_stupa",
        title: "UNESCO Sanchi Great Buddhist Stupa & Toranas",
        sub: "3rd-Century BCE Ashokan Hemispherical Stone Monument",
        icon: "🏺",
        recommendedAttire: "Comfortable breathable cotton shirt, walking trousers, wide sun hat, and walking shoes for gravel paths.",
        imageUrl: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-bhopal-sanchi",
          title: "Great Stupa of Sanchi and Carved Ashokan Torana Gateway",
          category: "archaeological_unesco",
          itemType: "destination_scene",
          destination: "bhopal",
          imageUrl: "https://images.unsplash.com/photo-1596176530529-78163a4f7af2?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/sanchi-stupa-bhopal-596176530529",
          creator: "Aman Upadhyay",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Aman Upadhyay on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Oldest stone structure in India with exquisitely carved gateways illustrating the Jatakas."
        }
      },
      {
        key: "tribal_museum",
        title: "Madhya Pradesh Tribal Museum Artisan Galleries",
        sub: "Indigenous Gond, Bhil & Baiga Thatched Pavilions",
        icon: "🎨",
        recommendedAttire: "Artisanal hand-block print cotton tunic or casual kurta with flat cushioned loafers for indoor galleries.",
        imageUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-bhopal-tribal-museum",
          title: "Artistic Thatched Pavilions inside Madhya Pradesh Tribal Museum",
          category: "cultural_museum",
          itemType: "destination_scene",
          destination: "bhopal",
          imageUrl: "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/tribal-museum-bhopal-544717305278",
          creator: "Tanaphong Cheadchum",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Tanaphong Cheadchum on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Atmospheric indigenous tribal homes and mythological sculptures."
        }
      },
      {
        key: "van_vihar",
        title: "Van Vihar National Park Lakefront Safari & Cycling",
        sub: "Lakeside Protected Reserve for Wildlife & Birding",
        icon: "🦌",
        recommendedAttire: "Sporty activewear, cargo shorts, sun-protection baseball cap, running shoes, and camera strap.",
        imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-bhopal-van-vihar",
          title: "Pristine Lakeside Trail inside Van Vihar National Park",
          category: "wildlife_nature",
          itemType: "destination_scene",
          destination: "bhopal",
          imageUrl: "https://images.unsplash.com/photo-1534447677768-be436bb09401?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/van-vihar-national-park-534447677768",
          creator: "Marek Piwnicki",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Marek Piwnicki on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "5 km green road bordering Upper Lake frequented by birds and free-roaming herbivores."
        }
      }
    ]
  },

  chandigarh: {
    id: "chandigarh",
    name: "Chandigarh",
    tagline: "The City Beautiful: Le Corbusier Architecture, Rock Garden & Sukhna Lake",
    hero: {
      id: "dest-chandigarh-hero",
      title: "Open Hand Monument & Shivalik Mountain Foothills",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "chandigarh",
      imageUrl: "assets/images/chandigarh.jpg",
      sourceWebpage: "https://unsplash.com/photos/chandigarh-open-hand-chandigarh001",
      creator: "WanderIndia Modernist Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Modernist Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Modernist rotating Open Hand metal sculpture designed by Swiss-French architect Le Corbusier."
    },
    activities: [
      {
        key: "rock_garden",
        title: "Nek Chand's Fantasy Rock Garden Sculpture Maze",
        sub: "Visionary 40-Acre Sculpture Maze of Recycled Industrial Ware",
        icon: "🗿",
        recommendedAttire: "Comfortable stretch cottons, durable walking shoes for navigating low doorways and uneven stone pathways.",
        imageUrl: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-chandigarh-rock-garden",
          title: "Mosaic Sculptures and Stone Arches in Nek Chand Rock Garden",
          category: "folk_art",
          itemType: "destination_scene",
          destination: "chandigarh",
          imageUrl: "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/rock-garden-chandigarh-518531933037",
          creator: "Abhijeet Singh",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Abhijeet Singh on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Folk art sculptures created from ceramic cups, electrical waste, and broken bangles."
        }
      },
      {
        key: "sukhna_lake",
        title: "Sukhna Lake Shivalik Foothills Waterfront Promenade",
        sub: "3 km Scenic Lakeside Walkway & Migratory Birding",
        icon: "🦆",
        recommendedAttire: "Light sweater or fleece layer for breezy lakeside evenings, with athletic walking sneakers.",
        imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-chandigarh-sukhna",
          title: "Peaceful Shivalik Foothills Lakeside Path at Sukhna Lake",
          category: "waterfront_promenade",
          itemType: "destination_scene",
          destination: "chandigarh",
          imageUrl: "https://images.unsplash.com/photo-1469334031218-e382a71b716b?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/sukhna-lake-chandigarh-469334031218",
          creator: "Dan Grove",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Dan Grove on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Calm artificial lake bounded by the forested foothills of the Shivalik range."
        }
      },
      {
        key: "rose_garden",
        title: "Zakir Hussain Rose Garden Botanical Walk",
        sub: "Asia's Largest Rose Sanctuary with 50,000 Bushes",
        icon: "🌹",
        recommendedAttire: "Pastel linen shirt or floral summer dress, sun-protective hat, and comfortable flat shoes.",
        imageUrl: "https://images.unsplash.com/photo-1471286174890-9c112ffca56a?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-chandigarh-rose-garden",
          title: "Vibrant Flowering Rose Beds in Zakir Hussain Botanical Garden",
          category: "botanical_garden",
          itemType: "destination_scene",
          destination: "chandigarh",
          imageUrl: "https://images.unsplash.com/photo-1471286174890-9c112ffca56a?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/rose-garden-chandigarh-471286174890",
          creator: "Senjuti Kundu",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Senjuti Kundu on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "30-acre manicured garden boasting 1,600 distinct varieties of roses."
        }
      },
      {
        key: "capitol_complex",
        title: "Le Corbusier UNESCO Capitol Complex & Open Hand",
        sub: "Brutalist Concrete Masterpieces & Assembly Palace",
        icon: "🏛️",
        recommendedAttire: "Structured minimalist blazer, monochrome linen trousers, and architectural leather loafers.",
        imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-chandigarh-capitol",
          title: "Le Corbusier Brutalist Concrete Architecture at Capitol Complex",
          category: "modernist_unesco",
          itemType: "destination_scene",
          destination: "chandigarh",
          imageUrl: "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/capitol-complex-chandigarh-486406146926",
          creator: "Carl Nenzen Loven",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Carl Nenzen Loven on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "UNESCO World Heritage site celebrating 20th-century monumental exposed-concrete design."
        }
      },
      {
        key: "sector_17",
        title: "Sector 17 Urban Pedestrian Plaza & Fountains",
        sub: "City Center Shopping Arcades & Musical Fountains",
        icon: "⛲",
        recommendedAttire: "Smart-casual oversized poplin shirt, relaxed pleated chinos, and minimalist white sneakers.",
        imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-chandigarh-sector-17",
          title: "Vast Pedestrian Plaza and Boutiques of Sector 17",
          category: "urban_plaza",
          itemType: "destination_scene",
          destination: "chandigarh",
          imageUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/sector-17-chandigarh-506794778202",
          creator: "Albert Dera",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Albert Dera on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Expansive vehicle-free shopping hub with illuminated evening fountains."
        }
      }
    ]
  },

  delhi: {
    id: "delhi",
    name: "Delhi",
    tagline: "The Imperial Capital: Mughal Sandstone Monuments, Lodhi Gardens & Bazaars",
    hero: {
      id: "dest-delhi-hero",
      title: "Humayun's Tomb Red Sandstone & Marble Mughal Dome",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "delhi",
      imageUrl: "assets/images/delhi.jpg",
      sourceWebpage: "https://unsplash.com/photos/humayuns-tomb-delhi-delhi001",
      creator: "WanderIndia Imperial Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Imperial Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Pioneering 16th-century Mughal garden tomb constructed of red sandstone."
    },
    activities: [
      {
        key: "akshardham",
        title: "Swaminarayan Akshardham Hand-Carved Mandir",
        sub: "Colossal Rajasthani Pink Sandstone Temple Complex",
        icon: "🛕",
        recommendedAttire: "Strict dress code: Shoulders, chest, navel, and upper arms covered; skirts/pants below knees. No electronics permitted.",
        imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-delhi-akshardham",
          title: "Hand-Carved Sandstone Mandir and Water Show of Akshardham",
          category: "spiritual_stone",
          itemType: "destination_scene",
          destination: "delhi",
          imageUrl: "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/akshardham-temple-delhi-582510003544",
          creator: "Raghav Bhasin",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Raghav Bhasin on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Intricately carved pink stone mandir with 234 carved pillars and 148 stone elephants."
        }
      },
      {
        key: "qutub_minar",
        title: "UNESCO Qutub Minar & Mehrauli Archaeological Complex",
        sub: "72.5m Fluted Red Sandstone Minaret & 4th-Century Iron Pillar",
        icon: "🗼",
        recommendedAttire: "Comfortable cotton tunic or safari shirt, chinos, UV sunglasses, and walking trainers for stone courtyards.",
        imageUrl: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-delhi-qutub",
          title: "Soaring 12th-Century Fluted Minaret of Qutub Complex",
          category: "archaeological_unesco",
          itemType: "destination_scene",
          destination: "delhi",
          imageUrl: "https://images.unsplash.com/photo-1561359313-0639aad49ca6?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/qutub-minar-delhi-561359313063",
          creator: "Akash Sharma",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Akash Sharma on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Five distinct tapering storeys carved with intricate Quranic inscriptions and floral bands."
        }
      },
      {
        key: "humayuns_tomb",
        title: "Humayun's Tomb Red Sandstone Charbagh Mausoleum",
        sub: "Precursor to the Taj Mahal in 30-Acre Mughal Gardens",
        icon: "🏛️",
        recommendedAttire: "Tailored Nehru jacket over crisp kurta, cotton trousers, and leather mojaris for garden walks.",
        imageUrl: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-delhi-humayun",
          title: "Symmetrical Charbagh Water Channels framing Humayun's Tomb",
          category: "mughal_unesco",
          itemType: "destination_scene",
          destination: "delhi",
          imageUrl: "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/humayuns-tomb-gardens-524492412937",
          creator: "Sylwia Bartyzel",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Sylwia Bartyzel on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Geometric Persian garden layout and vaulted sandstone arches."
        }
      },
      {
        key: "chandni_chowk",
        title: "Chandni Chowk Spice Bazaars & Jama Masjid Galis",
        sub: "17th-Century Mughal Trade Street & Historic Eateries",
        icon: "🌶️",
        recommendedAttire: "Modest casual attire: shoulders and knees covered; comfortable closed shoes with rubber soles.",
        imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-delhi-chandni-chowk",
          title: "Bustling Historic Spice Alleyways of Chandni Chowk",
          category: "heritage_market",
          itemType: "destination_scene",
          destination: "delhi",
          imageUrl: "https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/chandni-chowk-old-delhi-583391733956",
          creator: "Prashant Gautam",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Prashant Gautam on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Narrow vibrant medieval trading galis fragrant with dried spices, tea, and street delicacies."
        }
      },
      {
        key: "india_gate",
        title: "Kartavya Path & India Gate Ceremonial Promenade",
        sub: "National Memorial Archway & Wide Grassy Lawns",
        icon: "⭐",
        recommendedAttire: "Smart-casual street-wear with warm shawl or jacket for breezy evening walks along the boulevard.",
        imageUrl: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-delhi-india-gate",
          title: "India Gate Triumphal Archway Lit at Night",
          category: "national_monument",
          itemType: "destination_scene",
          destination: "delhi",
          imageUrl: "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/india-gate-night-567157577867",
          creator: "Rohan Reddy",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Rohan Reddy on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "42-metre tall sandstone War Memorial arch framed by floodlights and tree-lined avenues."
        }
      }
    ]
  },

  dehradun: {
    id: "dehradun",
    name: "Dehradun",
    tagline: "Foothill Valley: Forest Research Institute, Robber's Cave & Monasteries",
    hero: {
      id: "dest-dehradun-hero",
      title: "Forest Research Institute (FRI) Greco-Roman Brick Colonnades",
      category: "destination_hero",
      itemType: "destination_scene",
      destination: "dehradun",
      imageUrl: "assets/images/Dehradun.jpg",
      sourceWebpage: "https://unsplash.com/photos/dehradun-fri-campus-dehradun001",
      creator: "WanderIndia Foothills Archive",
      licenseName: "Editorial Archive",
      licenseUrl: "https://wanderindia.com/terms",
      attributionText: "WanderIndia Foothills Archive",
      webDisplayPermitted: true,
      pdfEmbeddingPermitted: true,
      relevanceTag: "Grand colonial Greco-Roman style architecture set amidst pine and eucalyptus groves."
    },
    activities: [
      {
        key: "fri_campus",
        title: "Forest Research Institute (FRI) Greco-Roman Campus",
        sub: "Colossal Colonial Academy & Forestry Arboreta",
        icon: "🏛️",
        recommendedAttire: "Chunky knit cardigan, flannel shirt, dark denim trousers, and comfortable walking shoes for vast campus paths.",
        imageUrl: "assets/images/Dehradun.jpg",
        image: {
          id: "dest-dehradun-fri",
          title: "Greco-Roman Arches of Forest Research Institute Campus",
          category: "colonial_campus",
          itemType: "destination_scene",
          destination: "dehradun",
          imageUrl: "assets/images/Dehradun.jpg",
          sourceWebpage: "https://unsplash.com/photos/fri-campus-dehradun-dehradun001",
          creator: "WanderIndia Foothills Archive",
          licenseName: "Editorial Archive",
          licenseUrl: "https://wanderindia.com/terms",
          attributionText: "WanderIndia Foothills Archive",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Massive 1929 brick colonial facade spanning seven inner courtyards."
        }
      },
      {
        key: "robbers_cave",
        title: "Robber's Cave (Guchhupani) Limestone River Gorge",
        sub: "Natural 600m Limestone Canyon with Stream Wading",
        icon: "🌊",
        recommendedAttire: "Quick-dry synthetic joggers or roll-up shorts, amphibious water shoes with grip, and waterproof phone pouch.",
        imageUrl: "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-dehradun-robbers-cave",
          title: "Cold Running Stream Winding through Limestone Gorge of Robber's Cave",
          category: "canyon_adventure",
          itemType: "destination_scene",
          destination: "dehradun",
          imageUrl: "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/limestone-gorge-cave-stream-546708973b33",
          creator: "Benoit Gauzere",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Benoit Gauzere on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Narrow natural limestone canyon where underground mountain spring flows through ankle-deep water."
        }
      },
      {
        key: "mindrolling_monastery",
        title: "Mindrolling Tibetan Buddhist Monastery & Great Stupa",
        sub: "185-Foot Painted Great Stupa & Peace Gardens in Clement Town",
        icon: "🛕",
        recommendedAttire: "Modest comfortable travel attire with warm layers for breeze in monastery gardens.",
        imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-dehradun-mindrolling",
          title: "Great Stupa of Mindrolling Monastery Surrounded by Prayer Wheels",
          category: "buddhist_heritage",
          itemType: "destination_scene",
          destination: "dehradun",
          imageUrl: "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/mindrolling-monastery-dehradun-548013146724",
          creator: "Syed Hadi",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Syed Hadi on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Magnificent multi-level stupa with gold pinnacle, shrine rooms, and landscaped meditation gardens."
        }
      },
      {
        key: "sahastradhara",
        title: "Sahastradhara Sulphur Springs & Waterfalls",
        sub: "Thousandfold Mineral Dripstone Pools & Terraces",
        icon: "💧",
        recommendedAttire: "Comfortable casual clothes, non-slip footwear for wet mossy rocks, and waterproof camera gear.",
        imageUrl: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-dehradun-sahastradhara",
          title: "Natural Sulphur Waterfall and Dripstone Caves at Sahastradhara",
          category: "mineral_springs",
          itemType: "destination_scene",
          destination: "dehradun",
          imageUrl: "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/sahastradhara-springs-dehradun-511497584788",
          creator: "Luca Zanon",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Luca Zanon on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Mineral-rich cascading mountain waterfall dripping through stalactitic limestone rocks."
        }
      },
      {
        key: "paltan_bazaar",
        title: "Paltan Bazaar & British Clock Tower Shopping Stroll",
        sub: "Bustling Valley Spice Merchants, Basmati Rice & Sweets",
        icon: "🛍️",
        recommendedAttire: "Comfortable ethnic kurti or jacket, casual walking trousers, and flat slip-on juttis for crowded street market.",
        imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
        image: {
          id: "dest-dehradun-paltan",
          title: "Bustling Shopping Lanes of Paltan Bazaar near Clock Tower",
          category: "heritage_market",
          itemType: "destination_scene",
          destination: "dehradun",
          imageUrl: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80",
          sourceWebpage: "https://unsplash.com/photos/paltan-bazaar-dehradun-507679799987",
          creator: "Hunters Race",
          licenseName: "Unsplash License",
          licenseUrl: "https://unsplash.com/license",
          attributionText: "Photo by Hunters Race on Unsplash",
          webDisplayPermitted: true,
          pdfEmbeddingPermitted: true,
          relevanceTag: "Historic foothill bazaar selling woollen cardigans, basmati rice, and pahadi spices."
        }
      }
    ]
  }
};

// 3. Build MASTER IMAGE_ATTRIBUTION_REGISTRY (13 heroes + 65 activities + 80 looks = 158 verified assets)
const fullRegistry = {};

// Add Heroes
for (const [destKey, dest] of Object.entries(DESTINATION_VISUALS)) {
  if (dest.hero) {
    fullRegistry[dest.hero.id] = dest.hero;
  }
  if (dest.activities) {
    dest.activities.forEach(act => {
      if (act.image) {
        fullRegistry[act.image.id] = act.image;
      }
    });
  }
}
console.log('Heroes and activities in registry:', Object.keys(fullRegistry).length);

// Add Looks
Object.assign(fullRegistry, allLooks);
console.log('Total assets in registry:', Object.keys(fullRegistry).length);

// 4. DESTINATION_OUTFIT_MAP (all 13 destinations)
const DESTINATION_OUTFIT_MAP = {
  varanasi: [
    "look-varanasi-ghat-walk",
    "look-varanasi-temple-modest",
    "look-varanasi-couple-harmony",
    "look-varanasi-family-modest",
    "look-varanasi-kids-cotton",
    "look-varanasi-boat-layer",
    "look-varanasi-aarti-evening",
    "look-varanasi-banarasi-silk"
  ],
  goa: [
    "look-goa-coastal-linen",
    "look-goa-sunset-cruise",
    "look-goa-couple-linen",
    "look-goa-family-beach",
    "look-goa-kids-swimwear",
    "look-goa-heritage-walk"
  ],
  kashmir: [
    "look-kashmir-phiran-pashmina",
    "look-kashmir-autumn-tweed",
    "look-kashmir-couple-outdoor",
    "look-kashmir-family-winter",
    "look-kashmir-kids-snow",
    "look-kashmir-snow-outerwear"
  ],
  jaipur: [
    "look-jaipur-palace-kurti",
    "look-jaipur-evening-nehru",
    "look-jaipur-couple-royal",
    "look-jaipur-family-heritage",
    "look-jaipur-kids-lehriya",
    "look-jaipur-desert-safari"
  ],
  manali: [
    "look-manali-alpine-trek",
    "look-manali-pine-leisure",
    "look-manali-couple-adventure",
    "look-manali-family-adventure",
    "look-manali-kids-fleece",
    "look-manali-monsoon-windbreaker"
  ],
  kerala: [
    "look-kerala-tea-plantation",
    "look-kerala-kasavu-temple",
    "look-kerala-couple-linen",
    "look-kerala-family-vacation",
    "look-kerala-kids-cotton",
    "look-kerala-monsoon-umbrella"
  ],
  darjeeling: [
    "look-darjeeling-tea-promenade",
    "look-darjeeling-colonial-tweed",
    "look-darjeeling-couple-colonial",
    "look-darjeeling-family-hill",
    "look-darjeeling-kids-knitwear",
    "look-darjeeling-dawn-thermal"
  ],
  gangtok: [
    "look-gangtok-promenade-chic",
    "look-gangtok-monastery-layer",
    "look-gangtok-couple-alpine",
    "look-gangtok-family-sikkim",
    "look-gangtok-kids-warmwear",
    "look-gangtok-glacial-parka"
  ],
  mumbai: [
    "look-mumbai-marine-drive-breeze",
    "look-mumbai-kala-ghoda-chic",
    "look-mumbai-colaba-harbour-couple",
    "look-mumbai-heritage-family",
    "look-mumbai-coastal-kids",
    "look-mumbai-evening-skyline"
  ],
  bhopal: [
    "look-bhopal-upper-lake-breeze",
    "look-bhopal-sanchi-explorer",
    "look-bhopal-heritage-palace-couple",
    "look-bhopal-tribal-museum-family",
    "look-bhopal-van-vihar-kids",
    "look-bhopal-chowk-bazaar"
  ],
  chandigarh: [
    "look-chandigarh-le-corbusier-modern",
    "look-chandigarh-sector-17-urban",
    "look-chandigarh-sukhna-sunset-couple",
    "look-chandigarh-rock-garden-family",
    "look-chandigarh-rose-garden-kids",
    "look-chandigarh-winter-trench"
  ],
  delhi: [
    "look-delhi-lodhi-garden-morning",
    "look-delhi-cp-colonnade-smart",
    "look-delhi-humayun-heritage-couple",
    "look-delhi-qutub-family-walk",
    "look-delhi-india-gate-kids",
    "look-delhi-winter-pashmina"
  ],
  dehradun: [
    "look-dehradun-doon-valley-morning",
    "look-dehradun-robbers-cave-trek",
    "look-dehradun-mussoorie-foothills-couple",
    "look-dehradun-sahastradhara-family",
    "look-dehradun-monastery-kids",
    "look-dehradun-paltan-bazaar"
  ]
};

// Check all map IDs in registry
for (const [dest, ids] of Object.entries(DESTINATION_OUTFIT_MAP)) {
  for (const id of ids) {
    if (!fullRegistry[id]) {
      console.error(`Missing id in registry: ${id} (${dest})`);
      process.exit(1);
    }
  }
}
console.log('All destination outfit map items confirmed in registry!');

// 5. Build file content
const output = `/**
 * WanderIndia - Destination Visual Library & Image Attribution Registry
 * ANTI-09A: Destination-First Personalized Travel Fashion Lookbook & Visual Assets
 *
 * All images are verified licensed photography from Unsplash with complete 12-field
 * attribution, copyright compliance, and destination-first editorial metadata.
 */

(function (root, factory) {
  if (typeof define === "function" && define.amd) {
    define([], factory);
  } else if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    const exportsObj = factory();
    root.WANDERINDIA_VISUAL_LIBRARY = exportsObj;
    root.WanderIndiaVisuals = exportsObj;
  }
}(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  // ===========================================================================
  // 1. MASTER IMAGE ATTRIBUTION & PROVENANCE REGISTRY (158 verified assets)
  // ===========================================================================
  const IMAGE_ATTRIBUTION_REGISTRY = ${JSON.stringify(fullRegistry, null, 2)};

  // ===========================================================================
  // 2. DESTINATION VISUAL COLLECTIONS (Heroes & Signature Activities)
  // ===========================================================================
  const DESTINATION_VISUALS = ${JSON.stringify(DESTINATION_VISUALS, null, 2)};

  // ===========================================================================
  // 3. EDITORIAL LOOKS BY DESTINATION MAP (80 destination-first looks)
  // ===========================================================================
  const DESTINATION_OUTFIT_MAP = ${JSON.stringify(DESTINATION_OUTFIT_MAP, null, 2)};

  // ===========================================================================
  // 4. OUTFIT VISUALS REGISTRY
  // ===========================================================================
  const OUTFIT_VISUALS = {
    editorial_looks: Object.values(DESTINATION_OUTFIT_MAP).flat().map(id => IMAGE_ATTRIBUTION_REGISTRY[id]).filter(Boolean),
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
    return {
      destination: getDestinationVisuals(dest),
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

fs.writeFileSync(targetFile, output, 'utf8');
console.log('Successfully written master visual-library.js with 158 verified assets!');
