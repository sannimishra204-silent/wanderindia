# WanderIndia — Known Issues, Risks & Recommendations Register

**Project:** WanderIndia (`C:\WanderIndia`)  
**Branch:** `dev`  
**Audit Date:** December 1, 2026  
**Policy:** Read-Only Verification — Documented Only (No Fixes Applied)

---

## Summary by Severity

| Priority | Count | Scope |
|---|---:|---|
| **Critical** | 0 | Zero crashes, zero data-loss paths, zero exposed secrets, zero broken links/images |
| **High** | 4 | Lookbook demographic mismatches, Lookbook invisible/headshot/cropped outfit framing, uncommitted `dev` release/hosting exposure (`firebase.json`), orphaned AI assets on disk |
| **Medium** | 6 | Occupational/season-mismatched Lookbook photos, repeated model (`Nadeem Choudhary`), Chandigarh/Gangtok/Bhopal exact-location image shortage, missing `Outfit Guide` nav link on 4 pages, missing local hero attribution on 10 cities, missing offline hero fallbacks in `planner.js` |
| **Low** | 4 | Stale `"8 curated destinations"` label in `planner.html`, omitted photo credits on Activity card UI, live budget sidebar needing `input` event trigger vs submit, standalone packing cache independence when clearing saved trip |
| **Enhancement / Optional** | 3 | Consolidate duplicated 13-destination catalog across 8 files into 1 shared registry, defensive `escapeHTML()` in `script.js`/`destination.js`/`wishlist.js`, optional weight unit (`lbs`/`g`) toggle |

---

## Detailed Issue & Recommendation Log

### HIGH PRIORITY

#### H-1. Misclassified Demographic Photographs in Lookbook
- **What is wrong:** Several Lookbook cards display the wrong number or gender of people for their assigned filter tab:
  - `goa-solo-men-winter-01` (Katrina Berban) shows a **couple holding hands** under `Solo / Men`.
  - `chandigarh-solo-men-monsoon-01` (Ashwini Chaudhary) shows a **couple laughing together** under `Solo / Men`.
  - `mumbai-couple-monsoon-01` (Zoshua Colah) shows a **single solo man under an umbrella** under `Couple`.
  - `kashmir-couple-summer-01` (jannet eldhose) shows **two men walking** under `Couple`.
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js` (`DESTINATION_OUTFIT_MAP` entries above).
- **Why it matters:** Breaks user trust when clicking **Men**, **Solo**, or **Couple** tabs displays contradictory subjects.
- **Recommended future action:** Swap those 4 URLs with visually screened single-person (`Solo / Men`) or authentic couple (`Couple`) photographs in the approved image research pipeline and rebuild `data/visual-library.js`.

#### H-2. Close-Up Headshots, Cropped Heads & Distant Silhouettes Hiding Outfits
- **What is wrong:** 18 Lookbook photos do not satisfy full-body / 3/4-body clothing visibility:
  - **Close-ups / Chest-up portraits:** `jaipur-couple-summer-01`, `jaipur-couple-winter-01`, `bhopal-kids-winter-01`, `chandigarh-couple-summer-01`, `chandigarh-solo-women-monsoon-01`, `varanasi-solo-men-summer-01`, `varanasi-solo-women-winter-01`.
  - **Cropped heads:** `delhi-solo-men-summer-01`, `gangtok-solo-men-monsoon-01`, `kashmir-solo-men-winter-01`, `jaipur-solo-women-summer-01`.
  - **Tiny / backlit silhouettes where garments cannot be seen:** `jaipur-solo-men-monsoon-01`, `kerala-solo-men-winter-01`, `bhopal-family-summer-01`, `delhi-couple-summer-01`, `delhi-couple-winter-01`, `gangtok-solo-women-monsoon-01`, `gangtok-family-summer-01`.
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js` & rendered in `#outfit-cards-grid` (`outfit.html`).
- **Why it matters:** Travellers rely on Lookbook photos to inspect silhouettes, sleeves, trousers, and footwear.
- **Recommended future action:** Source full-body / three-quarter-body tourist portraits via multi-platform commercial search (Pexels / Unsplash free / Wikimedia Commons) + mandatory contact-sheet visual gate before merging.

#### H-3. Uncommitted Workspace Changes & Exposed Dev/Test Folders in `firebase.json`
- **What is wrong:** `firebase.json` configures `"public": "."` and ignores `reports/**`, `.git/**`, `README.md`, and `.gitignore`, **but does NOT ignore** `scratch/`, `tests/`, `ANTI_10_FINAL_IMPLEMENTATION_REPORT.md`, or `WANDERINDIA_PROJECT_AUDIT.md`. Additionally, all V2 planner + Outfit + Packing features currently sit uncommitted in the `dev` working tree.
- **Where it occurs:** `C:\WanderIndia\firebase.json` and root `C:\WanderIndia\`.
- **Why it matters:** Running `firebase deploy` right now would publicly publish test scripts (`tests/*.js`), internal scratch scripts (`scratch/*.js`), and internal audit reports (`ANTI_10_*.md`, `WANDERINDIA_PROJECT_AUDIT.md`) to `wanderindia-b7ff2.web.app`.
- **Recommended future action:** Prior to deployment, remove legacy `C:\WanderIndia\scratch\` files (keeping only `tests/` in Git), add `scratch/**`, `tests/**`, and root `*.md` audit reports to `firebase.json` `"ignore"`, and commit all verified feature work cleanly on `dev`.

#### H-4. 9 Orphaned AI-Generated Image Assets Still Stored in `assets/images/`
- **What is wrong:** `look-varanasi-*.jpg` (5 files) and `varanasi-*.jpg` (4 files), totaling ~8.6 MB, remain untracked in `assets/images/` even though `data/visual-library.js` removed all references to them during ANTI-10.
- **Where it occurs:** `C:\WanderIndia\assets\images\`.
- **Why it matters:** Wastes repo storage (~8.6 MB) and would be deployed needlessly to Firebase Hosting under `"public": "."`.
- **Recommended future action:** Delete the 9 disconnected AI-generated Varanasi files during release cleanup after explicit approval.

---

### MEDIUM PRIORITY

#### M-1. Occupational, Studio, & Season-Mismatched Lookbook Photographs
- **What is wrong:** 8 Lookbook cards show non-tourist workers, studio backdrops, sign close-ups, or out-of-season clothing:
  - `kashmir-solo-men-monsoon-01` (local boatman throwing fishing net)
  - `mumbai-solo-men-winter-01` (local tea-stall vendor in lungi/undershirt)
  - `delhi-kids-monsoon-01` (costumed street performer/busker)
  - `darjeeling-kids-monsoon-01` (`"CAFE HOUSE DARJEELING"` sign in B&W)
  - `mumbai-kids-winter-01` (B&W street documentary shot)
  - `dehradun-family-summer-01` (indoor studio portrait on red backdrop)
  - `manali-family-summer-01` (heavy snowsuits in deep snow labeled `Summer`)
  - `kashmir-kids-monsoon-01` (skiing in deep snow labeled `Monsoon`)
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js`.
- **Why it matters:** Violates middle/upper-class tourist styling guidance and seasonal accuracy rules.
- **Recommended future action:** Replace these 8 images with verified outdoor tourist apparel appropriate to each tagged season.

#### M-2. Same Subject Repeated Across Bhopal & Chandigarh Lookbooks
- **What is wrong:** Photographer `Nadeem Choudhary` appears twice in Bhopal (`bhopal-solo-men-summer-01` and `bhopal-solo-men-monsoon-01`, identical striped shirt by the same lake railing) and once in Chandigarh (`chandigarh-solo-men-summer-01`).
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js`.
- **Why it matters:** Creates repetitive visual lookbook cards inside Bhopal and cross-city visual overlap with Chandigarh.
- **Recommended future action:** Keep one Bhopal slot (`bhopal-solo-men-summer-01`) and replace the monsoon Bhopal and summer Chandigarh duplicates with distinct subjects.

#### M-3. Heavy Fallback Reliance in Chandigarh (`12/12`), Gangtok (`11/12`), and Bhopal (`10/12`)
- **What is wrong:** `chandigarh` has `0` `exact_destination` Lookbook images, `gangtok` has `1`, and `bhopal` has `2` (all remaining cards use `matching_indian_terrain`).
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js`.
- **Why it matters:** Reduces visual authenticity for travellers browsing those three specific cities.
- **Recommended future action:** Conduct targeted Pexels / Wikimedia / Flickr CC searches specifically for Sukhna Lake/Rock Garden (`chandigarh`), MG Marg/Tsomgo (`gangtok`), and Upper Lake/Taj-ul-Masajid/Sanchi (`bhopal`) tourist photos.

#### M-4. Inconsistent Top Navigation (`Outfit Guide` Link Missing on 4 Pages)
- **What is wrong:** `planner.html` and `outfit.html` include **Outfit Guide (`outfit.html`)** in the main top `<nav>`, while `index.html`, `destination.html`, `safety.html`, and `wishlist.html` do not. Footer links also vary (2 vs 6–7 links).
- **Where it occurs:** `<header>` / `<nav>` in `index.html`, `destination.html`, `safety.html`, `wishlist.html`.
- **Why it matters:** Users landing on the homepage, destination dossier, safety center, or wishlist cannot discover or navigate directly to the standalone Outfit Guide without going through Trip Planner first.
- **Recommended future action:** Standardize the header `<nav>` and footer partial links consistently across all 6 main pages.

#### M-5. Missing Attribution Metadata on 10 Local Hero Images & 2 Legacy Compatibility Items
- **What is wrong:** `dest-manali-hero` through `dest-dehradun-hero` (`10` local `assets/images/*.jpg` files) and `outfit-footwear-juttis` / `outfit-accessory-shawl` have `licenseName: "Editorial Archive"` with missing `sourcePlatform`, `photographer`, and verifiable copyright URLs (`36` missing core fields in `IMAGE_ATTRIBUTION_REGISTRY`).
- **Where it occurs:** `C:\WanderIndia\data\visual-library.js`.
- **Why it matters:** Commercial license provenance cannot be independently audited for those 12 assets.
- **Recommended future action:** Replace those 10 hero images with attributed Wikimedia Commons / Unsplash URLs (or verify & record original camera/license provenance if self-shot) and drop or attribute the 2 legacy singletons.

#### M-6. Incomplete Offline Hero Fallback Map in `planner.js`
- **What is wrong:** `localMap` inside `bannerImg.onerror` (`planner.js:3421-3433`) defines local JPGs for 10 cities (`manali`..`dehradun`) and omits `goa`, `jaipur`, and `kerala`, falling back to `assets/images/kashmir.jpg`.
- **Where it occurs:** `C:\WanderIndia\planner.js:3421-3433`.
- **Why it matters:** If Goa, Jaipur, or Kerala hero images fail offline or on restricted networks, the planner displays snowy Kashmir mountains instead of a beach/palace/backwater image.
- **Recommended future action:** Add local compressed fallback images (or deterministic SVG coastal/heritage backdrops) for `goa`, `jaipur`, and `kerala`.

---

### LOW PRIORITY

#### L-1. Outdated "8 Curated Destinations" Copy in `planner.html`
- **What is wrong:** `<p id="destination-hint">` displays `"Select any of WanderIndia's 8 curated destinations."` even though `#planner-destination` contains `13` destinations.
- **Where it occurs:** `C:\WanderIndia\planner.html:185`.
- **Why it matters:** Confuses users expecting only 8 cities.
- **Recommended future action:** Update copy to `"13 curated destinations"`.

#### L-2. Activity Card UI Omits Image Photographer Credit
- **What is wrong:** Signature Activity objects (`DESTINATION_VISUALS[dest].activities[i]`) store complete photographer/license fields in `data/visual-library.js`, but `.activity-card` rendering in `outfit.js:310-335` does not display a caption credit line (unlike `.lookbook-card`).
- **Where it occurs:** `C:\WanderIndia\outfit.js` (`renderDestinationExperience`).
- **Why it matters:** Best-practice attribution for Unsplash/Wikimedia works displays credit alongside the image.
- **Recommended future action:** Add a subtle `.activity-card-attr` footer line (outside changing protected activity content) if approved in future UI polish.

#### L-3. Live Budget Sidebar Sync Requires `input` Event Trigger (`planner.js`)
- **What is wrong:** `#v2-budget-summary` listens to `'input'` / `'change'` events (`planner.js:2941-2986`); if automation scripts or browser autofill modify input `.value` without firing `input`, sidebar `#summary-known-subtotal` stays `₹0` even when form submission computes `#cost-total-display` accurately.
- **Where it occurs:** `C:\WanderIndia\planner.js:2855-2986` and `3463-3685`.
- **Why it matters:** Minor edge case for browser autofill or script tests.
- **Recommended future action:** Invoke `updateLiveBudget()` at the start of `renderPlan()` so sidebar and results always remain synchronized.

#### L-4. Clearing Saved Trip Does Not Mention Independent Packing Storage Key
- **What is wrong:** Clicking `#btn-clear-saved` wipes `wanderindia_saved_trip` cleanly while customized packing lists remain saved in `wanderindia_packing_checklists_v1` (shared with `outfit.html`).
- **Where it occurs:** `C:\WanderIndia\planner.js` (`btnClearSaved`) vs `C:\WanderIndia\planner-outfit-engine.js` (`PACKING_STORAGE_KEY`).
- **Why it matters:** Intentional separation prevents losing standalone Outfit Guide checklists, though documenting it or offering a "Clear Packing Edits Too" hint helps power users.
- **Recommended future action:** Keep intentional separation and optionally add a tooltip/confirmation detail on Reset/Clear Saved Trip.

---

### ENHANCEMENT / OPTIONAL

1. **E-1. Consolidate Duplicated 13-Destination Catalog:** Unify core destination metadata (`id`, `name`, `region`, `tagline`, `heroImage`) currently duplicated across 8 files (`index.html`, `data/discovery.js`, `destination.js`, `planner.js`, `data/safety-data.js`, `data/planner-rates.js`, `data/outfits-data.js`, `data/visual-library.js`) into one canonical `data/destinations-core.js` registry.
2. **E-2. Defensive `escapeHTML()` in Discovery/Wishlist Renderers:** Add `escapeHTML()` around string fields interpolated into `innerHTML` inside `script.js`, `destination.js`, and `wishlist.js` for defense-in-depth parity with `planner.js` and `outfit.js`.
3. **E-3. Unit Weight Display Toggle (`kg` / `lbs`):** Optional luggage summary unit toggle inside Packing Checklist toolbar for international travellers flying weight-restricted domestic/international carriers.
