const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const artifactScreenshotsDir = path.resolve('C:\\Users\\sanni mishra\\.gemini\\antigravity\\brain\\b8f56ac1-e18b-49c7-bb05-be7d1878e071\\screenshots');

if (!fs.existsSync(artifactScreenshotsDir)) {
  fs.mkdirSync(artifactScreenshotsDir, { recursive: true });
}

const targets = [
  {
    name: 'anti-09a-outfit-desktop-1440px.png',
    url: 'file:///C:/WanderIndia/outfit.html?destination=varanasi&month=11&group=couple',
    width: 1440,
    height: 3200
  },
  {
    name: 'anti-09a-outfit-mobile-375px.png',
    url: 'file:///C:/WanderIndia/outfit.html?destination=varanasi&month=11&group=couple',
    width: 375,
    height: 4800
  },
  {
    name: 'anti-09a-outfit-goa-1440px.png',
    url: 'file:///C:/WanderIndia/outfit.html?destination=goa&month=12&group=couple',
    width: 1440,
    height: 3200
  },
  {
    name: 'anti-09a-outfit-kashmir-1440px.png',
    url: 'file:///C:/WanderIndia/outfit.html?destination=kashmir&month=1&group=family',
    width: 1440,
    height: 3200
  }
];

function capture(target) {
  return new Promise((resolve, reject) => {
    const outFile = path.join(artifactScreenshotsDir, target.name);
    console.log(`Capturing ${target.name} (${target.width}x${target.height})...`);
    const args = [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--hide-scrollbars',
      '--allow-file-access-from-files',
      `--window-size=${target.width},${target.height}`,
      '--virtual-time-budget=3000',
      `--screenshot=${outFile}`,
      target.url
    ];

    const proc = spawn(chromePath, args);
    proc.on('close', code => {
      if (fs.existsSync(outFile)) {
        const stats = fs.statSync(outFile);
        console.log(`  ✓ Saved ${target.name} (${stats.size} bytes)`);
        resolve(outFile);
      } else {
        console.error(`  ✗ Failed to save ${target.name}`);
        reject(new Error(`Screenshot failed with code ${code}`));
      }
    });
  });
}

async function run() {
  for (const t of targets) {
    await capture(t);
  }
  console.log('\nAll screenshots captured successfully in artifact directory!');
}

run().catch(err => {
  console.error(err);
  process.exit(1);
});
