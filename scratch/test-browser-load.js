const fs = require('fs');
const path = require('path');

// Simulate the browser environment in the exact order of outfit.html:
// 1. data/discovery.js
// 2. data/planner-rates.js
// 3. data/outfits-data.js
// 4. data/visual-library.js
// 5. planner-outfit-engine.js
// 6. outfit.js

global.window = global;
global.self = global;
global.document = {
  querySelector: (sel) => {
    console.log('document.querySelector called with:', sel);
    return null;
  },
  querySelectorAll: (sel) => []
};

try {
  console.log('Loading data/discovery.js...');
  require('../frontend/data/discovery.js');
} catch (e) { console.error('Error in discovery.js:', e); }

try {
  console.log('Loading data/planner-rates.js...');
  require('../frontend/data/planner-rates.js');
} catch (e) { console.error('Error in planner-rates.js:', e); }

try {
  console.log('Loading data/outfits-data.js...');
  require('../frontend/data/outfits-data.js');
} catch (e) { console.error('Error in outfits-data.js:', e); }

try {
  console.log('Loading data/visual-library.js...');
  require('../frontend/data/visual-library.js');
} catch (e) { console.error('Error in visual-library.js:', e); }

console.log('Checking global exports:');
console.log('window.WANDERINDIA_DISCOVERY:', !!window.WANDERINDIA_DISCOVERY);
console.log('window.PLANNER_RATES:', !!window.PLANNER_RATES);
console.log('window.WANDERINDIA_OUTFITS_DATA:', !!window.WANDERINDIA_OUTFITS_DATA);
console.log('window.WANDERINDIA_VISUAL_LIBRARY:', !!window.WANDERINDIA_VISUAL_LIBRARY);
console.log('window.WanderIndiaVisuals:', !!window.WanderIndiaVisuals);

try {
  console.log('Loading planner-outfit-engine.js...');
  require('../frontend/scripts/planner-outfit-engine.js');
} catch (e) { console.error('Error in planner-outfit-engine.js:', e); }

console.log('window.WANDERINDIA_OUTFIT_ENGINE:', !!window.WANDERINDIA_OUTFIT_ENGINE);
