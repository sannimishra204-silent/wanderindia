const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../frontend/data/visual-library.js');
let code = fs.readFileSync(filePath, 'utf8');

// 1. Fix UMD wrapper
const oldUmdPattern = /\(function \(root, factory\) \{[\s\S]*?\}\(typeof self !== "undefined" \? self : this, function \(\) \{/;
const newUmd = `(function (root, factory) {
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
}(typeof self !== "undefined" ? self : (typeof window !== "undefined" ? window : (typeof global !== "undefined" ? global : this)), function () {`;

if (oldUmdPattern.test(code)) {
  code = code.replace(oldUmdPattern, newUmd);
  console.log("Replaced UMD wrapper successfully.");
} else {
  console.log("UMD wrapper pattern did not match!");
}

// 2. Fix getVisualsForDestination
const oldGetVisuals = `function getVisualsForDestination(destKey) {
    const dest = (destKey || "").toLowerCase().trim();
    return {
      destination: getDestinationVisuals(dest),
      outfits: getOutfitVisualsByCategory("all", dest)
    };
  }`;

const newGetVisuals = `function getVisualsForDestination(destKey) {
    const dest = (destKey || "").toLowerCase().trim();
    const destVisuals = getDestinationVisuals(dest);
    if (!destVisuals) return null;
    return {
      destination: destVisuals,
      outfits: getOutfitVisualsByCategory("all", dest)
    };
  }`;

if (code.includes(oldGetVisuals)) {
  code = code.replace(oldGetVisuals, newGetVisuals);
  console.log("Replaced getVisualsForDestination successfully.");
} else {
  console.log("getVisualsForDestination pattern did not match.");
}

fs.writeFileSync(filePath, code, 'utf8');
console.log("Base code patched.");
