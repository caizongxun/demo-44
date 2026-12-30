(function () {
  "use strict";

  var THEME_KEY = "rl_theme_v1";
  var BRIEF_KEY = "rl_brief_v1";
  var VALID_THEMES = ["sage-meadow", "terracotta-dry", "night-garden"];

  function applyTheme(theme) {
    var safe = VALID_THEMES.indexOf(theme) !== -1 ? theme : "sage-meadow";
    document.documentElement.setAttribute("data-theme", safe);
    try { localStorage.setItem(THEME_KEY, safe); } catch (e) {}
    document.querySelectorAll("[data-theme-pick]").forEach(function (btn) {
      btn.setAttribute("aria-pressed", btn.getAttribute("data-theme-pick") === safe ? "true" : "false");
    });
  }

  function initImages() {
    if (!window.RL_IMAGES) return;
    document.querySelectorAll("img[data-img]").forEach(function (img) {
      var k = img.getAttribute("data-img");
      if (window.RL_IMAGES[k]) img.src = window.RL_IMAGES[k];
    });
  }

  document.querySelectorAll("[data-theme-pick]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      applyTheme(btn.getAttribute("data-theme-pick"));
    });
  });

  var initialTheme = "sage-meadow";
  try { initialTheme = localStorage.getItem(THEME_KEY) || "sage-meadow"; } catch (e) {}
  applyTheme(initialTheme);
  initImages();

  /* Mobile Drawer */
  var menuBtn = document.getElementById("menuToggle");
  var drawer = document.getElementById("mobileDrawer");
  if (menuBtn && drawer) {
    menuBtn.addEventListener("click", function () {
      var open = drawer.classList.toggle("is-open");
      menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a, button.view-tab").forEach(function (el) {
      el.addEventListener("click", function () {
        drawer.classList.remove("is-open");
        menuBtn.setAttribute("aria-expanded", "false");
      });
    });
  }

  /* Standalone 3-View Switcher */
  var viewBtns = document.querySelectorAll("[data-view-target]");
  var views = document.querySelectorAll(".standalone-view");
  function switchView(target) {
    if (!views.length) return;
    views.forEach(function (v) {
      v.hidden = v.getAttribute("data-view") !== target;
    });
    viewBtns.forEach(function (b) {
      b.setAttribute("aria-pressed", b.getAttribute("data-view-target") === target ? "true" : "false");
    });
    if (target === "consultation") hydrateBrief();
    window.scrollTo(0, 0);
  }
  viewBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      switchView(btn.getAttribute("data-view-target"));
    });
  });

  /* Tool 1: Native Plant & Ecological Palette Finder */
  var PLANT_DB = {
    sun: {
      xeriscape: [
        { name: "Blue Oat Grass", latin: "Helictotrichon sempervirens", season: "Evergreen", height: "24 in" },
        { name: "Oregon Sunshine", latin: "Eriophyllum lanatum", season: "May–Aug", height: "18 in" },
        { name: "English Lavender", latin: "Lavandula angustifolia", season: "Jun–Aug", height: "24 in" },
        { name: "Broadleaf Stonecrop", latin: "Sedum spathulifolium", season: "Spring–Fall", height: "6 in" }
      ],
      moderate: [
        { name: "Red Flowering Currant", latin: "Ribes sanguineum", season: "Mar–May", height: "6 ft" },
        { name: "Douglas Aster", latin: "Symphyotrichum subspicatum", season: "Aug–Oct", height: "30 in" },
        { name: "Tufted Hairgrass", latin: "Deschampsia cespitosa", season: "Jun–Sep", height: "28 in" },
        { name: "Creeping Thyme", latin: "Thymus praecox", season: "May–Jul", height: "4 in" }
      ],
      raingarden: [
        { name: "Slough Sedge", latin: "Carex obnupta", season: "Evergreen", height: "32 in" },
        { name: "Pacific Ninebark", latin: "Physocarpus capitatus", season: "May–Jul", height: "7 ft" },
        { name: "Camas Lily", latin: "Camassia leichtlinii", season: "Apr–Jun", height: "26 in" },
        { name: "Red Osier Dogwood", latin: "Cornus sericea", season: "Winter Stems", height: "6 ft" }
      ]
    },
    part: {
      xeriscape: [
        { name: "Western Sword Fern", latin: "Polystichum munitum", season: "Evergreen", height: "30 in" },
        { name: "Evergreen Huckleberry", latin: "Vaccinium ovatum", season: "Year-Round", height: "4 ft" },
        { name: "Kinnikinnick", latin: "Arctostaphylos uva-ursi", season: "Evergreen", height: "8 in" },
        { name: "Woodland Strawberry", latin: "Fragaria vesca", season: "Apr–Aug", height: "8 in" }
      ],
      moderate: [
        { name: "Japanese Maple", latin: "Acer palmatum 'Viridis'", season: "Spring–Autumn", height: "9 ft" },
        { name: "Western Sword Fern", latin: "Polystichum munitum", season: "Evergreen", height: "30 in" },
        { name: "Pacific Bleeding Heart", latin: "Dicentra formosa", season: "Apr–Jul", height: "16 in" },
        { name: "Salal", latin: "Gaultheria shallon", season: "Evergreen", height: "36 in" }
      ],
      raingarden: [
        { name: "Dagger-Leaf Rush", latin: "Juncus ensifolius", season: "Jun–Sep", height: "20 in" },
        { name: "Lady Fern", latin: "Athyrium filix-femina", season: "Apr–Oct", height: "34 in" },
        { name: "Fringecup", latin: "Tellima grandiflora", season: "Apr–Jun", height: "22 in" },
        { name: "Twinberry Honeysuckle", latin: "Lonicera involucrata", season: "May–Jul", height: "5 ft" }
      ]
    },
    shade: {
      xeriscape: [
        { name: "Low Oregon Grape", latin: "Mahonia nervosa", season: "Evergreen", height: "24 in" },
        { name: "Western Sword Fern", latin: "Polystichum munitum", season: "Evergreen", height: "30 in" },
        { name: "Wild Ginger", latin: "Asarum caudatum", season: "Evergreen", height: "8 in" },
        { name: "Inside-Out Flower", latin: "Vancouveria hexandra", season: "May–Jun", height: "14 in" }
      ],
      moderate: [
        { name: "Vine Maple", latin: "Acer circinatum", season: "Autumn Gold", height: "12 ft" },
        { name: "Deer Fern", latin: "Struthiopteris spicant", season: "Evergreen", height: "20 in" },
        { name: "False Solomon's Seal", latin: "Maianthemum racemosum", season: "May–Jul", height: "28 in" },
        { name: "Redwood Sorrel", latin: "Oxalis oregana", season: "Apr–Sep", height: "6 in" }
      ],
      raingarden: [
        { name: "Skunk Cabbage Accent", latin: "Lysichiton americanus", season: "Mar–May", height: "30 in" },
        { name: "Small-Fruited Bulrush", latin: "Scirpus microcarpus", season: "May–Sep", height: "36 in" },
        { name: "Maidenhair Fern", latin: "Adiantum aleuticum", season: "Apr–Oct", height: "18 in" },
        { name: "Youth-on-Age", latin: "Tolmiea menziesii", season: "Evergreen", height: "14 in" }
      ]
    }
  };

  var plantState = { sun: "part", soil: "loam", water: "moderate" };
  var buildState = {
    area: 1400,
    grade: "level",
    features: { patio: true, pergola: false, raingarden: true, lighting: false, irrigation: true }
  };

  var AREAS = {
    600: { label: "600 sq ft Courtyard", base: 14000, weeks: 3 },
    1400: { label: "1,400 sq ft Backyard", base: 26000, weeks: 5 },
    2800: { label: "2,800 sq ft Full Lot", base: 44000, weeks: 8 },
    5000: { label: "5,000 sq ft Estate", base: 72000, weeks: 12 }
  };
  var GRADES = {
    level: { label: "Level Lot", mult: 1.0, addWeeks: 0 },
    slope: { label: "Gentle Slope", mult: 1.18, addWeeks: 1 },
    terraced: { label: "Terraced Retaining Walls", mult: 1.38, addWeeks: 3 }
  };
  var FEATURES = {
    patio: { label: "Basalt Paver Patio", cost: 11500, weeks: 2 },
    pergola: { label: "Western Red Cedar Pergola", cost: 14000, weeks: 2 },
    raingarden: { label: "Dry Creek Rain Bioswale", cost: 5200, weeks: 1 },
    lighting: { label: "Low-Voltage Brass Lighting", cost: 4800, weeks: 1 },
    irrigation: { label: "Smart Drip Irrigation Zones", cost: 3900, weeks: 1 }
  };

  function currentPlantSummary() {
    var list = PLANT_DB[plantState.sun][plantState.water];
    var names = list.map(function (p) { return p.name; }).join(", ");
    var sunLbl = plantState.sun === "sun" ? "Full Sun" : plantState.sun === "part" ? "Part Shade" : "Deep Shade";
    var waterLbl = plantState.water === "xeriscape" ? "Xeriscape Low-Water" : plantState.water === "moderate" ? "Moderate Native" : "Rain Garden";
    return sunLbl + " / " + waterLbl + " (" + names + ")";
  }

  function currentBuildSummary() {
    var ar = AREAS[buildState.area];
    var gr = GRADES[buildState.grade];
    var fCost = 0;
    var fWeeks = 0;
    var fList = [];
    Object.keys(buildState.features).forEach(function (k) {
      if (buildState.features[k]) {
        fCost += FEATURES[k].cost;
        fWeeks += FEATURES[k].weeks;
        fList.push(FEATURES[k].label);
      }
    });
    var low = Math.round(((ar.base + fCost) * gr.mult) / 500) * 500;
    var high = Math.round((low * 1.24) / 500) * 500;
    var totalWks = ar.weeks + gr.addWeeks + fWeeks;
    var waterSave = plantState.water === "xeriscape" ? 72 : plantState.water === "raingarden" ? 64 : 55;
    if (buildState.features.irrigation) waterSave = Math.min(82, waterSave + 8);
    return {
      low: low,
      high: high,
      range: "$" + low.toLocaleString("en-US") + " – $" + high.toLocaleString("en-US"),
      weeks: totalWks,
      waterSave: waterSave,
      summary: ar.label + " · " + gr.label + (fList.length ? " · " + fList.join(" + ") : "")
    };
  }

  function saveBrief() {
    var b = currentBuildSummary();
    var payload = {
      plants: currentPlantSummary(),
      scope: b.summary,
      range: b.range,
      weeks: b.weeks,
      waterSave: b.waterSave
    };
    try { localStorage.setItem(BRIEF_KEY, JSON.stringify(payload)); } catch (e) {}
  }

  function renderPlants() {
    var host = document.getElementById("plantList");
    if (!host) return;
    var list = PLANT_DB[plantState.sun][plantState.water];
    host.innerHTML = list.map(function (p) {
      return (
        '<div class="plant-row">' +
          '<div><span class="plant-name">' + p.name + '</span><span class="plant-latin">' + p.latin + '</span></div>' +
          '<div class="plant-meta mono">' + p.season + ' · ' + p.height + '</div>' +
        '</div>'
      );
    }).join("");
    var soilNote = document.getElementById("soilNote");
    if (soilNote) {
      soilNote.textContent =
        plantState.soil === "gravel"
          ? "Soil Prep: Amend top 6 in with screened compost and 3/8-in basalt grit for rapid winter percolation."
          : plantState.soil === "clay"
          ? "Soil Prep: Deep-fork clay subsoil, blend 30% aged bark fines, and contour crown mounding for root aeration."
          : "Soil Prep: Top-dress balanced loam with 2 in hemlock mulch to preserve moisture and mycorrhizal biology.";
    }
    var waterPct = document.getElementById("plantWaterSave");
    if (waterPct) {
      waterPct.textContent = (plantState.water === "xeriscape" ? "72%" : plantState.water === "raingarden" ? "64%" : "55%") + " Less Water";
    }
    renderBuild();
    saveBrief();
  }

  function renderBuild() {
    var rEl = document.getElementById("buildRange");
    if (!rEl) return;
    var b = currentBuildSummary();
    rEl.textContent = b.range;
    var subEl = document.getElementById("buildSub");
    if (subEl) subEl.textContent = b.summary;
    var wkEl = document.getElementById("buildWeeks");
    if (wkEl) wkEl.textContent = b.weeks + " Weeks";
    var wsEl = document.getElementById("buildWater");
    if (wsEl) wsEl.textContent = "-" + b.waterSave + "% Irrigation";
    saveBrief();
  }

  document.querySelectorAll("[data-sun]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      plantState.sun = btn.getAttribute("data-sun");
      document.querySelectorAll("[data-sun]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      renderPlants();
    });
  });
  document.querySelectorAll("[data-soil]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      plantState.soil = btn.getAttribute("data-soil");
      document.querySelectorAll("[data-soil]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      renderPlants();
    });
  });
  document.querySelectorAll("[data-water]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      plantState.water = btn.getAttribute("data-water");
      document.querySelectorAll("[data-water]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      renderPlants();
    });
  });
  document.querySelectorAll("[data-area]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      buildState.area = Number(btn.getAttribute("data-area"));
      document.querySelectorAll("[data-area]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      renderBuild();
    });
  });
  document.querySelectorAll("[data-grade]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      buildState.grade = btn.getAttribute("data-grade");
      document.querySelectorAll("[data-grade]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
      renderBuild();
    });
  });
  document.querySelectorAll("[data-feature]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var k = btn.getAttribute("data-feature");
      buildState.features[k] = !buildState.features[k];
      btn.setAttribute("aria-pressed", buildState.features[k] ? "true" : "false");
      renderBuild();
    });
  });

  var saveBriefLink = document.getElementById("bookWithPlanBtn");
  if (saveBriefLink) {
    saveBriefLink.addEventListener("click", function () {
      saveBrief();
    });
  }

  /* Page 3: Consultation Hydration & Form */
  function hydrateBrief() {
    var box = document.getElementById("carriedBriefBox");
    if (!box) return;
    var data = null;
    try { data = JSON.parse(localStorage.getItem(BRIEF_KEY) || "null"); } catch (e) {}
    if (data && data.range) {
      box.innerHTML =
        "<strong>Carried Garden Plan:</strong> " + data.scope + " (" + data.range + ", ~" + data.weeks + " weeks)" +
        "<br><strong>Native Planting Palette:</strong> " + data.plants;
    } else {
      box.innerHTML =
        "<strong>No custom planner brief attached yet.</strong> You can still book a site walk below, or configure a native palette in the Garden Planner first.";
    }
  }

  var selectedSlot = "Thu 9:30 AM";
  document.querySelectorAll("[data-slot]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      selectedSlot = btn.getAttribute("data-slot");
      document.querySelectorAll("[data-slot]").forEach(function (b) { b.setAttribute("aria-pressed", b === btn ? "true" : "false"); });
    });
  });

  var walkForm = document.getElementById("siteWalkForm");
  var errEl = document.getElementById("walkError");
  var okEl = document.getElementById("walkSuccess");
  if (walkForm) {
    walkForm.addEventListener("submit", function (ev) {
      ev.preventDefault();
      var name = document.getElementById("walkName").value.trim();
      var email = document.getElementById("walkEmail").value.trim();
      var hood = document.getElementById("walkNeighborhood").value.trim();
      if (errEl) errEl.hidden = true;
      if (okEl) okEl.hidden = true;

      if (!name || !email || email.indexOf("@") === -1 || !hood) {
        if (errEl) {
          errEl.textContent = "Please provide your name, valid email address, and neighborhood so our lead landscape architect can confirm your site walk.";
          errEl.hidden = false;
        }
        return;
      }
      var code = "RL-" + String(1000 + Math.floor(Math.random() * 8999));
      if (okEl) {
        okEl.innerHTML =
          "<strong>Site Walk Confirmed (" + code + ")</strong> — " + name.replace(/</g, "&lt;") +
          ", your " + selectedSlot + " architectural garden walk in " + hood.replace(/</g, "&lt;") +
          " has been logged with your attached planting and scope brief.";
        okEl.hidden = false;
      }
    });
  }

  renderPlants();
  hydrateBrief();
})();
