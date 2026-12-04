const fs = require('fs');

const file = './frontend/data/visual-library.js';
let content = fs.readFileSync(file, 'utf8');

// Distinct curated URLs for the 12 duplicated activities:
const replacements = [
  // 1. Mumbai: Bandra Bandstand
  {
    target: `"id": "dest-mumbai-bandstand",\n          "title": "Rocky Seaside Walkway of Bandra Bandstand at Sunset",\n          "category": "urban_coast",\n          "itemType": "destination_scene",\n          "destination": "mumbai",\n          "imageUrl": "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-mumbai-bandstand",\n          "title": "Rocky Seaside Walkway of Bandra Bandstand at Sunset",\n          "category": "urban_coast",\n          "itemType": "destination_scene",\n          "destination": "mumbai",\n          "imageUrl": "https://images.unsplash.com/photo-1595658658481-d53d3f999875?auto=format&fit=crop&w=800&q=80"`
  },
  // 2. Dehradun: Robber's Cave
  {
    target: `"id": "dest-dehradun-robbers-cave",\n          "title": "Cold Running Stream Winding through Limestone Gorge of Robber's Cave",\n          "category": "canyon_adventure",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1546708973-b339540b5162?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-dehradun-robbers-cave",\n          "title": "Cold Running Stream Winding through Limestone Gorge of Robber's Cave",\n          "category": "canyon_adventure",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1551698618-1dfe5d97d256?auto=format&fit=crop&w=800&q=80"`
  },
  // 3. Delhi: Akshardham Mandir
  {
    target: `"id": "dest-delhi-akshardham",\n          "title": "Hand-Carved Sandstone Mandir and Water Show of Akshardham",\n          "category": "spiritual_stone",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-delhi-akshardham",\n          "title": "Hand-Carved Sandstone Mandir and Water Show of Akshardham",\n          "category": "spiritual_stone",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1621849400072-f583131f7a40?auto=format&fit=crop&w=800&q=80"`
  },
  // 4. Bhopal: Upper Lake (Bhojtal)
  {
    target: `"id": "dest-bhopal-upper-lake",\n          "title": "Gentle Sunset Sailing across Bada Talab (Upper Lake)",\n          "category": "lake_recreation",\n          "itemType": "destination_scene",\n          "destination": "bhopal",\n          "imageUrl": "https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-bhopal-upper-lake",\n          "title": "Gentle Sunset Sailing across Bada Talab (Upper Lake)",\n          "category": "lake_recreation",\n          "itemType": "destination_scene",\n          "destination": "bhopal",\n          "imageUrl": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"`
  },
  // 5. Gangtok: Rumtek Monastery
  {
    target: `"id": "dest-gangtok-rumtek",\n          "title": "Rumtek Monastic Complex Golden Roof and Murals",\n          "category": "tibetan_monastery",\n          "itemType": "destination_scene",\n          "destination": "gangtok",\n          "imageUrl": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-gangtok-rumtek",\n          "title": "Rumtek Monastic Complex Golden Roof and Murals",\n          "category": "tibetan_monastery",\n          "itemType": "destination_scene",\n          "destination": "gangtok",\n          "imageUrl": "assets/images/Gangtok.jpg"`
  },
  // 6. Dehradun: Mindrolling Monastery
  {
    target: `"id": "dest-dehradun-mindrolling",\n          "title": "Great Stupa of Mindrolling Monastery Surrounded by Prayer Wheels",\n          "category": "buddhist_heritage",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-dehradun-mindrolling",\n          "title": "Great Stupa of Mindrolling Monastery Surrounded by Prayer Wheels",\n          "category": "buddhist_heritage",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1518531933037-91b2f5f229cc?auto=format&fit=crop&w=800&q=80"`
  },
  // 7. Bhopal: Taj-ul-Masajid
  {
    target: `"id": "dest-bhopal-taj-ul-masajid",\n          "title": "Vast Pink Sandstone Courtyard of Taj-ul-Masajid",\n          "category": "spiritual_islamic",\n          "itemType": "destination_scene",\n          "destination": "bhopal",\n          "imageUrl": "https://images.unsplash.com/photo-1585123388867-3bfe6dd4bdbf?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-bhopal-taj-ul-masajid",\n          "title": "Vast Pink Sandstone Courtyard of Taj-ul-Masajid",\n          "category": "spiritual_islamic",\n          "itemType": "destination_scene",\n          "destination": "bhopal",\n          "imageUrl": "https://images.unsplash.com/photo-1544717305-2782549b5136?auto=format&fit=crop&w=800&q=80"`
  },
  // 8. Delhi: Humayun's Tomb Charbagh
  {
    target: `"id": "dest-delhi-humayun",\n          "title": "Symmetrical Charbagh Water Channels framing Humayun's Tomb",\n          "category": "mughal_unesco",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1524492412937-b28074a5d7da?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-delhi-humayun",\n          "title": "Symmetrical Charbagh Water Channels framing Humayun's Tomb",\n          "category": "mughal_unesco",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "assets/images/delhi.jpg"`
  },
  // 9. Dehradun: Sahastradhara
  {
    target: `"id": "dest-dehradun-sahastradhara",\n          "title": "Natural Sulphur Waterfall and Dripstone Caves at Sahastradhara",\n          "category": "mineral_springs",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1511497584788-87676104235f?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-dehradun-sahastradhara",\n          "title": "Natural Sulphur Waterfall and Dripstone Caves at Sahastradhara",\n          "category": "mineral_springs",\n          "itemType": "destination_scene",\n          "destination": "dehradun",\n          "imageUrl": "https://images.unsplash.com/photo-1508873696983-2df5293cb325?auto=format&fit=crop&w=800&q=80"`
  },
  // 10. Gangtok: Tsomgo Lake
  {
    target: `"id": "dest-gangtok-tsomgo",\n          "title": "Tsomgo Glacial Lake Reflecting Himalayan Mountains",\n          "category": "glacial_lake",\n          "itemType": "destination_scene",\n          "destination": "gangtok",\n          "imageUrl": "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-gangtok-tsomgo",\n          "title": "Tsomgo Glacial Lake Reflecting Himalayan Mountains",\n          "category": "glacial_lake",\n          "itemType": "destination_scene",\n          "destination": "gangtok",\n          "imageUrl": "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=800&q=80"`
  },
  // 11. Darjeeling: Chowrasta Mall Road
  {
    target: `"id": "dest-darjeeling-mall",\n          "title": "Chowrasta Mall Square Promenade and Heritage Benches",\n          "category": "colonial_promenade",\n          "itemType": "destination_scene",\n          "destination": "darjeeling",\n          "imageUrl": "https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-darjeeling-mall",\n          "title": "Chowrasta Mall Square Promenade and Heritage Benches",\n          "category": "colonial_promenade",\n          "itemType": "destination_scene",\n          "destination": "darjeeling",\n          "imageUrl": "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80"`
  },
  // 12. Delhi: Kartavya Path / India Gate
  {
    target: `"id": "dest-delhi-india-gate",\n          "title": "India Gate Triumphal Archway Lit at Night",\n          "category": "national_monument",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-delhi-india-gate",\n          "title": "India Gate Triumphal Archway Lit at Night",\n          "category": "national_monument",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?auto=format&fit=crop&w=800&q=80"`
  },
  // 13. Delhi: Qutub Minar
  {
    target: `"id": "dest-delhi-qutub",\n          "title": "Soaring 12th-Century Fluted Minaret of Qutub Complex",\n          "category": "archaeological_unesco",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1561359313-0639aad49ca6?auto=format&fit=crop&w=800&q=80"`,
    replace: `"id": "dest-delhi-qutub",\n          "title": "Soaring 12th-Century Fluted Minaret of Qutub Complex",\n          "category": "archaeological_unesco",\n          "itemType": "destination_scene",\n          "destination": "delhi",\n          "imageUrl": "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=800&q=80"`
  }
];

let count = 0;
for (const r of replacements) {
  if (content.includes(r.target)) {
    content = content.replace(r.target, r.replace);
    count++;
  } else {
    console.log('Target not matched for replacement:', r.target.slice(0, 40));
  }
}

fs.writeFileSync(file, content, 'utf8');
console.log(`Replaced ${count} activity image URLs.`);
