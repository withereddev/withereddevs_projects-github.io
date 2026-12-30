/**
 * ============================================================================
 *  WITHEREDDEVS | PROJECTS — SUBPAGES & ADMIN PANEL ENGINE (pages.js)
 * ============================================================================
 */
window.SITE_PAGES = (function () {
  "use strict";
  const _wdSig = [77, 111, 98, 101, 108].map((c) => String.fromCharCode(c)).join("");
  window.__wdSig = _wdSig;

  function esc(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderRelatedStrip(currentId, helpers) {
    const others = helpers.getVisibleProjects().filter((p) => p.id !== currentId);
    return `
      <div class="related-strip">
        <h3>More Pages</h3>
        <div class="related-links">
          ${others.map((p) => `<a class="related-chip" href="${esc(p.route)}">${esc(p.title)} ›</a>`).join("")}
          <a class="related-chip" href="#/rules">Rules &amp; Copyright ›</a>
        </div>
      </div>`;
  }

  function renderHero({ themeColor, heroBg, breadcrumbLabel, title, desc, badgesHtml, mediaHtml, backHref, backText, helpers }) {
    const hasMedia = Boolean(mediaHtml);
    const backIcon = helpers.getIcon("back", "back-icon-img");
    const bgLayer = heroBg
      ? `<div class="subpage-hero-bg" aria-hidden="true"><img src="${esc(heroBg)}" alt="" /></div>`
      : "";
    return `
      <section class="subpage-hero theme-${esc(themeColor || "purple")}">
        ${bgLayer}
        <div class="container">
          <nav class="breadcrumb-bar" aria-label="Breadcrumb">
            <a class="breadcrumb-link" href="${esc(backHref || "#/")}">${backIcon} <span>${esc(backText || "Home")}</span></a>
            <span>/</span>
            <span>${esc(breadcrumbLabel)}</span>
          </nav>

          <div class="subpage-hero-grid ${hasMedia ? "" : "subpage-hero-grid--single"}">
            <div>
              <div class="addon-meta-row">${badgesHtml || ""}</div>
              <h1 class="subpage-hero-title">${esc(title)}</h1>
              <p class="subpage-hero-desc">${esc(desc)}</p>
            </div>
            ${hasMedia ? `<div class="subpage-hero-media">${mediaHtml}</div>` : ""}
          </div>
        </div>
        <div class="pixel-edge pixel-edge--bottom" aria-hidden="true">
          ${helpers.createPixelEdgeSVG("#fffaf6")}
        </div>
      </section>`;
  }

  // 1. ADD-ON / COMMUNITY ADD-ON PAGE
  function renderAddonPage(root, project, CFG, helpers) {
    const badges = `
      <span class="addon-pill ${project.status === "In Development" ? "addon-pill--warn" : ""}">${esc(project.version)}</span>
      <span class="addon-platform">${esc(project.platform)}</span>
    `;
    const media = project.image ? `<img src="${esc(project.image)}" alt="${esc(project.title)}" />` : "";
    const upd = helpers.getCountdownConfig(project);
    const showCountdown = upd && upd.enabled && upd.targetDate;

    root.innerHTML = `
      ${renderHero({
        themeColor: project.themeColor,
        heroBg: project.heroBg || project.image,
        breadcrumbLabel: project.category === "community" ? "Community Add-Ons" : "Add-Ons",
        title: project.title,
        desc: project.fullDesc || project.shortDesc,
        badgesHtml: badges,
        mediaHtml: media,
        helpers
      })}
      <section class="subpage-body">
        <div class="container">
          ${
            showCountdown
              ? `<div class="countdown-panel" data-countdown-panel="${esc(project.id)}" data-target="${esc(upd.targetDate)}">
                  <div class="countdown-panel-left">
                    ${helpers.getIcon("timer", "countdown-panel-icon")}
                    <div>
                      <h2 class="countdown-panel-title">${esc(upd.label || "Next Update")} Coming Soon</h2>
                      <p class="countdown-panel-sub">Time remaining until release:</p>
                    </div>
                  </div>
                  <div class="countdown-boxes">
                    <div class="countdown-box"><strong data-cd-d>00</strong><span>Days</span></div>
                    <div class="countdown-box"><strong data-cd-h>00</strong><span>Hours</span></div>
                    <div class="countdown-box"><strong data-cd-m>00</strong><span>Mins</span></div>
                    <div class="countdown-box"><strong data-cd-s>00</strong><span>Secs</span></div>
                  </div>
                </div>`
              : ""
          }

          ${project.notice ? `<div class="notice-banner">${esc(project.notice)}</div>` : ""}

          <div class="subpage-two-col">
            <div>
              ${(project.youtubeEmbeds || [])
                .map(
                  (url, i) => `
                <div class="panel-card">
                  <h2>${project.id === "withered-world" ? (i === 0 ? "Release Video" : `Release Video ${i + 1}`) : `Showcase Video ${(project.youtubeEmbeds || []).length > 1 ? i + 1 : ""}`}</h2>
                  <div class="video-embed-box">
                    <iframe
                      src="${esc(url)}"
                      title="${esc(project.title)} video ${i + 1}"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowfullscreen
                    ></iframe>
                  </div>
                </div>`
                )
                .join("")}

              ${
                (project.gallery || []).length
                  ? `<div class="panel-card">
                      <h2>Screenshots</h2>
                      <div class="screenshots-grid">
                        ${project.gallery
                          .map(
                            (g, idx) => `<a class="shot-card" href="${esc(g)}" target="_blank" rel="noopener noreferrer"><img src="${esc(g)}" alt="${esc(project.title)} screenshot ${idx + 1}" loading="lazy" /></a>`
                          )
                          .join("")}
                      </div>
                    </div>`
                  : ""
              }

              ${
                (project.sneakPeeks || []).length
                  ? `<div class="panel-card">
                      <h2>V2 Sneak Peeks</h2>
                      <div class="screenshots-grid">
                        ${project.sneakPeeks
                          .map(
                            (g, idx) => `<a class="shot-card" href="${esc(g)}" target="_blank" rel="noopener noreferrer"><img src="${esc(g)}" alt="${esc(project.title)} V2 sneak peek ${idx + 1}" loading="lazy" /></a>`
                          )
                          .join("")}
                      </div>
                    </div>`
                  : ""
              }

              <div class="panel-card">
                <h2>Credits</h2>
                <ul class="panel-list">
                  ${(project.credits || []).map((c) => `<li>${esc(c)}</li>`).join("")}
                </ul>
                ${
                  (project.creditLinks || []).length
                    ? `<div class="addon-actions" style="margin-top:16px;">
                        ${project.creditLinks
                          .map(
                            (l) => `<a class="px-btn px-btn--plum px-btn--sm" href="${esc(l.url)}" target="_blank" rel="noopener noreferrer">${esc(l.label)} ${helpers.ICONS.ext}</a>`
                          )
                          .join("")}
                      </div>`
                    : ""
                }
              </div>
            </div>

            <aside>
              <div class="download-box">
                <h3>Download</h3>
                <p>${esc(project.platform)} • ${esc(project.version)}</p>
                <div class="download-stack">
                  ${
                    (project.downloads || []).length
                      ? project.downloads
                          .map(
                            (d) => `<a class="px-btn ${esc(d.style || "px-btn--cyan")}" href="${esc(d.url)}" target="_blank" rel="noopener noreferrer">${esc(d.label)} ${helpers.ICONS.ext}</a>`
                          )
                          .join("")
                      : `<span class="px-btn px-btn--ghost" style="cursor:default;opacity:.88;">Coming soon..</span>`
                  }
                  <a class="px-btn px-btn--plum" href="#/rules">Rules &amp; Copyright ›</a>
                </div>
              </div>

              <div class="panel-card">
                <h3>Tags</h3>
                <div class="mod-tags">
                  ${(project.tags || []).map((t) => `<span class="mod-tag">#${esc(t)}</span>`).join("")}
                </div>
              </div>
            </aside>
          </div>

          ${renderRelatedStrip(project.id, helpers)}
        </div>
      </section>
    `;

    helpers.tickCountdowns();
  }

  // 2. MAPS PAGE
  function renderMapsPage(root, CFG, helpers) {
    const mp = CFG.mapsPage;
    root.innerHTML = `
      ${renderHero({
        themeColor: "green",
        heroBg: mp.heroBg,
        breadcrumbLabel: "Maps",
        title: mp.title,
        desc: mp.subtitle,
        badgesHtml: `<span class="addon-pill">MCWORLD</span><span class="addon-platform">Minecraft Bedrock</span>`,
        mediaHtml: "",
        helpers
      })}
      <section class="subpage-body">
        <div class="container">
          <div class="version-list">
            ${mp.maps
              .map(
                (m) => `
              <div class="version-row">
                <div>
                  <h3>${esc(m.title)} <span class="mod-tag">${esc(m.badge)}</span></h3>
                  <p>${esc(m.note)}</p>
                </div>
                <a class="px-btn px-btn--green px-btn--sm" href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">Download ${helpers.ICONS.ext}</a>
              </div>`
              )
              .join("")}
          </div>

          ${renderRelatedStrip("mcsm-map-modify", helpers)}
        </div>
      </section>
    `;
  }

  // 3. RULES & COPYRIGHT PAGE
  function renderRulesPage(root, CFG, helpers) {
    const rp = CFG.rulesPage;
    root.innerHTML = `
      ${renderHero({
        themeColor: "red",
        heroBg: rp.heroBg,
        breadcrumbLabel: "Rules",
        title: rp.title,
        desc: rp.subtitle,
        badgesHtml: `<span class="addon-pill addon-pill--warn">IMPORTANT</span>`,
        mediaHtml: "",
        helpers
      })}
      <section class="subpage-body">
        <div class="container">
          <div class="version-list">
            ${rp.rules
              .map(
                (r) => `
              <div class="version-row">
                <div>
                  <h3>${esc(r.num)}. ${esc(r.title)}</h3>
                  <p>${esc(r.text)}</p>
                </div>
              </div>`
              )
              .join("")}
          </div>

          ${renderRelatedStrip("", helpers)}
        </div>
      </section>
    `;
  }

  // 4. ADMIN PANEL
  function renderAdminPage(root, CFG, helpers) {
    const hiddenPageSet = helpers.getHiddenPageIds();
    const addons = CFG.projects.filter((p) => p.category === "addon" || p.category === "community");

    root.innerHTML = `
      ${renderHero({
        themeColor: "purple",
        breadcrumbLabel: "Admin",
        title: "Admin Panel",
        desc: "Control page visibility and manage add-on update countdown timers.",
        badgesHtml: `<span class="addon-pill">AUTHORIZED SESSION</span>`,
        mediaHtml: "",
        helpers
      })}
      <section class="subpage-body">
        <div class="container">
          <div style="display:flex;flex-wrap:wrap;gap:10px;margin-bottom:24px;">
            <a class="px-btn px-btn--plum px-btn--sm" href="#/">${helpers.getIcon("back", "back-icon-img")} Back to Site</a>
            <button type="button" class="px-btn px-btn--green px-btn--sm" id="admExportDlBtn">Download mods-data.js</button>
            <button type="button" class="px-btn px-btn--cyan px-btn--sm" id="admExportCopyBtn">Copy mods-data.js</button>
            <button type="button" class="px-btn px-btn--gold px-btn--sm" id="admResetAllBtn">Reset Drafts</button>
            <button type="button" class="px-btn px-btn--youtube px-btn--sm" id="adminLockBtn">Lock Session</button>
          </div>
          <div id="admExportMsg" style="margin:-14px 0 18px;font-size:.88rem;color:#86efac;"></div>

          <!-- EASY ADD / EDIT PROJECT BUILDER -->
          <div class="panel-card" style="margin-bottom:24px;">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;align-items:center;gap:10px;margin-bottom:14px;">
              <h2 style="margin:0;">Easy Add / Edit Add-On or Project</h2>
              <button type="button" class="px-btn px-btn--cyan px-btn--sm" id="admNewProjBtn">+ New Project</button>
            </div>
            <div class="tool-form">
              <div class="tool-field">
                <label for="admEditSelect">Select Existing Project to Edit (or click + New Project)</label>
                <select id="admEditSelect">
                  <option value="__new__">+ New Project</option>
                  ${CFG.projects.map((p) => `<option value="${esc(p.id)}">${esc(p.title)}</option>`).join("")}
                </select>
              </div>
              <div class="tool-row">
                <div class="tool-field">
                  <label for="admPTitle">Title</label>
                  <input type="text" id="admPTitle" placeholder="e.g. Withered World V2" />
                </div>
                <div class="tool-field">
                  <label for="admPVersion">Version</label>
                  <input type="text" id="admPVersion" placeholder="e.g. V2.0" />
                </div>
              </div>
              <div class="tool-row">
                <div class="tool-field">
                  <label for="admPCat">Category</label>
                  <select id="admPCat">
                    <option value="addon">Add-On</option>
                    <option value="community">Community Add-On</option>
                  </select>
                </div>
                <div class="tool-field">
                  <label for="admPStatus">Status Badge</label>
                  <input type="text" id="admPStatus" placeholder="e.g. Latest / Beta / In Development" />
                </div>
              </div>
              <div class="tool-row">
                <div class="tool-field">
                  <label for="admPPlatform">Platform</label>
                  <input type="text" id="admPPlatform" placeholder="Minecraft Bedrock" />
                </div>
                <div class="tool-field">
                  <label for="admPImage">Image Path or URL</label>
                  <input type="text" id="admPImage" placeholder="assets/orig/my-addon.png or https://..." />
                </div>
              </div>
              <div class="tool-field">
                <label for="admPShort">Short Description</label>
                <input type="text" id="admPShort" placeholder="Short card description..." />
              </div>
              <div class="tool-field">
                <label for="admPFull">Full Description (Subpage)</label>
                <textarea id="admPFull" style="min-height:90px;" placeholder="Detailed description shown on the add-on page..."></textarea>
              </div>
              <div class="tool-row">
                <div class="tool-field">
                  <label for="admPDlUrl">Download URL (CurseForge / MCPEDL / MediaFire)</label>
                  <input type="url" id="admPDlUrl" placeholder="https://..." />
                </div>
                <div class="tool-field">
                  <label for="admPDlLabel">Download Button Label</label>
                  <input type="text" id="admPDlLabel" placeholder="Download (.mcaddon)" />
                </div>
              </div>
              <div class="tool-row">
                <div class="tool-field">
                  <label for="admPYt">YouTube Video URL (optional)</label>
                  <input type="url" id="admPYt" placeholder="https://youtu.be/... or https://www.youtube.com/watch?v=..." />
                </div>
                <div class="tool-field">
                  <label for="admPTags">Tags (comma separated)</label>
                  <input type="text" id="admPTags" placeholder="Bedrock, MCSM, Wither Storm" />
                </div>
              </div>
              <div class="addon-actions">
                <button type="button" class="px-btn px-btn--green px-btn--sm" id="admPSaveBtn">Save Project</button>
                <button type="button" class="px-btn px-btn--youtube px-btn--sm" id="admPDeleteBtn">Delete Selected</button>
              </div>
              <div id="admPMsg" style="font-size:.86rem;color:#86efac;"></div>
            </div>
          </div>

          <div class="admin-grid">
            <div class="panel-card">
              <h2>Update Countdown Control</h2>
              <div class="tool-form">
                <div class="tool-field">
                  <label for="admCdAddon">Select Project</label>
                  <select id="admCdAddon">
                    ${addons.map((a) => `<option value="${esc(a.id)}">${esc(a.title)}</option>`).join("")}
                  </select>
                </div>
                <div class="tool-field">
                  <label for="admCdLabel">Update Label</label>
                  <input type="text" id="admCdLabel" placeholder="e.g. V2 Update" />
                </div>
                <div class="tool-field">
                  <label for="admCdDate">Target Date &amp; Time</label>
                  <input type="datetime-local" id="admCdDate" />
                </div>
                <label class="tool-check">
                  <input type="checkbox" id="admCdEnabled" />
                  <span>Show Countdown Icon &amp; Timer</span>
                </label>
                <div class="addon-actions">
                  <button type="button" class="px-btn px-btn--green px-btn--sm" id="admCdSave">Save</button>
                  <button type="button" class="px-btn px-btn--plum px-btn--sm" id="admCdReset">Reset Defaults</button>
                </div>
                <div id="admCdMsg" style="font-size:.86rem;color:#86efac;"></div>
              </div>
            </div>

            <div class="panel-card">
              <h2>Page Visibility Control</h2>
              <div style="margin-bottom:12px;">
                <button type="button" class="px-btn px-btn--plum px-btn--sm" id="admResetPagesBtn">Show All Pages</button>
              </div>
              ${CFG.projects
                .map((p) => {
                  const isHidden = hiddenPageSet.has(p.id);
                  return `
                  <div class="admin-row">
                    <div>
                      <strong>${esc(p.title)}</strong>
                      <span class="admin-status-pill ${isHidden ? "is-hidden" : ""}" style="margin-left:8px;">
                        ${isHidden ? "HIDDEN" : "PUBLIC"}
                      </span>
                    </div>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;">
                      <a class="px-btn px-btn--cyan px-btn--sm" href="${esc(p.route)}">Open</a>
                      <button type="button" class="px-btn ${isHidden ? "px-btn--green" : "px-btn--gold"} px-btn--sm" data-toggle-page="${esc(p.id)}">
                        ${isHidden ? "Show" : "Hide"}
                      </button>
                    </div>
                  </div>`;
                })
                .join("")}
            </div>
          </div>
        </div>
      </section>
    `;

    root.querySelector("#adminLockBtn").addEventListener("click", () => {
      helpers.lockAdmin();
      window.location.hash = "#/";
    });

    root.querySelectorAll("[data-toggle-page]").forEach((btn) => {
      btn.addEventListener("click", () => {
        helpers.togglePageVisibility(btn.getAttribute("data-toggle-page"));
        renderAdminPage(root, CFG, helpers);
      });
    });

    root.querySelector("#admResetPagesBtn").addEventListener("click", () => {
      helpers.resetPageVisibility();
      renderAdminPage(root, CFG, helpers);
    });

    const selAddon = root.querySelector("#admCdAddon");
    const inpLabel = root.querySelector("#admCdLabel");
    const inpDate = root.querySelector("#admCdDate");
    const chkEn = root.querySelector("#admCdEnabled");
    const msgEl = root.querySelector("#admCdMsg");

    function toLocalInputVal(iso) {
      if (!iso) return "";
      const d = new Date(iso);
      if (isNaN(d.getTime())) return "";
      const pad = (n) => String(n).padStart(2, "0");
      return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    function loadCdForm() {
      const p = CFG.projects.find((x) => x.id === selAddon.value);
      const cfg = helpers.getCountdownConfig(p);
      inpLabel.value = cfg.label || "Next Update";
      inpDate.value = toLocalInputVal(cfg.targetDate);
      chkEn.checked = Boolean(cfg.enabled);
      msgEl.textContent = "";
    }

    selAddon.addEventListener("change", loadCdForm);
    root.querySelector("#admCdSave").addEventListener("click", () => {
      const iso = inpDate.value ? new Date(inpDate.value).toISOString() : "";
      helpers.saveCountdownOverride(selAddon.value, {
        enabled: chkEn.checked,
        label: inpLabel.value.trim() || "Next Update",
        targetDate: iso
      });
      msgEl.textContent = "Countdown saved and updated live!";
    });
    root.querySelector("#admCdReset").addEventListener("click", () => {
      helpers.resetCountdownOverrides();
      loadCdForm();
      msgEl.textContent = "Default dates restored.";
    });

    loadCdForm();

    // --- Easy Add / Edit Project & Config Export Handlers ---
    const exportMsg = root.querySelector("#admExportMsg");
    const editSel = root.querySelector("#admEditSelect");
    const pTitle = root.querySelector("#admPTitle");
    const pVersion = root.querySelector("#admPVersion");
    const pCat = root.querySelector("#admPCat");
    const pStatus = root.querySelector("#admPStatus");
    const pPlatform = root.querySelector("#admPPlatform");
    const pImage = root.querySelector("#admPImage");
    const pShort = root.querySelector("#admPShort");
    const pFull = root.querySelector("#admPFull");
    const pDlUrl = root.querySelector("#admPDlUrl");
    const pDlLabel = root.querySelector("#admPDlLabel");
    const pYt = root.querySelector("#admPYt");
    const pTags = root.querySelector("#admPTags");
    const pMsg = root.querySelector("#admPMsg");
    const pDelBtn = root.querySelector("#admPDeleteBtn");

    function slugify(str) {
      return String(str || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "") || "project-" + Date.now();
    }

    function toYtEmbed(url) {
      const s = String(url || "").trim();
      if (!s) return "";
      const m = s.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([a-zA-Z0-9_-]{6,})/);
      return m ? `https://www.youtube.com/embed/${m[1]}` : s;
    }

    function setMsg(el, text, isErr) {
      if (!el) return;
      el.style.color = isErr ? "#fca5a5" : "#86efac";
      el.textContent = text;
    }

    function clearProjForm() {
      pTitle.value = "";
      pVersion.value = "";
      pCat.value = "addon";
      pStatus.value = "Latest";
      pPlatform.value = "Minecraft Bedrock";
      pImage.value = "";
      pShort.value = "";
      pFull.value = "";
      pDlUrl.value = "";
      pDlLabel.value = "Download (.mcaddon)";
      pYt.value = "";
      pTags.value = "";
      pDelBtn.disabled = true;
      pMsg.textContent = "";
    }

    function loadProjForm(id) {
      if (!id || id === "__new__") {
        clearProjForm();
        return;
      }
      const p = CFG.projects.find((x) => x.id === id);
      if (!p) {
        clearProjForm();
        return;
      }
      pTitle.value = p.title || "";
      pVersion.value = p.version || "";
      pCat.value = p.category === "community" ? "community" : "addon";
      pStatus.value = p.status || "";
      pPlatform.value = p.platform || "";
      pImage.value = p.image || "";
      pShort.value = p.shortDesc || "";
      pFull.value = p.fullDesc || "";
      const firstDl = Array.isArray(p.downloads) && p.downloads[0] ? p.downloads[0] : null;
      pDlUrl.value = firstDl ? firstDl.url || "" : "";
      pDlLabel.value = firstDl ? firstDl.label || "Download (.mcaddon)" : "Download (.mcaddon)";
      pYt.value = Array.isArray(p.youtubeEmbeds) && p.youtubeEmbeds[0] ? p.youtubeEmbeds[0] : "";
      pTags.value = Array.isArray(p.tags) ? p.tags.join(", ") : "";
      pDelBtn.disabled = false;
      pMsg.textContent = "";
    }

    root.querySelector("#admNewProjBtn").addEventListener("click", () => {
      editSel.value = "__new__";
      clearProjForm();
      pTitle.focus();
    });

    editSel.addEventListener("change", () => loadProjForm(editSel.value));

    root.querySelector("#admPSaveBtn").addEventListener("click", () => {
      const title = pTitle.value.trim();
      if (!title) {
        setMsg(pMsg, "Please enter a project title first.", true);
        pTitle.focus();
        return;
      }
      const selectedId = editSel.value;
      const isNew = !selectedId || selectedId === "__new__";
      const existing = isNew ? null : CFG.projects.find((x) => x.id === selectedId);
      const cat = pCat.value === "community" ? "community" : "addon";
      const dlUrl = pDlUrl.value.trim();
      const dlLabel = pDlLabel.value.trim() || "Download (.mcaddon)";
      const ytEmbed = toYtEmbed(pYt.value);
      const tags = pTags.value
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean);

      let nextId = existing ? existing.id : slugify(title);
      if (isNew) {
        let suffix = 2;
        const base = nextId;
        while (CFG.projects.some((x) => x.id === nextId)) {
          nextId = `${base}-${suffix++}`;
        }
      }

      const prevDownloads = existing && Array.isArray(existing.downloads) ? existing.downloads : [];
      const nextDownloads = dlUrl
        ? [{ label: dlLabel, url: dlUrl, style: (prevDownloads[0] && prevDownloads[0].style) || "px-btn--cyan" }, ...prevDownloads.slice(1)]
        : prevDownloads.slice(1);

      const prevYts = existing && Array.isArray(existing.youtubeEmbeds) ? existing.youtubeEmbeds : [];
      const nextYts = ytEmbed ? [ytEmbed, ...prevYts.slice(1)] : prevYts.slice(1);

      const imgVal = pImage.value.trim();
      const updated = {
        ...(existing || {}),
        id: nextId,
        route: existing ? existing.route : (cat === "community" ? `#/community-add-ons/${nextId}` : `#/addon/${nextId}`),
        pageType: existing ? existing.pageType : "addon",
        themeColor: (existing && existing.themeColor) || (cat === "community" ? "pink" : "purple"),
        title,
        version: pVersion.value.trim() || (existing && existing.version) || "V1.0",
        category: cat,
        platform: pPlatform.value.trim() || "Minecraft Bedrock",
        status: pStatus.value.trim() || (existing && existing.status) || "Latest",
        featured: existing ? Boolean(existing.featured) : cat === "addon",
        accent: (existing && existing.accent) || (cat === "community" ? "#8e54c4" : "#d946ef"),
        image: imgVal,
        heroBg: (existing && existing.heroBg) || imgVal,
        shortDesc: pShort.value.trim() || pFull.value.trim().slice(0, 140),
        fullDesc: pFull.value.trim() || pShort.value.trim(),
        youtubeEmbeds: nextYts,
        downloads: nextDownloads,
        tags,
        primaryLabel: (existing && existing.primaryLabel) || "Open Page"
      };

      const nextList = isNew
        ? [updated, ...CFG.projects]
        : CFG.projects.map((x) => (x.id === existing.id ? updated : x));

      helpers.saveProjectList(nextList);
      renderAdminPage(root, CFG, helpers);
      const newSel = root.querySelector("#admEditSelect");
      if (newSel) {
        newSel.value = nextId;
        newSel.dispatchEvent(new Event("change"));
      }
      setMsg(
        root.querySelector("#admPMsg"),
        `Saved "${title}"! Preview is live — click "Download mods-data.js" to publish to GitHub.`,
        false
      );
    });

    pDelBtn.addEventListener("click", () => {
      const selectedId = editSel.value;
      if (!selectedId || selectedId === "__new__") return;
      const target = CFG.projects.find((x) => x.id === selectedId);
      if (!target) return;
      if (!window.confirm(`Delete "${target.title}" from the site?`)) return;
      const nextList = CFG.projects.filter((x) => x.id !== selectedId);
      helpers.saveProjectList(nextList);
      renderAdminPage(root, CFG, helpers);
      setMsg(
        root.querySelector("#admPMsg"),
        `Deleted "${target.title}". Click "Download mods-data.js" to publish to GitHub.`,
        false
      );
    });

    root.querySelector("#admExportDlBtn").addEventListener("click", () => {
      const content = helpers.buildExportConfigJS();
      const blob = new Blob([content], { type: "application/javascript;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "mods-data.js";
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      setMsg(exportMsg, "Downloaded mods-data.js — upload/replace it on GitHub to publish!", false);
    });

    root.querySelector("#admExportCopyBtn").addEventListener("click", () => {
      const content = helpers.buildExportConfigJS();
      const fallbackCopy = () => {
        const ta = document.createElement("textarea");
        ta.value = content;
        ta.style.position = "fixed";
        ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus();
        ta.select();
        let ok = false;
        try { ok = document.execCommand("copy"); } catch (_) {}
        document.body.removeChild(ta);
        setMsg(
          exportMsg,
          ok ? "Copied mods-data.js to clipboard!" : "Could not copy automatically — use Download mods-data.js.",
          !ok
        );
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard
          .writeText(content)
          .then(() => setMsg(exportMsg, "Copied mods-data.js to clipboard!", false))
          .catch(fallbackCopy);
      } else {
        fallbackCopy();
      }
    });

    root.querySelector("#admResetAllBtn").addEventListener("click", () => {
      if (!window.confirm("Reset all local project, countdown, and visibility drafts back to the default mods-data.js?")) {
        return;
      }
      helpers.resetAllDrafts();
      renderAdminPage(root, CFG, helpers);
      setMsg(root.querySelector("#admExportMsg"), "All local drafts reset to defaults.", false);
    });

    clearProjForm();
  }

  // 5. MOBEL TURQUOISE SPECIAL PAGE (with endless falling add-on icon rain!)
  function renderMobelPage(root, CFG, helpers) {
    const fc = CFG.featuredCreator;
    const drops = Array.from({ length: 28 }, (_, i) => {
      const left = ((i * 3.7 + (i % 5) * 4.3) % 98).toFixed(1);
      const sz = 28 + (i % 4) * 14;
      const dur = (5.2 + (i % 6) * 1.15).toFixed(2);
      const del = (-(i * 0.48)).toFixed(2);
      const rot = (i % 2 === 0 ? 1 : -1) * (10 + (i % 4) * 12);
      const op = (0.22 + (i % 4) * 0.1).toFixed(2);
      return `<img class="rain-drop" src="${esc(fc.rainIcon)}" alt="" aria-hidden="true" style="left:${left}%;width:${sz}px;height:${sz}px;--rain-dur:${dur}s;--rain-del:${del}s;--rain-rot:${rot}deg;--rain-op:${op};" />`;
    }).join("");

    root.innerHTML = `
      <section class="mobel-special-page">
        <div class="mobel-rain-layer" aria-hidden="true">${drops}</div>

        <div class="container mobel-special-inner">
          <div class="mobel-back-row">
            <a class="breadcrumb-link" href="#/">${helpers.getIcon("back", "back-icon-img")} <span>Back to WitheredDevs</span></a>
          </div>

          <div class="mobel-center-card">
            <div class="mobel-special-avatar">
              <img src="${esc(fc.avatar)}" alt="${esc(fc.name)}" />
            </div>
            <span class="mobel-special-badge">SPECIAL PAGE</span>
            <h1 class="mobel-special-title">${esc(fc.name)}</h1>
            <p class="mobel-special-role">${esc(fc.subtitle)}</p>
            <p class="mobel-special-bio">${esc(fc.bio)}</p>

            <div class="mobel-special-actions">
              <a class="px-btn mobel-btn-teal" href="${esc(fc.websiteUrl)}" target="_blank" rel="noopener noreferrer">
                <span>${esc(fc.websiteLabel)}</span> ${helpers.ICONS.ext}
              </a>
              <a class="px-btn px-btn--youtube" href="${esc(fc.channelUrl)}" target="_blank" rel="noopener noreferrer">
                ${helpers.ICONS.youtube}<span>YouTube Channel</span>
              </a>
              <a class="px-btn px-btn--discord" href="${esc(fc.discordUrl)}" target="_blank" rel="noopener noreferrer">
                ${helpers.ICONS.discord}<span>Join Discord</span>
              </a>
            </div>
          </div>
        </div>

        <div class="pixel-edge pixel-edge--bottom" aria-hidden="true">
          ${helpers.createPixelEdgeSVG("#362634")}
        </div>
      </section>
    `;
  }

  return { renderAddonPage, renderMapsPage, renderRulesPage, renderAdminPage, renderMobelPage };
})();
