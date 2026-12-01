/**
 * =============================================================================
 * WanderIndia - Standalone Outfit Guide & Visual Library Controller (ANTI-09)
 * File: outfit.js
 *
 * Responsibilities:
 *  - URL parameter parsing (Planner-to-Outfit handoff)
 *  - Interactive image-backed destination selector (13 destinations)
 *  - Travel month selector & live seasonal updates
 *  - Visual destination experience rendering (Hero + 5-6 Activity Cards)
 *  - Actual clothing & outfit reference gallery with category tabs
 *  - Climatological normals & official temple attire protocols
 *  - Couple harmony palette swatches & family practicality advice
 *  - Day-wise activity-matched wardrobe timeline
 *  - Interactive categorized packing checklist
 *  - Graceful fallback image error handling (onerror)
 *  - Standalone A4 print & PDF guide export via window.print()
 * =============================================================================
 */

(function () {
  "use strict";

  // Application State
  const state = {
    destination: "varanasi",
    month: 11, // November (Festive Autumn / Winter Transition)
    travelGroup: "couple", // "solo" | "couple" | "family"
    adults: 2,
    children: 0,
    infants: 0,
    activeCategory: "all",
    activeSeason: "all",
    searchQuery: ""
  };

  // Safe Inline SVG Fallbacks (Ensures clothing never falls back to landscapes or temples)
  const FALLBACK_CLOTHING_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">' +
        '<rect width="400" height="300" fill="#f8fafc"/>' +
        '<text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="42">👗</text>' +
        '<text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="14" fill="#64748b" font-weight="600">Clothing Reference Image</text>' +
      '</svg>'
    );

  const FALLBACK_DEST_SVG =
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      '<svg xmlns="http://www.w3.org/2000/svg" width="800" height="400" viewBox="0 0 800 400">' +
        '<rect width="800" height="400" fill="#0f172a"/>' +
        '<text x="50%" y="45%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="48">🏛️</text>' +
        '<text x="50%" y="65%" dominant-baseline="middle" text-anchor="middle" font-family="sans-serif" font-size="16" fill="#94a3b8" font-weight="600">Destination Visual Experience</text>' +
      '</svg>'
    );

  // Helper: Escape HTML
  function escapeHTML(str) {
    if (!str || typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // Parse URL Query Parameters for Planner-to-Outfit Handoff
  function parseUrlParams() {
    if (typeof window === "undefined" || !window.location) return;
    const params = new URLSearchParams(window.location.search);

    const destParam = params.get("destination") || params.get("dest");
    if (destParam && typeof destParam === "string") {
      state.destination = destParam.trim().toLowerCase();
    }

    const monthParam = params.get("month") || params.get("m");
    if (monthParam) {
      const parsedMonth = parseInt(monthParam, 10);
      if (!isNaN(parsedMonth) && parsedMonth >= 1 && parsedMonth <= 12) {
        state.month = parsedMonth;
      }
    }

    const adultsParam = params.get("adults");
    if (adultsParam) state.adults = parseInt(adultsParam, 10) || 2;

    const childrenParam = params.get("children");
    if (childrenParam) state.children = parseInt(childrenParam, 10) || 0;

    const infantsParam = params.get("infants");
    if (infantsParam) state.infants = parseInt(infantsParam, 10) || 0;

    const groupParam = params.get("group") || params.get("travellerGroup");
    if (groupParam && ["solo", "couple", "family"].includes(groupParam.toLowerCase())) {
      state.travelGroup = groupParam.toLowerCase();
    } else if (state.adults === 1 && state.children === 0) {
      state.travelGroup = "solo";
    } else if (state.children > 0 || state.infants > 0 || state.adults > 2) {
      state.travelGroup = "family";
    } else {
      state.travelGroup = "couple";
    }

    // Check if parameters were passed from Planner
    const hasHandoff = params.has("destination") || params.has("dest") || params.has("month");
    const handoffBanner = document.querySelector("#planner-handoff-banner");
    const handoffText = document.querySelector("#handoff-trip-details");
    const handoffBackLink = document.querySelector("#handoff-back-link");

    if (hasHandoff && handoffBanner && handoffText) {
      handoffBanner.hidden = false;
      const monthNames = [
        "January", "February", "March", "April", "May", "June",
        "July", "August", "September", "October", "November", "December"
      ];
      handoffText.textContent = `${state.destination.toUpperCase()} • ${monthNames[state.month - 1]} • ${state.adults} Adults${state.children > 0 ? `, ${state.children} Children` : ""}`;
      if (handoffBackLink) {
        handoffBackLink.href = `planner.html?destination=${encodeURIComponent(state.destination)}&month=${state.month}&adults=${state.adults}`;
      }
    }
  }

  // Render 13 Image-Backed Destination Cards (1 Hero + 3 Activities Collage)
  function renderDestinationCards() {
    const grid = document.querySelector("#dest-card-grid");
    const visualLib = window.WANDERINDIA_VISUAL_LIBRARY || window.WanderIndiaVisuals;
    if (!grid || !visualLib) return;

    const visuals = visualLib.DESTINATION_VISUALS;
    const destKeys = Object.keys(visuals);

    grid.innerHTML = destKeys.map(key => {
      const dest = visuals[key];
      const isActive = key === state.destination;
      const hero = dest.hero || {};
      const heroUrl = hero.imageUrl || "assets/images/varanashi.jpg";
      const isHeroHttp = heroUrl.startsWith("http");

      // 3 Supporting activity photos for collage strip
      const supportingActs = (dest.activities || []).slice(0, 3);
      const collageHtml = supportingActs.map(act => {
        const actUrl = act.imageUrl || (act.image && act.image.imageUrl) || "assets/images/varanashi.jpg";
        const isActHttp = actUrl.startsWith("http");
        return `
          <div class="dest-collage-thumb-wrap" title="${escapeHTML(act.title)}">
            <img
              src="${escapeHTML(actUrl)}"
              alt="${escapeHTML(act.title)}"
              class="dest-collage-thumb"
              loading="lazy"
              ${isActHttp ? 'crossorigin="anonymous"' : ''}
              onerror="this.onerror=null; this.src='${FALLBACK_DEST_SVG}';"
            >
          </div>
        `;
      }).join("");

      return `
        <article
          class="dest-select-card ${isActive ? 'active' : ''}"
          data-dest="${key}"
          role="radio"
          aria-checked="${isActive ? 'true' : 'false'}"
          tabindex="0"
          aria-label="${escapeHTML(dest.name)} Destination"
        >
          <div class="dest-card-primary-frame">
            <img
              src="${escapeHTML(heroUrl)}"
              alt="${escapeHTML(dest.name)} Hero"
              class="dest-card-primary-img"
              loading="lazy"
              ${isHeroHttp ? 'crossorigin="anonymous"' : ''}
              onerror="this.onerror=null; this.src='${FALLBACK_DEST_SVG}';"
            >
            <div class="dest-card-primary-overlay">
              <span class="dest-card-badge">${escapeHTML(dest.name)}</span>
              <span class="dest-card-selected-badge">✓ Selected</span>
            </div>
          </div>
          <div class="dest-card-collage-strip">
            ${collageHtml}
          </div>
          <div class="dest-card-body">
            <div>
              <h4 class="dest-card-title">${escapeHTML(dest.name)}</h4>
              <p class="dest-card-sub">${escapeHTML(dest.tagline || 'India Premier Cultural & Scenic Destination')}</p>
            </div>
            <div class="dest-card-footer">
              <span class="dest-card-exp-count">${(dest.activities || []).length} Experiences</span>
              <span class="dest-card-action">${isActive ? '● Active Destination' : 'Click to View →'}</span>
            </div>
          </div>
        </article>
      `;
    }).join("");

    // Bind card click & keypress events
    grid.querySelectorAll(".dest-select-card").forEach(card => {
      const selectDest = () => {
        const key = card.getAttribute("data-dest");
        if (!key) return;
        if (key !== state.destination) {
          state.destination = key;
          // Clear destination-scoped search query on destination switch
          state.searchQuery = "";
          const searchInput = document.querySelector("#lookbook-search-input");
          const clearBtn = document.querySelector("#lookbook-search-clear");
          if (searchInput) searchInput.value = "";
          if (clearBtn) clearBtn.hidden = true;

          updateActiveDestination();
          // Smooth-scroll to the Visual Destination Experience section
          const expSection = document.querySelector("#dest-experience-card");
          if (expSection) {
            expSection.scrollIntoView({ behavior: "smooth", block: "start" });
          }
        }
      };

      card.addEventListener("click", selectDest);
      card.addEventListener("keydown", e => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          selectDest();
        }
      });
    });
  }

  // Update Month Pills State & Badge
  function updateMonthSelector() {
    const pillsRow = document.querySelector("#month-pills-row");
    const seasonBadge = document.querySelector("#current-season-badge");
    if (!pillsRow) return;

    pillsRow.querySelectorAll(".month-pill").forEach(pill => {
      const m = parseInt(pill.getAttribute("data-month"), 10);
      if (m === state.month) {
        pill.classList.add("active");
        pill.setAttribute("aria-checked", "true");
      } else {
        pill.classList.remove("active");
        pill.setAttribute("aria-checked", "false");
      }
    });

    if (seasonBadge && window.WANDERINDIA_OUTFIT_ENGINE) {
      const s = window.WANDERINDIA_OUTFIT_ENGINE.resolveSeason(state.month);
      seasonBadge.textContent = s ? s.label : "Winter";
    }
  }

  // Bind Month Pills
  function bindMonthSelector() {
    const pillsRow = document.querySelector("#month-pills-row");
    if (!pillsRow) return;

    pillsRow.querySelectorAll(".month-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        const m = parseInt(pill.getAttribute("data-month"), 10);
        if (m && m !== state.month) {
          state.month = m;
          updateMonthSelector();
          renderAllShowcases();
        }
      });
    });
  }

  // Section A: Render Destination Visual Experience (Hero Backdrop + 5 Signature Activities)
  function renderDestinationExperience() {
    const heroBackdrop = document.querySelector("#dest-hero-backdrop");
    const activitiesGrid = document.querySelector("#activity-cards-grid");
    const visualLib = window.WANDERINDIA_VISUAL_LIBRARY || window.WanderIndiaVisuals;
    if (!visualLib) return;

    const destVisuals = visualLib.getDestinationVisuals(state.destination);
    if (!destVisuals) return;

    const destHeading = document.querySelector("#selected-destination-heading, .selected-dest-heading");
    if (destHeading) {
      destHeading.textContent = destVisuals.name || state.destination;
    }

    // 1. Hero Backdrop
    if (heroBackdrop) {
      const hero = destVisuals.hero || {};
      const heroImgUrl = hero.imageUrl || "assets/images/varanashi.jpg";
      heroBackdrop.style.backgroundImage = `url('${heroImgUrl}')`;
      heroBackdrop.innerHTML = `
        <div class="hero-overlay-content">
          <span class="hero-overlay-badge">Iconic Panorama</span>
          <h4 class="hero-overlay-title">${escapeHTML(destVisuals.name)} Panorama</h4>
          <p class="hero-overlay-desc">${escapeHTML(destVisuals.tagline || hero.title)}</p>
          <div class="hero-overlay-attribution">
            <span>Photo by <strong>${escapeHTML(hero.creator || 'WanderIndia Archive')}</strong></span> &bull;
            <a href="${escapeHTML(hero.sourceWebpage || '#')}" target="_blank" rel="noopener noreferrer">${escapeHTML(hero.licenseName || 'Editorial Archive')}</a>
          </div>
        </div>
      `;
    }

    // 2. 5 Signature Activity Visual Cards
    if (activitiesGrid) {
      const acts = destVisuals.activities || [];
      activitiesGrid.innerHTML = acts.map(act => {
        const actUrl = act.imageUrl || (act.image && act.image.imageUrl) || "assets/images/varanashi.jpg";
        const isHttp = actUrl.startsWith("http");
        const creator = act.creator || (act.image && act.image.creator) || "WanderIndia Visual Archive";
        const sourceWebpage = act.sourceWebpage || (act.image && act.image.sourceWebpage) || "#";
        const licenseName = act.licenseName || (act.image && act.image.licenseName) || "Editorial Archive";
        const keyLabel = (act.key || '').replace(/_/g, ' ');

        return `
          <article class="activity-visual-card">
            <div class="activity-img-wrap">
              <img
                src="${escapeHTML(actUrl)}"
                alt="${escapeHTML(act.title)}"
                class="activity-img"
                loading="lazy"
                ${isHttp ? 'crossorigin="anonymous"' : ''}
                onerror="this.onerror=null; this.src='${FALLBACK_DEST_SVG}';"
              >
              <span class="activity-icon-badge">${act.icon || '📍'} ${escapeHTML(keyLabel)}</span>
            </div>
            <div class="activity-info">
              <div>
                <h5 class="activity-card-title">${escapeHTML(act.title)}</h5>
                <p class="activity-card-sub">${escapeHTML(act.sub || '')}</p>
                <div class="activity-attire-tip">
                  <strong>Recommended Attire:</strong> ${escapeHTML(act.recommendedAttire || 'Comfortable coordinates')}
                </div>
              </div>
              <div class="activity-attribution">
                <span>Photo by <strong>${escapeHTML(creator)}</strong></span> &bull;
                <a href="${escapeHTML(sourceWebpage)}" target="_blank" rel="noopener noreferrer">${escapeHTML(licenseName)}</a>
              </div>
            </div>
          </article>
        `;
      }).join("");
    }
  }

  // Section B: Render Climatological Normals & Official Cultural Protocols
  function renderClimateAndProtocols() {
    const climateStrip = document.querySelector("#climate-normals-strip");
    const advisoryBox = document.querySelector("#cultural-advisory-box");
    if (!window.WANDERINDIA_OUTFIT_ENGINE) return;

    try {
      const profile = window.WANDERINDIA_OUTFIT_ENGINE.getClimateProfile(state.destination, state.month);
      const attire = window.WANDERINDIA_OUTFIT_ENGINE.getAttireRules(state.destination);

      if (climateStrip && profile) {
        climateStrip.innerHTML = `
          <div class="climate-box">
            <span class="climate-label">🌡️ Temperature (Normals)</span>
            <span class="climate-value">${escapeHTML(profile.tempRangeStr)}</span>
          </div>
          <div class="climate-box">
            <span class="climate-label">🌧️ Monthly Rainfall</span>
            <span class="climate-value">${escapeHTML(profile.rainfallStr)}</span>
          </div>
          <div class="climate-box">
            <span class="climate-label">💧 Relative Humidity</span>
            <span class="climate-value">${escapeHTML(profile.humidityStr)}</span>
          </div>
          <div class="climate-box">
            <span class="climate-label">⛅ Sky Condition</span>
            <span class="climate-value" style="font-size: 0.92rem; font-weight: 600;">${escapeHTML(profile.condition)}</span>
          </div>
        `;
      }

      if (advisoryBox && attire) {
        advisoryBox.innerHTML = `
          <h4 class="advisory-header-title">
            <span aria-hidden="true">🏛️</span> Official Cultural &amp; Temple Attire Guidelines
            ${attire.hasStrictCode ? '<span class="strict-code-badge" style="margin-left: auto;">Strict Code Enforced</span>' : ''}
          </h4>
          <ul class="advisory-list">
            ${attire.raw.map(rule => `<li>${escapeHTML(rule)}</li>`).join("")}
          </ul>
        `;
      }
    } catch (e) {
      console.warn("Climate profile retrieval warning:", e);
    }
  }

  // Helper to build a single editorial lookbook card
  function buildLookbookCardHtml(item) {
    const isHttp = (item.imageUrl || "").startsWith("http");
    const groupType = (item.groupType || item.travellerGroup || "").toLowerCase();
    const genderVal = (item.gender || item.genderCategory || "").toLowerCase();
    const seasonVal = (item.season || "").toLowerCase();
    const grpBadge = groupType ? groupType.charAt(0).toUpperCase() + groupType.slice(1) : "";
    const genBadge = genderVal
      ? (genderVal === "kids_girls" ? "Kids & Girls" : genderVal.charAt(0).toUpperCase() + genderVal.slice(1))
      : "";
    const seasonBadge = seasonVal ? seasonVal.charAt(0).toUpperCase() + seasonVal.slice(1) : "";
    const destId = item.destinationId || item.destination || "India";
    const photographer = item.photographer || item.creator || "Verified Contributor";
    const sourcePage = item.sourcePageUrl || item.sourceWebpage || "#";
    const license = item.license || item.licenseName || "Verified License";
    const platform = item.sourcePlatform ? ` (${item.sourcePlatform})` : "";
    const wearText = item.wearNote || item.stylingDescription || item.clothingType || "";
    const fabricText = item.fabricGuidance || item.clothingType || "Breathable destination-matched weave";

    return `
      <article
        class="clothing-reference-card lookbook-card"
        data-category="${escapeHTML(item.category || '')}"
        data-traveller-group="${escapeHTML(groupType)}"
        data-gender-category="${escapeHTML(item.genderCategory || genderVal)}"
        data-season="${escapeHTML(seasonVal)}"
        data-featured="${item.isFeatured ? 'true' : 'false'}"
        data-destination="${escapeHTML(destId)}"
      >
        <div class="clothing-img-wrap lookbook-img-wrap">
          <img
            src="${escapeHTML(item.imageUrl)}"
            alt="${escapeHTML(item.title)}"
            class="clothing-img lookbook-img"
            loading="lazy"
            ${isHttp ? 'crossorigin="anonymous"' : ''}
            onerror="this.onerror=null; this.src='${FALLBACK_CLOTHING_SVG}';"
          >
          <span class="clothing-type-tag lookbook-badge">${escapeHTML(item.editorialCategory || item.category || 'Travel Look')}</span>
          <span class="lookbook-dest-badge">${escapeHTML(destId.toUpperCase())}</span>
          ${grpBadge ? `<span class="lookbook-group-badge">${escapeHTML(grpBadge)}${genBadge ? ` • ${escapeHTML(genBadge)}` : ''}</span>` : ''}
          ${seasonBadge ? `<span class="lookbook-season-badge">${escapeHTML(seasonBadge)}</span>` : ''}
        </div>
        <div class="clothing-info lookbook-info">
          <div>
            <h5 class="clothing-title lookbook-card-title">${escapeHTML(item.title)}</h5>
            <p class="lookbook-styling-desc"><strong>Wear Recommendation:</strong> ${escapeHTML(wearText)}</p>
            <div class="lookbook-suitability-box">
              <span class="suitability-label">📍 Why it suits ${escapeHTML(destId.toUpperCase())}:</span>
              <p class="clothing-relevance-note suitability-text">${escapeHTML(item.destinationSuitability || item.relevanceTag || '')}</p>
            </div>
            <div class="lookbook-meta-grid">
              <div class="lookbook-meta-item">
                <span class="meta-label">🧵 Fabric &amp; Layering:</span>
                <span class="meta-val">${escapeHTML(fabricText)}</span>
              </div>
              <div class="lookbook-meta-item">
                <span class="meta-label">👟 Recommended Footwear:</span>
                <span class="meta-val">${escapeHTML(item.recommendedFootwear || 'Terrain-appropriate comfortable shoes')}</span>
              </div>
              <div class="lookbook-meta-item">
                <span class="meta-label">🎒 Essential Accessories:</span>
                <span class="meta-val">${escapeHTML(item.accessories || 'Sun protection and lightweight stole')}</span>
              </div>
            </div>
            ${item.seasonNote ? `
              <div class="lookbook-season-pill">
                <span aria-hidden="true">⛅</span>
                <span>${escapeHTML(item.seasonNote)}</span>
              </div>
            ` : ''}
          </div>
          <div class="clothing-attribution lookbook-attribution">
            <span>Photo by <strong>${escapeHTML(photographer)}</strong>${escapeHTML(platform)}</span> &bull;
            <a href="${escapeHTML(sourcePage)}" target="_blank" rel="noopener noreferrer">${escapeHTML(license)}</a>
          </div>
        </div>
      </article>
    `;
  }

  // Helper to reset lookbook filters cleanly
  function resetLookbookFilters() {
    state.activeCategory = "all";
    state.activeSeason = "all";
    state.searchQuery = "";

    const searchInput = document.querySelector("#lookbook-search-input");
    const clearBtn = document.querySelector("#lookbook-search-clear");
    if (searchInput) searchInput.value = "";
    if (clearBtn) clearBtn.hidden = true;

    updateLookbookFilterUI();
    renderOutfitGallery();
  }

  // Sync active states for traveller and season tabs
  function updateLookbookFilterUI() {
    const tabsContainer = document.querySelector("#outfit-filter-tabs");
    if (tabsContainer) {
      tabsContainer.querySelectorAll(".filter-tab").forEach(tab => {
        tab.removeAttribute("hidden");
        const isAct = tab.getAttribute("data-category") === state.activeCategory;
        tab.classList.toggle("active", isAct);
        tab.setAttribute("aria-selected", isAct ? "true" : "false");
      });
    }

    const seasonContainer = document.querySelector("#outfit-season-tabs");
    if (seasonContainer) {
      seasonContainer.querySelectorAll(".season-tab").forEach(tab => {
        const isAct = tab.getAttribute("data-season") === state.activeSeason;
        tab.classList.toggle("active", isAct);
        tab.setAttribute("aria-selected", isAct ? "true" : "false");
      });
    }
  }

  // Section C: Render Travel Fashion Editorial Lookbook (Destination-First Personalization)
  function renderOutfitGallery() {
    const galleryGrid = document.querySelector("#outfit-cards-grid");
    const destTag = document.querySelector("#lookbook-dest-tag");
    const visualLib = window.WANDERINDIA_VISUAL_LIBRARY || window.WanderIndiaVisuals;
    if (!galleryGrid || !visualLib) return;

    const destObj = visualLib.getDestinationVisuals(state.destination);
    const destName = destObj ? destObj.name : (state.destination.charAt(0).toUpperCase() + state.destination.slice(1));
    const isDefaultView = state.activeCategory === "all" && state.activeSeason === "all" && !state.searchQuery.trim();

    // Primary Destination Gallery (Strict Destination-First Isolation + Season + Search)
    const items = visualLib.getOutfitVisualsByCategory(
      state.activeCategory,
      state.destination,
      null,
      {
        season: state.activeSeason,
        searchQuery: state.searchQuery,
        featuredOnly: isDefaultView
      }
    );

    if (destTag) {
      const seasonLabel = state.activeSeason !== "all" ? ` • ${state.activeSeason.charAt(0).toUpperCase() + state.activeSeason.slice(1)}` : "";
      const searchLabel = state.searchQuery.trim() ? ` • "${state.searchQuery.trim()}"` : "";
      destTag.innerHTML = `Showing <strong>${items.length}</strong> curated outfits for <strong>${escapeHTML(destName)}</strong>${escapeHTML(seasonLabel)}${escapeHTML(searchLabel)}`;
    }

    if (items.length > 0) {
      galleryGrid.innerHTML = items.map(buildLookbookCardHtml).join("");
    } else {
      galleryGrid.innerHTML = `
        <div class="lookbook-empty-state" style="grid-column: 1 / -1; padding: 2.5rem 1.5rem; text-align: center; background: #ffffff; border: 1px dashed #cbd5e1; border-radius: 12px;">
          <p style="margin: 0 0 0.75rem 0; font-size: 1rem; color: #475569;">
            No curated outfits matched your current filter${state.activeSeason !== "all" ? ` (<strong>${escapeHTML(state.activeSeason)}</strong>)` : ""}${state.searchQuery.trim() ? ` for "<strong>${escapeHTML(state.searchQuery.trim())}</strong>"` : ""} in <strong>${escapeHTML(destName)}</strong>.
          </p>
          <button type="button" id="btn-reset-lookbook-filters" class="filter-tab active" style="display: inline-block;">
            Reset Filters &amp; View All ${escapeHTML(destName)} Outfits
          </button>
        </div>
      `;
      const resetBtn = galleryGrid.querySelector("#btn-reset-lookbook-filters");
      if (resetBtn) {
        resetBtn.addEventListener("click", resetLookbookFilters);
      }
    }
  }

  // Keep Lookbook tabs accessible and sync active tab state
  function updateLookbookTabsForGroup() {
    updateLookbookFilterUI();
  }

  // Bind Outfit Category Filter Tabs, Season Pills, and Destination-Scoped Search
  function bindOutfitFilterTabs() {
    const tabsContainer = document.querySelector("#outfit-filter-tabs");
    if (tabsContainer) {
      tabsContainer.querySelectorAll(".filter-tab").forEach(tab => {
        tab.addEventListener("click", () => {
          state.activeCategory = tab.getAttribute("data-category") || "all";
          updateLookbookFilterUI();
          renderOutfitGallery();
        });
      });
    }

    const seasonContainer = document.querySelector("#outfit-season-tabs");
    if (seasonContainer) {
      seasonContainer.querySelectorAll(".season-tab").forEach(tab => {
        tab.addEventListener("click", () => {
          state.activeSeason = tab.getAttribute("data-season") || "all";
          updateLookbookFilterUI();
          renderOutfitGallery();
        });
      });
    }

    const searchInput = document.querySelector("#lookbook-search-input");
    const clearBtn = document.querySelector("#lookbook-search-clear");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.searchQuery = searchInput.value || "";
        if (clearBtn) clearBtn.hidden = state.searchQuery.trim().length === 0;
        renderOutfitGallery();
      });
    }
    if (clearBtn && searchInput) {
      clearBtn.addEventListener("click", () => {
        searchInput.value = "";
        state.searchQuery = "";
        clearBtn.hidden = true;
        renderOutfitGallery();
        searchInput.focus();
      });
    }
  }

  // Update Group Selector UI State
  function updateGroupSelectorUI() {
    const groupPillsRow = document.querySelector("#group-pills-row");
    const currentGroupBadge = document.querySelector("#current-group-badge");

    if (groupPillsRow) {
      groupPillsRow.querySelectorAll(".group-pill").forEach(pill => {
        const grp = pill.getAttribute("data-group");
        if (grp === state.travelGroup) {
          pill.classList.add("active");
          pill.setAttribute("aria-checked", "true");
        } else {
          pill.classList.remove("active");
          pill.setAttribute("aria-checked", "false");
        }
      });
    }

    if (currentGroupBadge) {
      if (state.travelGroup === "solo") {
        currentGroupBadge.textContent = "Solo Explorer (1 Adult)";
      } else if (state.travelGroup === "couple") {
        currentGroupBadge.textContent = "Couple (2 Adults)";
      } else if (state.travelGroup === "family") {
        currentGroupBadge.textContent = "Family (2 Adults, 1 Child)";
      }
    }
  }

  // Bind Group Selector Pills (Step 3)
  function bindGroupSelector() {
    const groupPillsRow = document.querySelector("#group-pills-row");
    if (!groupPillsRow) return;

    groupPillsRow.querySelectorAll(".group-pill").forEach(pill => {
      pill.addEventListener("click", () => {
        const grp = pill.getAttribute("data-group") || "couple";
        state.travelGroup = grp;

        if (grp === "solo") {
          state.adults = 1;
          state.children = 0;
          state.infants = 0;
          state.activeCategory = "solo";
        } else if (grp === "couple") {
          state.adults = 2;
          state.children = 0;
          state.infants = 0;
          state.activeCategory = "couples";
        } else if (grp === "family") {
          state.adults = 2;
          state.children = 1;
          state.infants = 0;
          state.activeCategory = "families";
        }

        updateGroupSelectorUI();
        updateLookbookTabsForGroup(grp);
        renderOutfitGallery();
        renderPersonas();
        renderDayWiseTimeline();
        renderPackingChecklist();
      });
    });
  }

  // Section D: Render Personas (Couple Harmony & Family Guidance)
  function renderPersonas() {
    const container = document.querySelector("#personas-grid-container");
    if (!container || !window.WANDERINDIA_OUTFIT_ENGINE) return;

    try {
      const rec = window.WANDERINDIA_OUTFIT_ENGINE.generateOutfitRecommendations({
        destination: state.destination,
        month: state.month,
        adults: state.adults,
        children: state.children,
        infants: state.infants
      });

      const swatchesHtml = (rec.coupleStyling && rec.coupleStyling.swatches)
        ? rec.coupleStyling.swatches.map(s => `
            <span class="palette-swatch" style="background:${escapeHTML(s.hex)}; color:${s.textDark ? '#1a1a1a' : '#ffffff'};">
              ${escapeHTML(s.name)}
            </span>
          `).join("")
        : "";

      container.innerHTML = `
        <div class="persona-card">
          <div class="persona-card-header">
            <span aria-hidden="true" style="font-size: 1.25rem;">👫</span>
            <h4>Couple Styling &amp; Harmonious Palette</h4>
          </div>
          <div class="persona-text-block">
            <strong>${escapeHTML(rec.coupleStyling.palette)}</strong>
            <div class="palette-swatches-wrap" style="margin: 0.5rem 0;">${swatchesHtml}</div>
            <p style="margin: 0.35rem 0 0.2rem 0;"><strong>☀️ Daytime:</strong> ${escapeHTML(rec.coupleStyling.dayWear)}</p>
            <p style="margin: 0 0 0.4rem 0;"><strong>🌙 Evening:</strong> ${escapeHTML(rec.coupleStyling.eveningWear)}</p>
          </div>
          <div class="persona-tip-box">
            <strong>Styling Tip:</strong> ${escapeHTML(rec.coupleStyling.tip)}
          </div>
        </div>

        <div class="persona-card">
          <div class="persona-card-header">
            <span aria-hidden="true" style="font-size: 1.25rem;">👨‍👩‍👧‍👦</span>
            <h4>Family &amp; Children Practicality</h4>
          </div>
          <div class="persona-text-block">
            <p style="margin: 0 0 0.4rem 0;"><strong>Adults:</strong> ${escapeHTML(rec.familyStyling.adults)}</p>
            <p style="margin: 0 0 0.4rem 0;"><strong>Kids:</strong> ${escapeHTML(rec.familyStyling.kids)}</p>
            <p style="margin: 0 0 0.4rem 0;"><strong>Infants:</strong> ${escapeHTML(rec.familyStyling.infants)}</p>
          </div>
          <div class="persona-tip-box">
            <strong>Family Packing Rule:</strong> Pack dedicated change pouches for sudden coastal humidity or temple feet washing rituals.
          </div>
        </div>
      `;
    } catch (e) {
      console.warn("Personas render warning:", e);
    }
  }

  // Section E: Render Day-Wise Activity-Matched Timeline
  function renderDayWiseTimeline() {
    const container = document.querySelector("#daywise-timeline-container");
    if (!container || !window.WANDERINDIA_OUTFIT_ENGINE || !window.WANDERINDIA_VISUAL_LIBRARY) return;

    try {
      const destVisuals = window.WANDERINDIA_VISUAL_LIBRARY.getDestinationVisuals(state.destination);
      const acts = destVisuals.activities || [];

      // Create a sample 5-day activity schedule using destination signature activities
      const mockDays = acts.slice(0, 5).map((act, idx) => ({
        dayNumber: idx + 1,
        themeTitle: `Day ${idx + 1}: ${act.title}`,
        morning: { title: act.title, category: act.key },
        afternoon: { title: `${destVisuals.name} Exploration`, category: "Heritage" },
        evening: { title: `${destVisuals.name} Sunset & Dinner`, category: "Dining" }
      }));

      const dayOutfits = window.WANDERINDIA_OUTFIT_ENGINE.generateDayWiseOutfitPlan(
        mockDays,
        state.destination,
        state.month,
        { adults: state.adults, children: state.children, infants: state.infants }
      );

      container.innerHTML = dayOutfits.map(day => `
        <div class="day-outfit-card">
          <div class="day-outfit-card-head">
            <h5 class="day-outfit-title">${escapeHTML(day.dayTitle)}</h5>
            <div class="day-outfit-badges">
              ${day.specialFlags.map(f => {
                let cls = "day-flag-pill";
                if (f.includes("Temple") || f.includes("Sacred")) cls += " day-flag-spiritual";
                else if (f.includes("Trail") || f.includes("Adventure")) cls += " day-flag-adventure";
                else if (f.includes("Water") || f.includes("Coastal")) cls += " day-flag-water";
                return `<span class="${cls}">${escapeHTML(f)}</span>`;
              }).join("")}
            </div>
          </div>
          <div class="day-outfit-body">
            <div class="outfit-block">
              <h5>☀️ Daytime Excursions</h5>
              <p><strong>Top:</strong> ${escapeHTML(day.daytimeAttire.upper)}</p>
              <p><strong>Bottom:</strong> ${escapeHTML(day.daytimeAttire.lower)}</p>
              <p><strong>Footwear:</strong> ${escapeHTML(day.daytimeAttire.footwear)}</p>
            </div>
            <div class="outfit-block">
              <h5>🌙 Evening Transition</h5>
              <p>${escapeHTML(day.eveningAttire)}</p>
            </div>
            <div class="outfit-why-note">
              <strong>Why this outfit:</strong> ${escapeHTML(day.reasoning)}
            </div>
          </div>
        </div>
      `).join("");
    } catch (e) {
      console.warn("Day-wise timeline warning:", e);
    }
  }

  let activePackingCtrl = null;

  // Section F: Render Interactive Packing Checklist
  function renderPackingChecklist() {
    const container = document.querySelector("#packing-columns-grid");
    const toolbar = document.querySelector("#packing-toolbar");
    if (!container || !window.WANDERINDIA_OUTFIT_ENGINE) return;

    try {
      if (typeof window.WANDERINDIA_OUTFIT_ENGINE.mountInteractivePackingChecklist === "function") {
        activePackingCtrl = window.WANDERINDIA_OUTFIT_ENGINE.mountInteractivePackingChecklist({
          toolbarEl: toolbar,
          gridEl: container,
          destKey: state.destination,
          monthNumber: state.month,
          travellerGroup: { adults: state.adults, children: state.children, infants: state.infants },
          idPrefix: "standalone-pack-"
        });
        return;
      }

      const checklist = window.WANDERINDIA_OUTFIT_ENGINE.getPackingChecklist(
        state.destination,
        state.month,
        { adults: state.adults, children: state.children, infants: state.infants }
      );

      container.innerHTML = `
        <div class="packing-category-col">
          <h5>👕 Clothing (${checklist.clothing.length})</h5>
          <ul class="packing-items-list">
            ${checklist.clothing.map((c, i) => `
              <li>
                <label class="packing-item-label">
                  <input type="checkbox" id="standalone-pack-c-${i}">
                  <span>${escapeHTML(c)}</span>
                </label>
              </li>
            `).join("")}
          </ul>
        </div>
        <div class="packing-category-col">
          <h5>👟 Footwear (${checklist.footwear.length})</h5>
          <ul class="packing-items-list">
            ${checklist.footwear.map((f, i) => `
              <li>
                <label class="packing-item-label">
                  <input type="checkbox" id="standalone-pack-f-${i}">
                  <span>${escapeHTML(f)}</span>
                </label>
              </li>
            `).join("")}
          </ul>
        </div>
        <div class="packing-category-col">
          <h5>🎒 Weather Gear &amp; Tech</h5>
          <ul class="packing-items-list">
            ${checklist.weatherGear.map((w, i) => `
              <li>
                <label class="packing-item-label">
                  <input type="checkbox" id="standalone-pack-w-${i}">
                  <span>${escapeHTML(w)}</span>
                </label>
              </li>
            `).join("")}
          </ul>
        </div>
        <div class="packing-category-col">
          <h5>🧴 Toiletries &amp; Care</h5>
          <ul class="packing-items-list">
            ${checklist.toiletries.map((t, i) => `
              <li>
                <label class="packing-item-label">
                  <input type="checkbox" id="standalone-pack-t-${i}">
                  <span>${escapeHTML(t)}</span>
                </label>
              </li>
            `).join("")}
          </ul>
        </div>
      `;
    } catch (e) {
      console.warn("Packing checklist warning:", e);
    }
  }

  // Update Trip Planner Handoff CTA Button
  function updatePlannerHandoffButton() {
    const btn = document.querySelector("#btn-planner-handoff");
    if (btn) {
      btn.href = `planner.html?destination=${encodeURIComponent(state.destination)}&month=${state.month}&adults=${state.adults}`;
      btn.textContent = `🧭 Plan Complete Trip for ${state.destination.toUpperCase()} in Trip Planner →`;
    }
  }

  // Bind Standalone Print / PDF Button
  function bindPrintButton() {
    const btn = document.querySelector("#btn-print-standalone-guide");
    const printContainer = document.querySelector("#wanderindia-print-container");
    if (!btn || !printContainer || !window.WANDERINDIA_OUTFIT_ENGINE) return;

    btn.addEventListener("click", () => {
      try {
        const outfitData = window.WANDERINDIA_OUTFIT_ENGINE.generateOutfitRecommendations({
          destination: state.destination,
          month: state.month,
          adults: state.adults,
          children: state.children,
          infants: state.infants
        });

        const destVisuals = window.WANDERINDIA_VISUAL_LIBRARY.getDestinationVisuals(state.destination);
        const acts = destVisuals.activities || [];
        const mockDays = acts.slice(0, 5).map((act, idx) => ({
          dayNumber: idx + 1,
          themeTitle: `Day ${idx + 1}: ${act.title}`,
          morning: { title: act.title, category: act.key },
          afternoon: { title: `${destVisuals.name} Exploration`, category: "Heritage" },
          evening: { title: `${destVisuals.name} Sunset & Dinner`, category: "Dining" }
        }));

        const dayOutfits = window.WANDERINDIA_OUTFIT_ENGINE.generateDayWiseOutfitPlan(
          mockDays,
          state.destination,
          state.month,
          { adults: state.adults, children: state.children, infants: state.infants }
        );

        const guideHtml = window.WANDERINDIA_OUTFIT_ENGINE.generatePrintableGuideHTML(outfitData, dayOutfits, {
          depCity: "India Gateway",
          days: 5,
          nights: 4,
          travellersSummary: `${state.adults} Adults${state.children > 0 ? `, ${state.children} Children` : ""}`,
          packingItems: activePackingCtrl ? activePackingCtrl.getItems() : null
        });

        printContainer.innerHTML = guideHtml;
        window.print();
      } catch (e) {
        console.error("Print generation error:", e);
      }
    });
  }

  // Update All Showcases on State Change
  function renderAllShowcases() {
    renderDestinationExperience();
    renderClimateAndProtocols();
    renderOutfitGallery();
    renderPersonas();
    renderDayWiseTimeline();
    renderPackingChecklist();
    updatePlannerHandoffButton();
  }

  // Switch Active Destination — updates card classes, action text, ARIA, heading, and all showcases
  function updateActiveDestination() {
    const grid = document.querySelector("#dest-card-grid");
    if (grid) {
      grid.querySelectorAll(".dest-select-card").forEach(card => {
        const isActive = card.getAttribute("data-dest") === state.destination;
        card.classList.toggle("active", isActive);
        card.setAttribute("aria-checked", isActive ? "true" : "false");

        // Sync the action text so stale "Active Destination" never persists on old cards
        const actionEl = card.querySelector(".dest-card-action");
        if (actionEl) {
          actionEl.textContent = isActive ? "● Active Destination" : "Click to View →";
        }
      });
    }

    // Update the visible selected-destination heading in the experience section
    const destHeading = document.querySelector("#selected-destination-heading, .selected-dest-heading");
    if (destHeading) {
      const visualLib = window.WANDERINDIA_VISUAL_LIBRARY || window.WanderIndiaVisuals;
      const destName = visualLib
        ? (visualLib.DESTINATION_VISUALS[state.destination] || {}).name || state.destination
        : state.destination.charAt(0).toUpperCase() + state.destination.slice(1);
      destHeading.textContent = destName;
    }

    renderAllShowcases();
  }

  // Mobile Menu Toggle
  function bindMobileMenu() {
    const toggle = document.querySelector(".menu-toggle, #menu-toggle");
    const nav = document.querySelector("#primary-navigation");
    if (!toggle || !nav) return;

    const toggleMenu = () => {
      const isExpanded = toggle.getAttribute("aria-expanded") === "true";
      toggle.setAttribute("aria-expanded", String(!isExpanded));
      toggle.setAttribute(
        "aria-label",
        isExpanded ? "Open navigation menu" : "Close navigation menu"
      );
      nav.classList.toggle("is-open");
    };

    toggle.addEventListener("click", toggleMenu);

    document.addEventListener("click", (e) => {
      if (
        nav.classList.contains("is-open") &&
        !nav.contains(e.target) &&
        !toggle.contains(e.target)
      ) {
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-label", "Open navigation menu");
        nav.classList.remove("is-open");
      }
    });

    nav.querySelectorAll(".nav-link, .nav-cta").forEach(link => {
      link.addEventListener("click", () => {
        if (nav.classList.contains("is-open")) {
          toggle.setAttribute("aria-expanded", "false");
          toggle.setAttribute("aria-label", "Open navigation menu");
          nav.classList.remove("is-open");
        }
      });
    });
  }

  // Initialization
  document.addEventListener("DOMContentLoaded", () => {
    parseUrlParams();
    renderDestinationCards();
    updateMonthSelector();
    bindMonthSelector();
    updateGroupSelectorUI();
    bindGroupSelector();
    updateLookbookTabsForGroup(state.travelGroup);
    bindOutfitFilterTabs();
    bindPrintButton();
    bindMobileMenu();
    renderAllShowcases();
  });
})();
