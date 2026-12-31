(function () {
  "use strict";
  const _BUILD_REV = "wd-mbl-2026";
  document.documentElement.dataset.rev = _BUILD_REV;

  const CFG = window.SITE_CONFIG;
  const PAGES = window.SITE_PAGES;
  if (!CFG) return;

  const AUTH_SALT = "wdv_p4r7::";
  const AUTH_DIGEST = "981a573027bbc4a8f8b223ed1bcf039cc515c8757a49b8e9badb6967ebc182fb";
  const ADMIN_ROUTE = "#/_w9m4k2p7x3z";

  const state = {
    activeCategory: "all",
    searchQuery: "",
    adminUnlocked: false
  };

  function sha256Hex(ascii) {
    function rightRotate(value, amount) {
      return (value >>> amount) | (value << (32 - amount));
    }
    const maxWord = Math.pow(2, 32);
    let result = "";
    const words = [];
    const asciiBitLength = ascii.length * 8;

    let hash = (sha256Hex.h = sha256Hex.h || []);
    const k = (sha256Hex.k = sha256Hex.k || []);
    let primeCounter = k.length;
    const isComposite = {};
    for (let candidate = 2; primeCounter < 64; candidate++) {
      if (!isComposite[candidate]) {
        for (let i = 0; i < 313; i += candidate) isComposite[i] = candidate;
        hash[primeCounter] = (Math.pow(candidate, 0.5) * maxWord) | 0;
        k[primeCounter++] = (Math.pow(candidate, 1 / 3) * maxWord) | 0;
      }
    }

    ascii += "\x80";
    while ((ascii.length % 64) - 56) ascii += "\x00";
    for (let i = 0; i < ascii.length; i++) {
      const j = ascii.charCodeAt(i);
      words[i >> 2] |= j << (((3 - i) % 4) * 8);
    }
    words[words.length] = (asciiBitLength / maxWord) | 0;
    words[words.length] = asciiBitLength;

    const h = hash.slice(0, 8);
    for (let j = 0; j < words.length; ) {
      const w = words.slice(j, (j += 16));
      const oldHash = h.slice(0);
      for (let i = 0; i < 64; i++) {
        const w15 = w[i - 15], w2 = w[i - 2];
        const a = h[0], e = h[4];
        const temp1 =
          h[7] +
          (rightRotate(e, 6) ^ rightRotate(e, 11) ^ rightRotate(e, 25)) +
          ((e & h[5]) ^ (~e & h[6])) +
          k[i] +
          (w[i] =
            i < 16
              ? w[i]
              : (w[i - 16] +
                  (rightRotate(w15, 7) ^ rightRotate(w15, 18) ^ (w15 >>> 3)) +
                  w[i - 7] +
                  (rightRotate(w2, 17) ^ rightRotate(w2, 19) ^ (w2 >>> 10))) |
                0);
        const temp2 =
          (rightRotate(a, 2) ^ rightRotate(a, 13) ^ rightRotate(a, 22)) +
          ((a & h[1]) ^ (a & h[2]) ^ (h[1] & h[2]));
        h.unshift((temp1 + temp2) | 0);
        h[4] = (h[4] + temp1) | 0;
        h.pop();
      }
      for (let i = 0; i < 8; i++) h[i] = (h[i] + oldHash[i]) | 0;
    }

    for (let i = 0; i < 8; i++) {
      for (let j = 3; j + 1; j--) {
        const b = (h[i] >> (j * 8)) & 255;
        result += (b < 16 ? "0" : "") + b.toString(16);
      }
    }
    return result;
  }

  function isSecretKey(raw) {
    const val = String(raw || "").trim();
    if (!val) return false;
    return sha256Hex(AUTH_SALT + val) === AUTH_DIGEST;
  }

  function getHiddenPageIds() {
    try {
      const raw = localStorage.getItem("wdv_hidden_pages_v1");
      return new Set(raw ? JSON.parse(raw) : []);
    } catch (_) {
      return new Set();
    }
  }

  function togglePageVisibility(id) {
    const set = getHiddenPageIds();
    if (set.has(id)) set.delete(id);
    else set.add(id);
    try { localStorage.setItem("wdv_hidden_pages_v1", JSON.stringify([...set])); } catch (_) {}
    refreshPublicViews();
  }

  function resetPageVisibility() {
    try { localStorage.removeItem("wdv_hidden_pages_v1"); } catch (_) {}
    refreshPublicViews();
  }

  function getVisibleProjects() {
    const hidden = getHiddenPageIds();
    return CFG.projects.filter((p) => !hidden.has(p.id));
  }

  function getCountdownOverrides() {
    try {
      const raw = localStorage.getItem("wdv_countdown_v1");
      return raw ? JSON.parse(raw) : {};
    } catch (_) {
      return {};
    }
  }

  function getCountdownConfig(project) {
    if (!project) return { enabled: false, label: "", targetDate: "" };
    const overrides = getCountdownOverrides();
    if (overrides[project.id]) return overrides[project.id];
    return project.upcomingUpdate || { enabled: false, label: "", targetDate: "" };
  }

  function saveCountdownOverride(projectId, data) {
    const all = getCountdownOverrides();
    all[projectId] = data;
    try { localStorage.setItem("wdv_countdown_v1", JSON.stringify(all)); } catch (_) {}
    refreshPublicViews();
  }

  function resetCountdownOverrides() {
    try { localStorage.removeItem("wdv_countdown_v1"); } catch (_) {}
    refreshPublicViews();
  }

  const DRAFT_KEY = "wdv_projects_draft_v1";
  const BASE_PROJECTS = JSON.parse(JSON.stringify(CFG.projects));

  function applyProjectDrafts() {
    try {
      const raw = localStorage.getItem(DRAFT_KEY);
      if (raw) {
        const list = JSON.parse(raw);
        if (Array.isArray(list)) {
          CFG.projects = list;
        }
      }
    } catch (_) {}
  }

  function saveProjectList(newList) {
    CFG.projects = newList;
    try { localStorage.setItem(DRAFT_KEY, JSON.stringify(newList)); } catch (_) {}
    refreshPublicViews();
  }

  function resetAllDrafts() {
    CFG.projects = JSON.parse(JSON.stringify(BASE_PROJECTS));
    try {
      localStorage.removeItem(DRAFT_KEY);
      localStorage.removeItem("wdv_countdown_v1");
      localStorage.removeItem("wdv_hidden_pages_v1");
    } catch (_) {}
    refreshPublicViews();
  }

  function buildExportConfigJS() {
    const outCfg = JSON.parse(JSON.stringify(CFG));
    const cdOverrides = getCountdownOverrides();
    outCfg.projects = (outCfg.projects || []).map((p) => {
      if (cdOverrides[p.id]) p.upcomingUpdate = cdOverrides[p.id];
      return p;
    });
    return (
      "/**\n" +
      " * WITHEREDDEVS | PROJECTS — Exported from Admin Panel\n" +
      " * Upload/replace this file as mods-data.js on GitHub to publish changes!\n" +
      " */\n" +
      "window.SITE_CONFIG = " +
      JSON.stringify(outCfg, null, 2) +
      ";\n"
    );
  }

  applyProjectDrafts();

  function lockAdmin() {
    state.adminUnlocked = false;
  }

  const ICONS = {
    discord: `
      <svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="2" y="3" width="12" height="9" fill="#5865f2"/>
        <rect x="4" y="2" width="8" height="1" fill="#5865f2"/>
        <rect x="3" y="12" width="3" height="2" fill="#5865f2"/>
        <rect x="10" y="12" width="3" height="2" fill="#5865f2"/>
        <rect x="5" y="6" width="2" height="2" fill="#ffffff"/>
        <rect x="9" y="6" width="2" height="2" fill="#ffffff"/>
      </svg>`,
    youtube: `
      <svg class="px-icon" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="1" y="3" width="14" height="10" fill="#d93840"/>
        <rect x="6" y="5" width="2" height="6" fill="#ffffff"/>
        <rect x="8" y="6" width="2" height="4" fill="#ffffff"/>
        <rect x="10" y="7" width="1" height="2" fill="#ffffff"/>
      </svg>`,
    search: `
      <svg width="18" height="18" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="4" y="2" width="5" height="2" fill="currentColor"/>
        <rect x="2" y="4" width="2" height="5" fill="currentColor"/>
        <rect x="9" y="4" width="2" height="5" fill="currentColor"/>
        <rect x="4" y="9" width="5" height="2" fill="currentColor"/>
        <rect x="10" y="10" width="2" height="2" fill="currentColor"/>
        <rect x="12" y="12" width="2" height="2" fill="currentColor"/>
      </svg>`,
    ext: `
      <svg width="14" height="14" viewBox="0 0 16 16" shape-rendering="crispEdges" aria-hidden="true">
        <rect x="8" y="2" width="6" height="2" fill="currentColor"/>
        <rect x="12" y="4" width="2" height="4" fill="currentColor"/>
        <rect x="10" y="4" width="2" height="2" fill="currentColor"/>
        <rect x="8" y="6" width="2" height="2" fill="currentColor"/>
        <rect x="2" y="4" width="4" height="2" fill="currentColor"/>
        <rect x="2" y="6" width="2" height="8" fill="currentColor"/>
        <rect x="4" y="12" width="8" height="2" fill="currentColor"/>
        <rect x="10" y="10" width="2" height="2" fill="currentColor"/>
      </svg>`
  };

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getIcon(name, className = "px-icon") {
    const customIcons = CFG.site.icons || {};
    if (customIcons[name]) {
      return `<img class="${esc(className)}" src="${esc(customIcons[name])}" alt="" aria-hidden="true" />`;
    }
    return ICONS[name] || "";
  }

  function createPixelEdgeSVG(fillColor) {
    const heights = [
      10, 10, 16, 16, 12, 8, 8, 18, 22, 22, 14, 14, 10, 16, 20, 12,
      8, 8, 14, 18, 24, 18, 12, 10, 14, 14, 8, 12, 20, 20, 16, 10,
      8, 14, 18, 14, 10, 16, 22, 16, 12, 8, 10, 16, 20, 14, 10, 12
    ];
    const w = 480;
    const h = 32;
    const step = w / heights.length;
    const rects = heights
      .map((bh, i) => `<rect x="${i * step}" y="${h - bh}" width="${step + 0.5}" height="${bh + 2}" fill="${fillColor}"/>`)
      .join("");
    return `<svg viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" shape-rendering="crispEdges">${rects}</svg>`;
  }

  function renderCountdownBadge(project) {
    const upd = getCountdownConfig(project);
    if (!upd || !upd.enabled || !upd.targetDate) return "";
    return `
      <div class="countdown-badge" data-countdown-badge="${esc(project.id)}" data-target="${esc(upd.targetDate)}">
        ${getIcon("timer", "")}
        <div>
          <div style="font-size:.72rem;color:#ead3e5;letter-spacing:.03em;">${esc(upd.label || "Next Update")}</div>
          <span class="countdown-time-val" data-cd-inline>--d --h --m --s</span>
        </div>
      </div>`;
  }

  function getRemainingParts(targetIso) {
    const diff = new Date(targetIso).getTime() - Date.now();
    if (isNaN(diff) || diff <= 0) {
      return { done: true, d: "00", h: "00", m: "00", s: "00" };
    }
    const pad = (n) => String(n).padStart(2, "0");
    const totalSec = Math.floor(diff / 1000);
    return {
      done: false,
      d: pad(Math.floor(totalSec / 86400)),
      h: pad(Math.floor((totalSec % 86400) / 3600)),
      m: pad(Math.floor((totalSec % 3600) / 60)),
      s: pad(totalSec % 60)
    };
  }

  function tickCountdowns() {
    document.querySelectorAll("[data-countdown-badge]").forEach((el) => {
      const parts = getRemainingParts(el.getAttribute("data-target"));
      const out = el.querySelector("[data-cd-inline]");
      if (out) {
        out.textContent = parts.done ? "OUT NOW!" : `${parts.d}d ${parts.h}h ${parts.m}m ${parts.s}s`;
      }
    });
    document.querySelectorAll("[data-countdown-panel]").forEach((el) => {
      const parts = getRemainingParts(el.getAttribute("data-target"));
      const set = (sel, v) => {
        const node = el.querySelector(sel);
        if (node) node.textContent = v;
      };
      set("[data-cd-d]", parts.d);
      set("[data-cd-h]", parts.h);
      set("[data-cd-m]", parts.m);
      set("[data-cd-s]", parts.s);
    });
  }

  const helpers = {
    ICONS,
    ADMIN_ROUTE,
    getIcon,
    createPixelEdgeSVG,
    getVisibleProjects,
    getHiddenPageIds,
    togglePageVisibility,
    resetPageVisibility,
    getCountdownConfig,
    saveCountdownOverride,
    resetCountdownOverrides,
    saveProjectList,
    resetAllDrafts,
    buildExportConfigJS,
    lockAdmin,
    tickCountdowns
  };

  function renderStaticShell() {
    const { site, navLinks } = CFG;
    document.title = `${site.brandName} | Projects`;
    const logoHtml = `<img src="${esc(site.logo)}" alt="${esc(site.brandName)}" />`;
    document.getElementById("headerLogo").innerHTML = logoHtml;
    document.getElementById("footerLogo").innerHTML = logoHtml;
    document.getElementById("headerBrandName").textContent = site.brandName;
    document.getElementById("headerTagline").textContent = site.tagline;
    document.getElementById("footerBrandName").textContent = site.brandName;
    document.getElementById("searchBtn").innerHTML = ICONS.search;

    document.getElementById("mainNav").innerHTML = navLinks
      .map((l) => `<a class="nav-link" href="${esc(l.href)}">${getIcon(l.icon)}<span>${esc(l.label)}</span></a>`)
      .join("");
    document.getElementById("footerNav").innerHTML = navLinks
      .map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`)
      .join("");

    document.getElementById("heroScene").innerHTML = `<img src="${esc(site.heroBg)}" alt="" />`;
    document.getElementById("heroTitle").textContent = site.heroTitle;
    document.getElementById("heroSubtitle").textContent = site.heroSubtitle;

    const projectsIcon = document.getElementById("projectsHeadingIcon");
    if (projectsIcon) projectsIcon.innerHTML = getIcon("addons", "");
    const teamIcon = document.getElementById("teamHeadingIcon");
    if (teamIcon) teamIcon.innerHTML = getIcon("community", "");

    const pCta = document.getElementById("heroPrimaryCta");
    if (pCta) { pCta.textContent = "Browse Projects"; pCta.href = "#projects"; }
    const sCta = document.getElementById("heroSecondaryCta");
    if (sCta) {
      const discordSocial = (site.socials || []).find((s) => s.icon === "discord");
      if (discordSocial) {
        sCta.innerHTML = `${ICONS.discord}<span>Join Discord</span>`;
        sCta.href = discordSocial.url;
        sCta.target = "_blank";
        sCta.rel = "noopener noreferrer";
      }
    }

    const particlesEl = document.getElementById("heroParticles");
    const colors = ["#c084fc", "#a78bfa", "#e879f9", "#f472b6", "#fb7185", "#d8b4fe", "#f9a8d4"];
    let pHtml = "";
    for (let i = 0; i < 30; i++) {
      const left = (i * 3.35 + (i % 5) * 2.1) % 98;
      const top = 12 + ((i * 17) % 86);
      const sz = 4 + (i % 3) * 2;
      const dur = 6 + (i % 6) * 1.6;
      const del = -(i * 0.55);
      const drift = (i % 2 === 0 ? 1 : -1) * (14 + (i % 4) * 10);
      const clr = colors[Math.floor(Math.random() * colors.length)];
      pHtml += `<span class="particle" style="left:${left.toFixed(1)}%;top:${top}%;--sz:${sz}px;--dur:${dur}s;--del:${del}s;--drift:${drift}px;--clr:${clr};"></span>`;
    }
    particlesEl.innerHTML = pHtml;

    document.getElementById("footerSocials").innerHTML = site.socials
      .map((s) => `<a class="social-pill" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer">${ICONS[s.icon] || ""}<span>${esc(s.name)}</span></a>`)
      .join("");
    document.getElementById("footerCopyright").textContent = site.copyrightText;
  }

  function updateHeroStats() {
    const visible = getVisibleProjects();
    document.getElementById("statAddons").textContent = visible.filter((p) => p.category === "addon").length;
    document.getElementById("statCommunity").textContent = visible.filter((p) => p.category === "community").length;
    document.getElementById("statMaps").textContent = CFG.mapsPage.maps.length;
  }

  function renderShelf() {
    const grid = document.getElementById("shelfGrid");
    grid.innerHTML = CFG.featuredShelf
      .map(
        (item, idx) => `
      <article class="shelf-card reveal" style="--card-accent:${esc(item.accent)};transition-delay:${idx * 70}ms;" data-shelf-cat="${esc(item.filterCategory)}" data-shelf-href="${esc(item.href)}" tabindex="0" role="button">
        <div class="shelf-art-box">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy" />
        </div>
        <div class="shelf-meta">
          <div class="shelf-count">${esc(item.badge)}</div>
          <h3 class="shelf-title"><span>${esc(item.title)}</span><span class="shelf-arrow" aria-hidden="true">›</span></h3>
          <p class="shelf-sub">${esc(item.subtitle)}</p>
        </div>
      </article>`
      )
      .join("");

    grid.querySelectorAll(".shelf-card").forEach((card) => {
      const activate = () => {
        const cat = card.getAttribute("data-shelf-cat");
        const href = card.getAttribute("data-shelf-href") || "#projects";
        if (href.startsWith("#/")) {
          window.location.hash = href;
          return;
        }
        if (cat && href === "#projects") {
          state.activeCategory = cat;
          state.searchQuery = "";
          document.getElementById("searchInput").value = "";
          renderFilterTabs();
          renderProjectsGrid();
        }
        const target = document.querySelector(href);
        if (target) target.scrollIntoView({ behavior: "smooth" });
      };
      card.addEventListener("click", activate);
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
  }

  function renderAddonsShowcase() {
    const spot = document.getElementById("heroSpotlight");
    if (!spot) return;
    const featured = getVisibleProjects().find((p) => p.featured) || getVisibleProjects()[0];
    if (!featured) { spot.innerHTML = ""; return; }
    spot.innerHTML = `
      <a class="spotlight-card" href="${esc(featured.route)}" aria-label="Open ${esc(featured.title)}">
        <div class="spotlight-media">
          <img src="${esc(featured.image)}" alt="${esc(featured.title)}" />
          <span class="spotlight-tag">FEATURED • ${esc(featured.version)}</span>
          ${renderCountdownBadge(featured)}
        </div>
        <div class="spotlight-body">
          <h2>${esc(featured.title)}</h2>
          <p>${esc(featured.shortDesc)}</p>
          <div class="spotlight-foot">
            <span>${esc(featured.platform)}</span>
            <strong>${esc(featured.primaryLabel || "Open Page")} ›</strong>
          </div>
        </div>
      </a>`;
  }

  function renderFilterTabs() {
    const wrap = document.getElementById("filterTabs");
    wrap.innerHTML = CFG.categories
      .map((cat) => {
        const active = state.activeCategory === cat.id;
        return `<button type="button" class="filter-tab ${active ? "is-active" : ""}" role="tab" aria-selected="${active}" data-cat="${esc(cat.id)}">${getIcon(cat.icon)}<span>${esc(cat.label)}</span></button>`;
      })
      .join("");
    wrap.querySelectorAll(".filter-tab").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.activeCategory = btn.getAttribute("data-cat");
        renderFilterTabs();
        renderProjectsGrid();
      });
    });
  }

  function renderProjectsGrid() {
    const grid = document.getElementById("modsGrid");
    const badge = document.getElementById("modsCountBadge");
    const q = state.searchQuery.trim().toLowerCase();
    const list = getVisibleProjects().filter((m) => {
      if (state.activeCategory !== "all" && m.category !== state.activeCategory) return false;
      if (!q) return true;
      return [m.title, m.shortDesc, m.platform, m.status, ...(m.tags || [])].join(" ").toLowerCase().includes(q);
    });

    badge.textContent = `${list.length} ${list.length === 1 ? "Project" : "Projects"}`;

    if (!list.length) {
      grid.innerHTML = `
        <div class="empty-state">
          <h3>No matching projects found.</h3>
          <p>Try a different search term or reset filters.</p>
          <button type="button" class="px-btn px-btn--plum px-btn--sm" id="resetFiltersBtn">Reset Filters</button>
        </div>`;
      document.getElementById("resetFiltersBtn").addEventListener("click", () => {
        state.activeCategory = "all";
        state.searchQuery = "";
        document.getElementById("searchInput").value = "";
        renderFilterTabs();
        renderProjectsGrid();
      });
      return;
    }

    grid.innerHTML = list
      .map(
        (item, idx) => `
      <article class="mod-card ${idx === 0 && state.activeCategory === "all" && !q ? "is-wide" : ""}" style="--mod-accent:${esc(item.accent || "#c026d3")}">
        <a class="mod-cover" href="${esc(item.route)}" aria-label="Open ${esc(item.title)}">
          <img src="${esc(item.image)}" alt="${esc(item.title)}" loading="lazy" />
          <div class="mod-cover-badges">
            <span class="mod-status-badge">${esc(item.status)}</span>
            ${item.version && item.version !== item.status ? `<span class="mod-version-badge">${esc(item.version)}</span>` : ""}
          </div>
          ${renderCountdownBadge(item)}
        </a>
        <div class="mod-body">
          <div class="mod-meta-line">${esc(item.platform)}</div>
          <h3 class="mod-title"><a href="${esc(item.route)}">${esc(item.title)}</a></h3>
          <p class="mod-desc">${esc(item.shortDesc)}</p>
          <div class="mod-tags">${(item.tags || []).map((t) => `<span class="mod-tag">#${esc(t)}</span>`).join("")}</div>
          <div class="mod-footer">
            <a class="px-btn px-btn--green px-btn--sm" href="${esc(item.route)}"><span>${esc(item.primaryLabel || "Open")} ›</span></a>
          </div>
        </div>
      </article>`
      )
      .join("");

    tickCountdowns();
  }

  function renderTeam() {
    const fc = CFG.featuredCreator;
    const rodiarock = (CFG.team || []).find((m) => m.name.toLowerCase() === "rodiarock");
    const abdo = (CFG.team || []).find((m) => m.name.toLowerCase() === "abdo");
    const featuredWrap = document.getElementById("featuredCreatorsWrap");
    if (featuredWrap) {
      let cards = "";
      if (rodiarock) {
        cards += `
          <div class="featured-creator-card featured-creator-card--purple reveal">
            <div class="featured-creator-avatar">
              <img src="${esc(rodiarock.avatar)}" alt="${esc(rodiarock.name)}" />
            </div>
            <span class="featured-creator-badge">OWNER</span>
            <h3 class="featured-creator-name">${esc(rodiarock.name)}</h3>
            <p class="featured-creator-role">Owner of the team</p>
            <div class="featured-creator-actions">
              <a class="px-btn px-btn--youtube px-btn--sm" href="${esc(rodiarock.url)}" target="_blank" rel="noopener noreferrer">${ICONS.youtube}<span>Channel</span></a>
            </div>
          </div>`;
      }
      if (fc) {
        cards += `
          <div class="featured-creator-card featured-creator-card--teal reveal">
            <div class="featured-creator-avatar">
              <img src="${esc(fc.avatar)}" alt="${esc(fc.name)}" />
            </div>
            <span class="featured-creator-badge">WEBSITE CREATOR</span>
            <h3 class="featured-creator-name">${esc(fc.name)}</h3>
            <p class="featured-creator-role">${esc(fc.subtitle)}</p>
            <div class="featured-creator-actions">
              <a class="px-btn px-btn--cyan px-btn--sm" href="${esc(fc.route)}"><span>Special Page</span></a>
              <a class="px-btn px-btn--youtube px-btn--sm" href="${esc(fc.channelUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.youtube}<span>Channel</span></a>
              <a class="px-btn px-btn--discord px-btn--sm" href="${esc(fc.discordUrl)}" target="_blank" rel="noopener noreferrer">${ICONS.discord}<span>Discord</span></a>
            </div>
          </div>`;
      }
      if (abdo) {
        cards += `
          <div class="featured-creator-card reveal">
            <div class="featured-creator-avatar">
              <img src="${esc(abdo.avatar)}" alt="${esc(abdo.name)}" />
            </div>
            <span class="featured-creator-badge">CO-CREATOR</span>
            <h3 class="featured-creator-name">${esc(abdo.name)}</h3>
            <p class="featured-creator-role">WitheredDevs Team • Helped update the website &amp; add-ons</p>
            <div class="featured-creator-actions">
              <a class="px-btn px-btn--youtube px-btn--sm" href="${esc(abdo.url)}" target="_blank" rel="noopener noreferrer">${ICONS.youtube}<span>Channel</span></a>
            </div>
          </div>`;
      }
      featuredWrap.innerHTML = cards;
    }

    const smallTeam = (CFG.team || []).filter((m) => {
      const n = m.name.toLowerCase();
      return n !== "rodiarock" && n !== "abdo";
    });
    document.getElementById("teamGrid").innerHTML = smallTeam
      .map(
        (m) => `
      <div class="team-card reveal">
        <div class="team-avatar">
          ${m.avatar ? `<img src="${esc(m.avatar)}" alt="${esc(m.name)}" />` : esc(m.name.slice(0, 1).toUpperCase())}
        </div>
        <h3 class="team-name">${esc(m.name)}</h3>
        <a class="px-btn px-btn--youtube px-btn--sm" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">
          ${ICONS.youtube}<span>Channel</span>
        </a>
      </div>`
      )
      .join("");
  }

  function refreshPublicViews() {
    updateHeroStats();
    renderAddonsShowcase();
    renderProjectsGrid();
    tickCountdowns();
  }

  const homeView = document.getElementById("homeView");
  const pageView = document.getElementById("pageView");

  function handleRoute() {
    const hash = window.location.hash || "#/";
    if (hash.startsWith("#/") && hash.length > 2 && PAGES) {
      if (hash === ADMIN_ROUTE) {
        if (!state.adminUnlocked) {
          window.location.hash = "#/";
          return;
        }
        homeView.hidden = true;
        pageView.hidden = false;
        PAGES.renderAdminPage(pageView, CFG, helpers);
        document.title = `Admin Panel — ${CFG.site.brandName}`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      if (CFG.featuredCreator && hash === CFG.featuredCreator.route) {
        homeView.hidden = true;
        pageView.hidden = false;
        PAGES.renderMobelPage(pageView, CFG, helpers);
        document.title = `${CFG.featuredCreator.name} — Special Page`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      if (hash === "#/settings") {
        homeView.hidden = true;
        pageView.hidden = false;
        renderSettingsPage(pageView);
        document.title = `Settings — ${CFG.site.brandName}`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      if (hash === CFG.mapsPage.route) {
        homeView.hidden = true;
        pageView.hidden = false;
        PAGES.renderMapsPage(pageView, CFG, helpers);
        document.title = `Maps — ${CFG.site.brandName}`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      if (hash === CFG.rulesPage.route) {
        homeView.hidden = true;
        pageView.hidden = false;
        PAGES.renderRulesPage(pageView, CFG, helpers);
        document.title = `Rules — ${CFG.site.brandName}`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
      const project = CFG.projects.find((p) => p.route === hash);
      if (project && project.pageType === "addon") {
        homeView.hidden = true;
        pageView.hidden = false;
        PAGES.renderAddonPage(pageView, project, CFG, helpers);
        document.title = `${project.title} — ${CFG.site.brandName}`;
        window.scrollTo({ top: 0, behavior: "instant" });
        return;
      }
    }

    const wasHidden = homeView.hidden;
    homeView.hidden = false;
    pageView.hidden = true;
    pageView.innerHTML = "";
    document.title = `${CFG.site.brandName} | Projects`;
    if (hash === "#/" || hash === "#" || hash === "") {
      if (wasHidden) window.scrollTo({ top: 0, behavior: "instant" });
    } else if (/^#[a-z0-9_-]+$/i.test(hash)) {
      const target = document.querySelector(hash);
      if (target) setTimeout(() => target.scrollIntoView({ behavior: "smooth" }), wasHidden ? 30 : 0);
    }
  }

  function openAdminIfSecret(val, searchInput) {
    if (isSecretKey(val)) {
      state.adminUnlocked = true;
      state.searchQuery = "";
      searchInput.value = "";
      renderProjectsGrid();
      window.location.hash = ADMIN_ROUTE;
      return true;
    }
    return false;
  }

  function initInteractions() {
    const header = document.getElementById("siteHeader");
    window.addEventListener("scroll", () => header.classList.toggle("is-scrolled", window.scrollY > 14), { passive: true });

    const toggle = document.getElementById("mobileToggle");
    const nav = document.getElementById("mainNav");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "✕" : "☰";
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a") && nav.classList.contains("is-open")) {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
        toggle.textContent = "☰";
      }
    });

    const searchInput = document.getElementById("searchInput");
    const searchForm = document.getElementById("searchForm");
    searchInput.addEventListener("input", () => {
      if (openAdminIfSecret(searchInput.value, searchInput)) return;
      state.searchQuery = searchInput.value;
      renderProjectsGrid();
    });
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      if (openAdminIfSecret(searchInput.value, searchInput)) return;
      state.searchQuery = searchInput.value;
      renderProjectsGrid();
      if (homeView.hidden) window.location.hash = "#projects";
      else document.getElementById("projects").scrollIntoView({ behavior: "smooth" });
    });

    const heroSection = document.getElementById("heroSection");
    const heroScene = document.getElementById("heroScene");
    heroSection.addEventListener("mousemove", (e) => {
      const rect = heroSection.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      heroScene.style.transform = `translate3d(${(-nx * 16).toFixed(1)}px, ${(-ny * 10).toFixed(1)}px, 0)`;
    });
    heroSection.addEventListener("mouseleave", () => {
      heroScene.style.transform = "translate3d(0, 0, 0)";
    });

    if ("IntersectionObserver" in window) {
      const observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add("is-visible");
              observer.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      document.querySelectorAll(".reveal").forEach((el) => observer.observe(el));
    } else {
      document.querySelectorAll(".reveal").forEach((el) => el.classList.add("is-visible"));
    }

    window.addEventListener("hashchange", handleRoute);
    setInterval(tickCountdowns, 1000);
  }

  const PREFS_KEY = "wd_site_prefs_v1";
  const DEFAULT_PREFS = {
    sound: true,
    masterVol: 100,
    volClick: 35,
    volCmd: 50,
    volWithered: 50,
    volBurned: 50,
    particles: true,
    anim: true,
    glow: true,
    menuSide: true,
    sideClosed: false
  };
  let PREFS = Object.assign({}, DEFAULT_PREFS);
  try {
    const saved = JSON.parse(localStorage.getItem(PREFS_KEY) || "null");
    if (saved && typeof saved === "object") PREFS = Object.assign({}, DEFAULT_PREFS, saved);
  } catch (_) {}

  function savePrefs() {
    try {
      const payload = JSON.stringify(PREFS);
      localStorage.setItem(PREFS_KEY, payload);
      if (window.name && window.name.indexOf("WD_PREFS=") === 0) {
        window.name = "WD_PREFS=" + encodeURIComponent(payload);
      }
    } catch (_) {}
  }

  function syncSettingsUI(container) {
    const root = container || document;
    const map = { sound: PREFS.sound, particles: PREFS.particles, anim: PREFS.anim, glow: PREFS.glow };
    root.querySelectorAll("[data-menu]").forEach((b) => {
      b.setAttribute("aria-pressed", String((b.getAttribute("data-menu") === "side") === PREFS.menuSide));
    });
    Object.keys(map).forEach((key) => {
      const inp = root.querySelector(`input[data-set="${key}"]`);
      if (!inp) return;
      inp.checked = Boolean(map[key]);
      const st = inp.closest(".wd-switch") && inp.closest(".wd-switch").querySelector(".wd-switch-state");
      if (st) st.textContent = inp.checked ? "ON" : "OFF";
    });
    const sc = root.querySelector("#soundControls");
    if (sc) sc.classList.toggle("is-disabled", !PREFS.sound);

    const sliderMap = [
      ["masterVolumeSlider", "masterVolumeVal", PREFS.masterVol],
      ["volClickSlider", "volClickVal", PREFS.volClick],
      ["volCommandSlider", "volCommandVal", PREFS.volCmd],
      ["volWitheredSlider", "volWitheredVal", PREFS.volWithered],
      ["volBurnedSlider", "volBurnedVal", PREFS.volBurned]
    ];
    sliderMap.forEach(([sId, vId, val]) => {
      const s = root.querySelector("#" + sId);
      const v = root.querySelector("#" + vId);
      if (s) s.value = String(val);
      if (v) v.textContent = val + "%";
    });
  }

  function applyPrefs() {
    document.body.classList.toggle("pref-no-particles", !PREFS.particles);
    document.body.classList.toggle("pref-no-anim", !PREFS.anim);
    document.body.classList.toggle("pref-no-glow", !PREFS.glow);
    document.documentElement.classList.toggle("menu-side", PREFS.menuSide);
    document.documentElement.classList.toggle("side-closed", PREFS.sideClosed);
    let burger = document.getElementById("sideToggle");
    if (!burger) {
      burger = document.createElement("button");
      burger.type = "button";
      burger.id = "sideToggle";
      burger.innerHTML = "<span></span><span></span><span></span>";
      burger.addEventListener("click", () => {
        PREFS.sideClosed = !PREFS.sideClosed;
        savePrefs();
        applyPrefs();
      });
      document.body.appendChild(burger);
    }
    burger.setAttribute("aria-expanded", String(!PREFS.sideClosed));
    burger.setAttribute("aria-label", PREFS.sideClosed ? "Open sidebar" : "Close sidebar");
    if (typeof window.__updateAmbience === "function") window.__updateAmbience();
  }

  function renderSettingsPage(container) {
    container.innerHTML = `
      <section class="subpage-hero theme-purple">
        <div class="container">
          <div class="breadcrumb-bar">
            <a href="#/" class="breadcrumb-link">&larr; Back to Home</a>
            <span>/ Settings</span>
          </div>
          <div class="subpage-hero-grid subpage-hero-grid--single">
            <div>
              <h1 class="subpage-hero-title">Website Settings</h1>
              <p class="subpage-hero-desc">Customize sounds, particles, animations, and side glows. Your choices are saved automatically on this device.</p>
            </div>
          </div>
        </div>
      </section>
      <section class="subpage-body">
        <div class="container">
          <div class="panel-card settings-page-card" id="settingsPanel">
            <h2>Preferences</h2>
            <div class="settings-list">
              <div class="settings-group settings-group--sound">
                <label class="settings-row">
                  <span><strong>Sounds</strong><small>Click effects, command block sound, and page ambience loops</small></span>
                  <span class="wd-switch">
                    <input type="checkbox" data-set="sound" ${PREFS.sound ? "checked" : ""}>
                    <span class="wd-switch-track" aria-hidden="true"><span class="wd-switch-thumb"></span></span>
                    <span class="wd-switch-state" aria-hidden="true">${PREFS.sound ? "ON" : "OFF"}</span>
                  </span>
                </label>
                <div class="sound-controls ${PREFS.sound ? "" : "is-disabled"}" id="soundControls">
                  <div class="sound-slider-row">
                    <div class="sound-slider-head">
                      <label for="masterVolumeSlider"><strong>Master Sound Effects Volume</strong></label>
                      <span class="sound-val" id="masterVolumeVal">${PREFS.masterVol}%</span>
                    </div>
                    <input type="range" id="masterVolumeSlider" class="wd-slider" min="0" max="100" value="${PREFS.masterVol}" />
                  </div>
                  <button type="button" class="wd-btn wd-btn--ghost px-btn--sm sound-more-btn" id="toggleMoreSoundsBtn" aria-expanded="false" aria-controls="moreSoundOptions">Show more options</button>
                  <div class="sound-more-panel" id="moreSoundOptions" hidden>
                    <div class="sound-slider-row">
                      <div class="sound-slider-head"><label for="volClickSlider">UI Clicks</label><span class="sound-val" id="volClickVal">${PREFS.volClick}%</span></div>
                      <input type="range" id="volClickSlider" class="wd-slider" min="0" max="100" value="${PREFS.volClick}" />
                    </div>
                    <div class="sound-slider-row">
                      <div class="sound-slider-head"><label for="volCommandSlider">Command Block Activation</label><span class="sound-val" id="volCommandVal">${PREFS.volCmd}%</span></div>
                      <input type="range" id="volCommandSlider" class="wd-slider" min="0" max="100" value="${PREFS.volCmd}" />
                    </div>
                    <div class="sound-slider-row">
                      <div class="sound-slider-head"><label for="volWitheredSlider">Withered World Ambience</label><span class="sound-val" id="volWitheredVal">${PREFS.volWithered}%</span></div>
                      <input type="range" id="volWitheredSlider" class="wd-slider" min="0" max="100" value="${PREFS.volWithered}" />
                    </div>
                    <div class="sound-slider-row">
                      <div class="sound-slider-head"><label for="volBurnedSlider">Burned Space Ambience</label><span class="sound-val" id="volBurnedVal">${PREFS.volBurned}%</span></div>
                      <input type="range" id="volBurnedSlider" class="wd-slider" min="0" max="100" value="${PREFS.volBurned}" />
                    </div>
                  </div>
                </div>
              </div>

              <label class="settings-row">
                <span><strong>Particles</strong><small>Floating background particles and 5&times;5 pixel click rings</small></span>
                <span class="wd-switch">
                  <input type="checkbox" data-set="particles" ${PREFS.particles ? "checked" : ""}>
                  <span class="wd-switch-track" aria-hidden="true"><span class="wd-switch-thumb"></span></span>
                  <span class="wd-switch-state" aria-hidden="true">${PREFS.particles ? "ON" : "OFF"}</span>
                </span>
              </label>

              <label class="settings-row">
                <span><strong>Animations</strong><small>Smooth slide transitions, fades, and hover motion</small></span>
                <span class="wd-switch">
                  <input type="checkbox" data-set="anim" ${PREFS.anim ? "checked" : ""}>
                  <span class="wd-switch-track" aria-hidden="true"><span class="wd-switch-thumb"></span></span>
                  <span class="wd-switch-state" aria-hidden="true">${PREFS.anim ? "ON" : "OFF"}</span>
                </span>
              </label>

              <label class="settings-row">
                <span><strong>Side glows</strong><small>Color-shifting pulsing glows on the left and right edges</small></span>
                <span class="wd-switch">
                  <input type="checkbox" data-set="glow" ${PREFS.glow ? "checked" : ""}>
                  <span class="wd-switch-track" aria-hidden="true"><span class="wd-switch-thumb"></span></span>
                  <span class="wd-switch-state" aria-hidden="true">${PREFS.glow ? "ON" : "OFF"}</span>
                </span>
              </label>

              <div class="settings-row menu-choice">
                <span><strong>Menu position</strong><small>Where Home, Projects and the other tabs appear (wide screens)</small></span>
                <span class="menu-choice-buttons" role="group" aria-label="Menu position">
                  <button type="button" data-menu="top" aria-pressed="${!PREFS.menuSide}">Top</button>
                  <button type="button" data-menu="side" aria-pressed="${PREFS.menuSide}">Side</button>
                </span>
              </div>
            </div>
            <div class="settings-actions" style="display:flex;flex-wrap:wrap;align-items:center;gap:12px;margin-top:18px;">
              <button type="button" class="px-btn px-btn--green px-btn--sm" id="saveSettingsBtn"><span>Save Changes</span></button>
              <button type="button" class="wd-btn wd-btn--ghost px-btn--sm" id="resetSettingsBtn">Restore Defaults</button>
              <span class="settings-save-status" id="settingsSaveStatus" role="status" aria-live="polite" style="font-size:.85rem;color:#c084fc;"></span>
            </div>
          </div>
        </div>
      </section>
    `;

    container.querySelectorAll("input[data-set]").forEach((inp) => {
      inp.addEventListener("change", () => {
        const key = inp.getAttribute("data-set");
        PREFS[key] = inp.checked;
        const st = inp.closest(".wd-switch").querySelector(".wd-switch-state");
        if (st) st.textContent = inp.checked ? "ON" : "OFF";
        if (key === "sound") {
          const sc = document.getElementById("soundControls");
          if (sc) sc.classList.toggle("is-disabled", !inp.checked);
        }
        savePrefs();
        applyPrefs();
      });
    });

    container.querySelectorAll("[data-menu]").forEach((btn) => {
      btn.addEventListener("click", () => {
        PREFS.menuSide = btn.getAttribute("data-menu") === "side";
        savePrefs();
        syncSettingsUI(container);
        applyPrefs();
      });
    });

    const moreBtn = document.getElementById("toggleMoreSoundsBtn");
    const morePanel = document.getElementById("moreSoundOptions");
    if (moreBtn && morePanel) {
      moreBtn.addEventListener("click", () => {
        const open = morePanel.hidden;
        morePanel.hidden = !open;
        moreBtn.setAttribute("aria-expanded", String(open));
        moreBtn.textContent = open ? "Hide more options" : "Show more options";
      });
    }

    function wireSlider(sliderId, valId, prefKey) {
      const s = document.getElementById(sliderId);
      const v = document.getElementById(valId);
      if (!s) return;
      s.addEventListener("input", () => {
        const n = Math.max(0, Math.min(100, parseInt(s.value, 10) || 0));
        PREFS[prefKey] = n;
        if (v) v.textContent = n + "%";
        savePrefs();
        if (typeof window.__updateAmbience === "function") window.__updateAmbience();
      });
    }
    wireSlider("masterVolumeSlider", "masterVolumeVal", "masterVol");
    wireSlider("volClickSlider", "volClickVal", "volClick");
    wireSlider("volCommandSlider", "volCommandVal", "volCmd");
    wireSlider("volWitheredSlider", "volWitheredVal", "volWithered");
    wireSlider("volBurnedSlider", "volBurnedVal", "volBurned");

    const statusEl = document.getElementById("settingsSaveStatus");
    let statusTimer = null;
    function setStatus(msg) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      clearTimeout(statusTimer);
      statusTimer = setTimeout(() => { statusEl.textContent = ""; }, 2600);
    }

    const saveBtn = document.getElementById("saveSettingsBtn");
    if (saveBtn) {
      saveBtn.addEventListener("click", () => {
        savePrefs();
        applyPrefs();
        setStatus("Saved!");
      });
    }

    const resetBtn = document.getElementById("resetSettingsBtn");
    if (resetBtn) {
      resetBtn.addEventListener("click", () => {
        PREFS = Object.assign({}, DEFAULT_PREFS);
        savePrefs();
        syncSettingsUI(container);
        applyPrefs();
        setStatus("Defaults restored & saved.");
      });
    }
  }

  function initClickSound() {
    const sfxUrl = (CFG.site && CFG.site.clickSfx) || "assets/click.mp3";
    const cmdUrl = (CFG.site && CFG.site.commandBlockSfx) || "assets/sound/command_block_activates.ogg";
    const wsLoopUrl = (CFG.site && CFG.site.witheredLoopSfx) || "assets/sound/ws_loop.ogg";
    const burnLoopUrl = (CFG.site && CFG.site.burnedLoopSfx) || "assets/sound/burn_loop.ogg";
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    let ctx = null;
    const buffers = { click: null, cmd: null };
    const loading = { click: false, cmd: false };
    const fallbacks = { click: null, cmd: null };

    try { fallbacks.click = new Audio(sfxUrl); fallbacks.click.preload = "auto"; } catch (_) {}
    try { fallbacks.cmd = new Audio(cmdUrl); fallbacks.cmd.preload = "auto"; } catch (_) {}

    const loops = {};
    try {
      loops.withered = new Audio(wsLoopUrl);
      loops.withered.loop = true;
      loops.withered.preload = "auto";
      loops.withered.volume = 0;
    } catch (_) {}
    try {
      loops.burned = new Audio(burnLoopUrl);
      loops.burned.loop = true;
      loops.burned.preload = "auto";
      loops.burned.volume = 0;
    } catch (_) {}

    const fadeTimers = {};
    function fadeAudio(audio, targetVol, ms) {
      if (!audio) return;
      const key = audio === loops.withered ? "w" : "b";
      clearInterval(fadeTimers[key]);
      const startVol = audio.volume;
      const diff = targetVol - startVol;
      if (targetVol > 0 && audio.paused) {
        audio.play().catch(() => {});
      }
      if (Math.abs(diff) < 0.005) {
        audio.volume = targetVol;
        if (targetVol <= 0.001) { try { audio.pause(); } catch (_) {} }
        return;
      }
      const steps = 16;
      const stepMs = Math.max(16, Math.round((ms || 450) / steps));
      let n = 0;
      fadeTimers[key] = setInterval(() => {
        n++;
        const t = Math.min(1, n / steps);
        const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        audio.volume = Math.max(0, Math.min(1, startVol + diff * eased));
        if (n >= steps) {
          clearInterval(fadeTimers[key]);
          if (targetVol <= 0.001) { try { audio.pause(); } catch (_) {} }
        }
      }, stepMs);
    }

    function updateAmbience() {
      const hash = window.location.hash || "#/";
      const master = PREFS.sound ? (PREFS.masterVol / 100) : 0;
      const wsTarget = hash.includes("/addon/withered-world") ? master * (PREFS.volWithered / 100) : 0;
      const burnTarget = hash.includes("/addon/burned-space") ? master * (PREFS.volBurned / 100) : 0;
      fadeAudio(loops.withered, wsTarget, 500);
      fadeAudio(loops.burned, burnTarget, 500);
    }
    window.__updateAmbience = updateAmbience;
    window.addEventListener("hashchange", updateAmbience);

    function dataUriToArrayBuffer(uri) {
      const idx = uri.indexOf(",");
      if (idx < 0) return null;
      const b64 = uri.slice(idx + 1);
      const bin = atob(b64);
      const len = bin.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) bytes[i] = bin.charCodeAt(i);
      return bytes.buffer;
    }

    function ensureContext() {
      if (!AudioCtx) return null;
      if (!ctx) {
        try { ctx = new AudioCtx({ latencyHint: "interactive" }); }
        catch (_) { try { ctx = new AudioCtx(); } catch (__) { return null; } }
      }
      if (ctx.state === "suspended") ctx.resume().catch(() => {});
      return ctx;
    }

    function loadOne(key, url) {
      if (buffers[key] || loading[key] || !AudioCtx || !url) return;
      const ac = ensureContext();
      if (!ac) return;
      loading[key] = true;
      if (url.startsWith("data:")) {
        try {
          const ab = dataUriToArrayBuffer(url);
          if (ab) ac.decodeAudioData(ab, (decoded) => { buffers[key] = decoded; }, () => {});
        } catch (_) {}
      } else {
        fetch(url).then((r) => r.arrayBuffer()).then((ab) => ac.decodeAudioData(ab)).then((decoded) => { buffers[key] = decoded; }).catch(() => {});
      }
    }

    function loadBuffer() {
      loadOne("click", sfxUrl);
      loadOne("cmd", cmdUrl);
    }

    function getGain(key) {
      if (!PREFS.sound) return 0;
      const ch = key === "cmd" ? PREFS.volCmd : PREFS.volClick;
      return Math.max(0, Math.min(1, (PREFS.masterVol / 100) * (ch / 100)));
    }

    function playSound(key) {
      const vol = getGain(key);
      if (vol <= 0.001) return;
      const ac = ensureContext();
      if (ac && buffers[key]) {
        try {
          const src = ac.createBufferSource();
          const gain = ac.createGain();
          gain.gain.value = vol;
          src.buffer = buffers[key];
          src.connect(gain);
          gain.connect(ac.destination);
          src.start(0);
          return;
        } catch (_) {}
      }
      const fb = fallbacks[key];
      if (fb) {
        try {
          const clone = fb.cloneNode();
          clone.volume = vol;
          clone.play().catch(() => {});
        } catch (_) {}
      }
      if (!buffers[key]) loadBuffer();
    }

    function playClick() { playSound("click"); }

    if (AudioCtx) loadBuffer();

    const CLICK_SELECTOR = 'a, button, summary, [role="button"], .nav-link, .cat-card, .bento-card, .project-card, .mod-card, .btn, .tab-btn, .filter-btn, .category-card, .shelf-card, .team-card, .community-card, input[type="submit"], input[type="button"], input[type="checkbox"], input[type="radio"], select';
    const SPECIAL_SELECTOR = 'a[href="#/addon/burned-space"], a[href="#/addon/withered-world"], [data-cmd-sfx="true"]';

    function spawnClickRing(x, y) {
      if (!PREFS.particles || !PREFS.anim) return;
      const colors = ["#e879f9", "#c026d3", "#22d3ee", "#ffffff"];
      for (let i = 0; i < 10; i++) {
        const bit = document.createElement("span");
        bit.className = "click-bit";
        bit.style.cssText = "left:" + x + "px;top:" + y + "px;background:" + colors[i % 4];
        document.body.appendChild(bit);
        const angle = (i * Math.PI) / 5, far = 24 + Math.random() * 24;
        bit.animate(
          [{ transform: "translate(-50%,-50%)", opacity: 1 },
           { transform: "translate(" + Math.cos(angle) * far + "px," + Math.sin(angle) * far + "px) scale(0)", opacity: 0 }],
          { duration: 450, easing: "ease-out" }
        ).onfinish = () => bit.remove();
      }
    }

    let pendingActivation = null;

    function triggerActivationSound(el) {
      if (!el || el.disabled) return;
      if (!buffers.click || !buffers.cmd) loadBuffer();
      const isSpecial = Boolean(el.closest && el.closest(SPECIAL_SELECTOR));
      playSound(isSpecial ? "cmd" : "click");
      setTimeout(updateAmbience, 50);
    }

    document.addEventListener("pointerdown", (e) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      spawnClickRing(e.clientX, e.clientY);
      if (!buffers.click || !buffers.cmd) loadBuffer();
      const target = e.target && e.target.closest ? e.target.closest(CLICK_SELECTOR) : null;
      if (target && !target.disabled) {
        pendingActivation = { el: target, x: e.clientX, y: e.clientY, pointerType: e.pointerType };
      } else {
        pendingActivation = null;
      }
      setTimeout(updateAmbience, 50);
    }, true);

    document.addEventListener("pointermove", (e) => {
      if (!pendingActivation) return;
      if (Math.hypot(e.clientX - pendingActivation.x, e.clientY - pendingActivation.y) > 14) {
        pendingActivation = null;
      }
    }, true);

    document.addEventListener("pointercancel", () => {
      pendingActivation = null;
    }, true);

    document.addEventListener("click", (e) => {
      const target = e.target && e.target.closest ? e.target.closest(CLICK_SELECTOR) : null;
      if (!target || target.disabled) {
        pendingActivation = null;
        return;
      }
      if (e.detail === 0) {
        pendingActivation = null;
        triggerActivationSound(target);
        return;
      }
      if (pendingActivation && (target === pendingActivation.el || pendingActivation.el.contains(target) || target.contains(pendingActivation.el))) {
        pendingActivation = null;
        triggerActivationSound(target);
      }
    }, true);

    document.addEventListener("change", (e) => {
      const target = e.target && e.target.closest ? e.target.closest('input[type="checkbox"], input[type="radio"], select') : null;
      if (!target || target.disabled) return;
      pendingActivation = null;
      triggerActivationSound(target);
    }, true);

    window.__playUiClick = playClick;
    updateAmbience();
  }

  function initUiEnhancements() {
    const toTop = document.getElementById("toTop");
    const scrollBar = document.getElementById("scrollBar");
    function onScroll() {
      if (toTop) toTop.classList.toggle("show", window.scrollY > 500);
      if (scrollBar) {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollBar.style.transform = "scaleX(" + (max > 0 ? window.scrollY / max : 0) + ")";
      }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    if (toTop) {
      toTop.addEventListener("click", () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }

    window.addEventListener("keydown", (e) => {
      if (e.key !== "/" || e.ctrlKey || e.metaKey || e.altKey) return;
      const tag = document.activeElement ? document.activeElement.tagName : "";
      if (/INPUT|TEXTAREA|SELECT/.test(tag)) return;
      const input = document.getElementById("searchInput");
      if (input) {
        e.preventDefault();
        input.focus();
      }
    });

    document.addEventListener("click", (e) => {
      const a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null;
      if (!a || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const id = (a.getAttribute("href") || "").slice(1);
      if (!id || id.charAt(0) === "/") return;
      const section = document.getElementById(id);
      if (section && typeof section.animate === "function") {
        section.animate(
          [{ opacity: 0.25, transform: "translateX(42px)" }, { opacity: 1, transform: "none" }],
          { duration: 420, easing: "ease-out" }
        );
      }
    }, true);

    const bgPalette = ["#c084fc", "#a78bfa", "#e879f9", "#f472b6", "#fb7185", "#d8b4fe", "#f9a8d4"];
    const rootStyle = document.documentElement.style;
    setInterval(() => {
      const box = document.getElementById("heroParticles");
      if (box && PREFS.particles) {
        box.querySelectorAll("*").forEach((p) => {
          if (Math.random() < 0.45) {
            const c = bgPalette[Math.floor(Math.random() * bgPalette.length)];
            p.style.background = c;
            p.style.boxShadow = `0 0 8px ${c}`;
          }
        });
      }
      if (PREFS.glow) {
        rootStyle.setProperty("--glow-left", bgPalette[Math.floor(Math.random() * bgPalette.length)]);
        rootStyle.setProperty("--glow-right", bgPalette[Math.floor(Math.random() * bgPalette.length)]);
      }
    }, 3200);

    const navEl = document.getElementById("mainNav");
    const toggleBtn = document.getElementById("mobileToggle");
    function closeNav() {
      if (navEl && navEl.classList.contains("is-open")) {
        navEl.classList.remove("is-open");
        if (toggleBtn) toggleBtn.setAttribute("aria-expanded", "false");
      }
    }
    if (navEl) {
      navEl.addEventListener("click", (e) => {
        if (e.target && e.target.closest && e.target.closest("a")) closeNav();
      });
    }
    document.addEventListener("click", (e) => {
      if (!navEl || !navEl.classList.contains("is-open")) return;
      if (navEl.contains(e.target) || (toggleBtn && toggleBtn.contains(e.target))) return;
      closeNav();
    });
    window.addEventListener("keydown", (e) => {
      if (e.key === "Escape") closeNav();
    });

    applyPrefs();
  }

  renderStaticShell();
  updateHeroStats();
  renderShelf();
  renderAddonsShowcase();
  renderFilterTabs();
  renderProjectsGrid();
  renderTeam();
  initInteractions();
  initClickSound();
  initUiEnhancements();
  tickCountdowns();
  handleRoute();
})();