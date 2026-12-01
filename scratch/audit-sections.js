const { spawn } = require('child_process');
const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

function runChromeWithDump(url) {
  return new Promise((resolve, reject) => {
    const proc = spawn(chromePath, [
      '--headless=new',
      '--no-sandbox',
      '--disable-gpu',
      '--allow-file-access-from-files',
      '--dump-dom',
      url
    ]);
    let stdout = '';
    let stderr = '';
    proc.stdout.on('data', d => { stdout += d.toString(); });
    proc.stderr.on('data', d => { stderr += d.toString(); });
    proc.on('close', code => {
      resolve({ code, stdout, stderr });
    });
  });
}

async function audit() {
  const res = await runChromeWithDump('file:///C:/WanderIndia/outfit.html?destination=varanasi&month=11&group=couple');
  const dom = res.stdout;

  const sections = [
    { name: 'dest-card-grid', pattern: /class="dest-select-card/g },
    { name: 'dest-hero-backdrop', pattern: /hero-overlay-content/g },
    { name: 'activity-cards-grid', pattern: /class="activity-visual-card"/g },
    { name: 'climate-normals-strip', pattern: /class="climate-box"/g },
    { name: 'cultural-advisory-box', pattern: /class="advisory-list"/g },
    { name: 'outfit-cards-grid', pattern: /class="clothing-reference-card lookbook-card"/g },
    { name: 'personas-grid-container', pattern: /class="persona-card"/g },
    { name: 'packing-category-cols-grid', pattern: /class="packing-category-col"/g },
    { name: 'timeline-track', pattern: /class="day-outfit-card"/g }
  ];

  console.log('AUDIT OF RENDERED SECTIONS:');
  for (const s of sections) {
    const matches = dom.match(s.pattern);
    const count = matches ? matches.length : 0;
    console.log(`- ${s.name}: ${count} rendered elements`);
  }

  const primaryImgs = (dom.match(/class="dest-card-primary-img"/g) || []).length;
  const collageImgs = (dom.match(/class="dest-collage-thumb"/g) || []).length;
  console.log(`- Primary photos in selector: ${primaryImgs} (1 per destination)`);
  console.log(`- Collage thumbnails in selector: ${collageImgs} (3 per destination)`);
  console.log(`- Total selector photographs: ${primaryImgs + collageImgs} photos across 13 destinations`);
}

audit().catch(console.error);
