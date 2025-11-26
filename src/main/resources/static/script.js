// =======================
// Global state
// =======================

let map;
let currentUser = null;
let isGuestMode = false;

const API_BASE_URL = window.location.origin;

const markersById = {};
let allStories = [];

let currentSearchTerm = "";
let currentLocationFilter = "all";

// Location bounds (rough region boxes)
const LOCATION_BOUNDS = {
  all: null,
  india:    { minLat: 6,   maxLat: 36,  minLng: 68,   maxLng: 98 },
  asia:     { minLat: -10, maxLat: 80,  minLng: 25,   maxLng: 150 },
  europe:   { minLat: 35,  maxLat: 72,  minLng: -25,  maxLng: 45 },
  namerica: { minLat: 7,   maxLat: 83,  minLng: -170, maxLng: -50 },
  samerica: { minLat: -56, maxLat: 13,  minLng: -82,  maxLng: -35 },
  africa:   { minLat: -35, maxLat: 37,  minLng: -20,  maxLng: 55 },
  oceania:  { minLat: -50, maxLat: 0,   minLng: 110,  maxLng: 180 }
};

// =======================
// Utility helpers
// =======================

function truncate(text, maxLength) {
  if (!text) return "";
  return text.length > maxLength ? text.substring(0, maxLength) + "…" : text;
}

function showStoryPreview(story) {
  const preview = document.getElementById("storyPreview");
  if (!preview) return;

  const tags = story.tags || "none";
  const userLabel = story.userId ? `By user #${story.userId}` : "Featured story";

  preview.innerHTML = `
    <div class="story-preview-title">${story.title}</div>
    <div class="story-preview-body">
      ${truncate(story.content, 160)}
    </div>
    <div class="story-preview-tags">
      Tags: ${tags}
    </div>
    <div class="story-preview-meta">
      ${userLabel}
    </div>
  `;

  preview.classList.add("visible");
}

function hideStoryPreview() {
  const preview = document.getElementById("storyPreview");
  if (!preview) return;
  preview.classList.remove("visible");
}

function highlightStoryCard(storyId) {
  const cards = document.querySelectorAll(".story-card");
  cards.forEach(card => {
    if (card.dataset.id === String(storyId)) {
      card.classList.add("active");
      card.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } else {
      card.classList.remove("active");
    }
  });
}

// center + focus on a given story (used when clicking list card or marker)
function focusStory(story) {
  const marker = markersById[story.id];
  if (!marker) return;

  const targetLatLng = marker.getLatLng();
  const currentZoom = map.getZoom();
  const targetZoom = currentZoom < 6 ? 6 : currentZoom;

  // smooth camera movement to center the pin
  map.flyTo(targetLatLng, targetZoom, { duration: 0.8 });

  marker.openPopup();
  showStoryPreview(story);
  highlightStoryCard(story.id);
}

// =======================
// Map setup
// =======================

function initMap() {
  const bounds = [
    [-85, -180],
    [85, 180]
  ];

  map = L.map("map", {
    minZoom: 3,
    maxZoom: 18,
    worldCopyJump: false,
    maxBounds: bounds,
    maxBoundsViscosity: 1.0
  }).setView([20.5937, 78.9629], 4);

  L.tileLayer(
    "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png",
    {
      attribution: "&copy; OpenStreetMap contributors & CartoDB",
      noWrap: true,
      bounds: bounds
    }
  ).addTo(map);
}

function addStoryMarker(story) {
  if (story.latitude == null || story.longitude == null) return;

  const marker = L.marker([story.latitude, story.longitude]).addTo(map);

  const userInfo = story.userId
    ? `<br><small class="text-muted">By: User ${story.userId}</small>`
    : "";

  marker.bindPopup(`
    <div>
      <strong>${story.title}</strong><br/>
      ${story.content}<br/>
      <small class="text-muted">Tags: ${story.tags || "none"}</small>
      ${userInfo}
    </div>
  `);

  markersById[story.id] = marker;

  // Hover on pin: only preview + highlight card
  marker.on("mouseover", () => {
    showStoryPreview(story);
    highlightStoryCard(story.id);
  });

  marker.on("mouseout", () => {
    hideStoryPreview();
  });

  // Click on pin: center + popup
  marker.on("click", () => {
    focusStory(story);
  });
}

async function loadStories() {
  try {
    const res = await fetch(`${API_BASE_URL}/api/stories`);
    if (!res.ok) throw new Error(`HTTP error ${res.status}`);

    const data = await res.json();
    allStories = data || [];

    const storyCountEl = document.getElementById("storyCount");
    storyCountEl.textContent = `${allStories.length} stor${allStories.length === 1 ? "y" : "ies"}`;

    allStories.forEach(story => {
      addStoryMarker(story);
      addStoryToList(story);
    });

    applyFilters();
  } catch (err) {
    console.error("Failed to load stories:", err);
    showMessage("Failed to load stories", "warning");
  }
}

function setupMapClickHandler() {
  map.on("click", function (e) {
    const { lat, lng } = e.latlng;

    if (!currentUser) {
      showMessage("Please login to add stories", "warning");
      return;
    }

    document.getElementById("latitude").value = lat.toFixed(5);
    document.getElementById("longitude").value = lng.toFixed(5);

    const modal = new bootstrap.Modal(document.getElementById("addStoryModal"));
    modal.show();
  });
}

// =======================
// Story list panel
// =======================

function addStoryToList(story) {
  const list = document.getElementById("storyList");
  if (!list) return;

  const card = document.createElement("div");
  card.className = "story-card";
  card.dataset.id = story.id;

  const tags = story.tags || "none";
  const userLabel = story.userId ? `User #${story.userId}` : "Featured";

  card.innerHTML = `
    <div class="story-card-title">${story.title}</div>
    <div class="story-card-body">${truncate(story.content, 110)}</div>
    <div class="story-card-tags">Tags: ${tags}</div>
    <div class="story-card-meta">${userLabel}</div>
  `;

  // Hover on card: popup + preview (no map centering)
  card.addEventListener("mouseenter", () => {
    const marker = markersById[story.id];
    if (marker) {
      marker.openPopup();
    }
    showStoryPreview(story);
    highlightStoryCard(story.id);
  });

  card.addEventListener("mouseleave", () => {
    const marker = markersById[story.id];
    if (marker) marker.closePopup();
    hideStoryPreview();
  });

  // Click on card: center + popup
  card.addEventListener("click", () => {
    focusStory(story);
  });

  list.appendChild(card);
}

// ---------- Filtering (text + location) ----------

function matchesLocationFilter(story, filterKey) {
  if (!filterKey || filterKey === "all") return true;
  const bounds = LOCATION_BOUNDS[filterKey];
  if (!bounds) return true;

  const lat = parseFloat(story.latitude);
  const lng = parseFloat(story.longitude);
  if (isNaN(lat) || isNaN(lng)) return false;

  return (
    lat >= bounds.minLat &&
    lat <= bounds.maxLat &&
    lng >= bounds.minLng &&
    lng <= bounds.maxLng
  );
}

function applyFilters() {
  const term = currentSearchTerm.trim().toLowerCase();

  allStories.forEach(story => {
    const card = document.querySelector(`.story-card[data-id="${story.id}"]`);
    const marker = markersById[story.id];

    // text match
    const matchText = `${story.title || ""} ${story.content || ""} ${story.tags || ""}`.toLowerCase();
    const textMatch = !term || matchText.includes(term);

    // location match
    const locationMatch = matchesLocationFilter(story, currentLocationFilter);

    const visible = textMatch && locationMatch;

    // card visibility
    if (card) {
      card.style.display = visible ? "" : "none";
    }

    // marker visibility
    if (marker) {
      if (visible) {
        if (!map.hasLayer(marker)) {
          marker.addTo(map);
        }
      } else {
        if (map.hasLayer(marker)) {
          map.removeLayer(marker);
        }
      }
    }
  });
}

// =======================
// Auth
// =======================

document
  .getElementById("loginFormElement")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });

      const data = await res.json();

      if (data.success) {
        currentUser = {
          id: data.userId,
          email: data.email,
          fullName: data.fullName
        };

        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        showMessage(data.message, "success");

        bootstrap.Modal.getInstance(
          document.getElementById("authModal")
        ).hide();

        document.getElementById("loginFormElement").reset();
        updateUI();
      } else {
        showMessage(data.message, "error");
      }
    } catch (err) {
      console.error("Login error:", err);
      showMessage("Login failed", "error");
    }
  });

document
  .getElementById("registerFormElement")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    const fullName = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    try {
      const res = await fetch(`${API_BASE_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, password })
      });

      const data = await res.json();

      if (data.success) {
        currentUser = {
          id: data.userId,
          email: data.email,
          fullName: data.fullName
        };

        localStorage.setItem("currentUser", JSON.stringify(currentUser));

        showMessage(data.message, "success");

        bootstrap.Modal.getInstance(
          document.getElementById("authModal")
        ).hide();

        document.getElementById("registerFormElement").reset();
        updateUI();
      } else {
        showMessage(data.message, "error");
      }
    } catch (err) {
      console.error("Registration error:", err);
      showMessage("Registration failed", "error");
    }
  });

document.getElementById("logoutBtn").addEventListener("click", function () {
  currentUser = null;
  isGuestMode = false;
  localStorage.removeItem("currentUser");
  showMessage("Logged out successfully", "success");
  updateUI();
});

document.getElementById("guestModeBtn").addEventListener("click", function () {
  isGuestMode = true;
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateUI();
});

document.getElementById("guestViewBtn").addEventListener("click", function () {
  isGuestMode = true;
  currentUser = null;
  localStorage.removeItem("currentUser");
  updateUI();
});

// =======================
// Story form
// =======================

document
  .getElementById("storyForm")
  .addEventListener("submit", async function (e) {
    e.preventDefault();

    if (!currentUser) {
      showMessage("You must be logged in to post stories", "error");
      return;
    }

    const title = document.getElementById("title").value;
    const content = document.getElementById("story").value;
    const latitude = parseFloat(document.getElementById("latitude").value);
    const longitude = parseFloat(document.getElementById("longitude").value);
    const tags = document.getElementById("tags").value || "story";

    if (!title || !content || isNaN(latitude) || isNaN(longitude)) {
      showMessage("Please fill in all required fields", "error");
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/stories`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          content,
          latitude,
          longitude,
          tags,
          userId: currentUser.id
        })
      });

      if (res.ok) {
        const newStory = await res.json();

        allStories.push(newStory);

        addStoryMarker(newStory);
        addStoryToList(newStory);

        const storyCountEl = document.getElementById("storyCount");
        storyCountEl.textContent = `${allStories.length} stor${allStories.length === 1 ? "y" : "ies"}`;

        document.getElementById("storyForm").reset();
        bootstrap.Modal.getInstance(
          document.getElementById("addStoryModal")
        ).hide();

        showMessage("Story posted successfully!", "success");

        applyFilters();
      } else {
        const error = await res.json();
        showMessage(error.message || "Failed to post story", "error");
      }
    } catch (err) {
      console.error("Submission error:", err);
      showMessage("Failed to post story", "error");
    }
  });

// =======================
// UI + notifications
// =======================

function updateUI() {
  const loginBtn = document.getElementById("loginBtn");
  const logoutBtn = document.getElementById("logoutBtn");
  const addStoryBtn = document.getElementById("addStoryBtn");
  const guestViewBtn = document.getElementById("guestViewBtn");
  const userInfo = document.getElementById("userInfo");
  const userNameDisplay = document.getElementById("userNameDisplay");

  if (currentUser) {
    loginBtn.style.display = "none";
    logoutBtn.style.display = "block";
    addStoryBtn.style.display = "block";
    guestViewBtn.style.display = "none";
    userInfo.style.display = "flex";
    userNameDisplay.textContent = currentUser.fullName;
  } else {
    loginBtn.style.display = "block";
    logoutBtn.style.display = "none";
    addStoryBtn.style.display = "none";
    guestViewBtn.style.display = "block";
    userInfo.style.display = "none";
  }
}

function showMessage(message, type) {
  const existingAlert = document.querySelector(".alert");
  if (existingAlert) existingAlert.remove();

  const alertClass =
    type === "success"
      ? "alert-success"
      : type === "warning"
      ? "alert-warning"
      : "alert-danger";

  const alertHtml = `
    <div class="alert ${alertClass} alert-dismissible fade show position-fixed"
         style="top: 70px; right: 20px; z-index: 1050; min-width: 300px;">
      ${message}
      <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
    </div>
  `;

  document.body.insertAdjacentHTML("beforeend", alertHtml);

  setTimeout(() => {
    const alert = document.querySelector(".alert");
    if (alert) alert.remove();
  }, 5000);
}

// =======================
// Events for filters
// =======================

document.getElementById("searchInput").addEventListener("input", e => {
  currentSearchTerm = e.target.value || "";
  applyFilters();
});

document.getElementById("locationFilter").addEventListener("change", e => {
  currentLocationFilter = e.target.value || "all";
  applyFilters();
});

// =======================
// Init
// =======================

document.addEventListener("DOMContentLoaded", function () {
  const savedUser = localStorage.getItem("currentUser");
  if (savedUser) {
    currentUser = JSON.parse(savedUser);
  }

  initMap();
  setupMapClickHandler();
  loadStories();
  updateUI();
});
