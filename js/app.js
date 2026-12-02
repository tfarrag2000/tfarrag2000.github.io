/* ==========================================================================
   Dr. Tamer Ahmed Farrag — UI Controller (UI/UX Pro Max)
   Clean Bilingual (AR/EN), Theme Toggle (SVG Icons), Publication Filters
   ========================================================================== */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const EXTERNAL_SVG =
    '<svg class="inline-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>';

  const SUN_SVG =
    '<circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line>';

  const MOON_SVG =
    '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path>';

  const state = {
    lang: localStorage.getItem("tf_lang") || "ar",
    theme: localStorage.getItem("tf_theme") || (window.matchMedia && matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"),
    showOlderExp: false,
    pubFilter: "all",
    pubQuery: "",
    showAllPubs: false
  };

  function getNested(obj, path) {
    return path.split(".").reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : ""), obj);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function applyTheme() {
    document.documentElement.setAttribute("data-theme", state.theme);
    const themeIcon = document.getElementById("themeIcon");
    const themeBtn = document.getElementById("themeToggle");
    if (themeIcon) {
      themeIcon.innerHTML = state.theme === "dark" ? SUN_SVG : MOON_SVG;
    }
    if (themeBtn) {
      themeBtn.setAttribute("aria-label", DATA.ui[state.lang].themeBtnAria);
    }
  }

  function applyStaticTranslations() {
    const lang = state.lang;
    const dict = DATA.ui[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const val = getNested(dict, el.getAttribute("data-i18n"));
      if (val) el.textContent = val;
    });

    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.textContent = dict.langBtn;
      langBtn.setAttribute("aria-label", dict.langBtnAria);
    }

    const searchInput = document.getElementById("pubSearch");
    if (searchInput) {
      searchInput.placeholder = dict.publications.searchPlaceholder;
    }

    const verifyLink = document.getElementById("microsoftVerifyLink");
    if (verifyLink) {
      verifyLink.href = DATA.microsoftVerifyUrl;
    }
  }

  function renderHeroExtras() {
    const lang = state.lang;

    const statsEl = document.getElementById("statsGrid");
    if (statsEl) {
      statsEl.innerHTML = DATA.stats
        .map(
          (s) =>
            `<div class="metric-item">
              <strong>${escapeHtml(s.value)}</strong>
              <span>${escapeHtml(s[lang])}</span>
            </div>`
        )
        .join("");
    }

    const profilesEl = document.getElementById("profilesList");
    if (profilesEl) {
      profilesEl.innerHTML = DATA.profiles
        .map(
          (p) =>
            `<a class="profile-link" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
              ${escapeHtml(p.label)}
              <span>${escapeHtml(p.meta)}</span>
            </a>`
        )
        .join("");
    }
  }

  function renderAbout() {
    const lang = state.lang;

    const interestsEl = document.getElementById("interestsList");
    if (interestsEl) {
      interestsEl.innerHTML = DATA.researchInterests[lang]
        .map((item) => `<span class="chip">${escapeHtml(item)}</span>`)
        .join("");
    }

    const compEl = document.getElementById("competenciesGrid");
    if (compEl) {
      compEl.innerHTML = DATA.competencies
        .map(
          (group) => `
          <div class="panel comp-card">
            <h4>${escapeHtml(lang === "ar" ? group.arTitle : group.enTitle)}</h4>
            <div class="chips">
              ${group.items.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
            </div>
          </div>`
        )
        .join("");
    }
  }

  function renderExperienceAndEducation() {
    const lang = state.lang;

    const expEl = document.getElementById("experienceTimeline");
    if (expEl) {
      const VISIBLE_EXP = 2;
      const cards = DATA.experience
        .map((exp, i) => {
          const period = lang === "ar" ? exp.periodAr : exp.periodEn;
          const role = lang === "ar" ? exp.roleAr : exp.roleEn;
          const org = lang === "ar" ? exp.orgAr : exp.orgEn;
          const bullets = lang === "ar" ? exp.bulletsAr : exp.bulletsEn;
          return `
            <article class="panel timeline-card"${i >= VISIBLE_EXP && !state.showOlderExp ? " hidden" : ""}>
              <span class="date-pill">${escapeHtml(period)}</span>
              <h4>${escapeHtml(role)}</h4>
              <p class="org-line">${escapeHtml(org)}</p>
              ${
                bullets.length
                  ? `<ul class="bullet-list">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                  : ""
              }
            </article>`;
        })
        .join("");
      const hiddenCount = DATA.experience.length - VISIBLE_EXP;
      const dict = DATA.ui[lang].experience;
      expEl.innerHTML =
        cards +
        (hiddenCount > 0
          ? `<button type="button" class="btn btn-secondary exp-toggle" id="expToggle" aria-expanded="${state.showOlderExp}">${escapeHtml(
              state.showOlderExp ? dict.hideOlder : `${dict.showOlder} (${hiddenCount})`
            )}</button>`
          : "");
      const toggle = document.getElementById("expToggle");
      if (toggle) {
        toggle.addEventListener("click", () => {
          state.showOlderExp = !state.showOlderExp;
          renderExperienceAndEducation();
          if (!state.showOlderExp) expEl.scrollIntoView({ block: "start" });
        });
      }
    }

    const eduEl = document.getElementById("educationList");
    if (eduEl) {
      eduEl.innerHTML = DATA.education
        .map(
          (edu) => `
          <article class="panel edu-card">
            <span class="date-pill">${escapeHtml(edu.year)}</span>
            <h4>${escapeHtml(lang === "ar" ? edu.degreeAr : edu.degreeEn)}</h4>
            <p class="edu-uni">${escapeHtml(lang === "ar" ? edu.uniAr : edu.uniEn)}</p>
            <p>${escapeHtml(lang === "ar" ? edu.detailAr : edu.detailEn)}</p>
          </article>`
        )
        .join("");
    }

    const certEl = document.getElementById("certificationsList");
    if (certEl) {
      certEl.innerHTML = DATA.certifications
        .map(
          (c) =>
            `<li><strong>${escapeHtml(c.name)}</strong> — ${escapeHtml(c.issuer)}${
              c.year ? ` (${escapeHtml(c.year)})` : ""
            }</li>`
        )
        .join("");
    }
  }

  function renderResearch() {
    const lang = state.lang;

    const projEl = document.getElementById("fundedProjectsList");
    if (projEl) {
      projEl.innerHTML = DATA.fundedProjects
        .map(
          (p) => `
          <article class="panel project-card">
            <span class="date-pill">${escapeHtml(lang === "ar" ? p.periodAr : p.periodEn)}</span>
            <h4>${escapeHtml(p.title)}</h4>
            <p>${escapeHtml(lang === "ar" ? p.funderAr : p.funderEn)}</p>
          </article>`
        )
        .join("");
    }

    const serviceEl = document.getElementById("serviceJournalsList");
    if (serviceEl) {
      serviceEl.innerHTML = DATA.serviceJournals.map((j) => `<li>${escapeHtml(j)}</li>`).join("");
    }

    const trainEl = document.getElementById("trainingList");
    if (trainEl) {
      trainEl.innerHTML = DATA.training.map((t) => `<li>${escapeHtml(t[lang])}</li>`).join("");
    }
  }

  function renderPublicationFilters() {
    const dict = DATA.ui[state.lang].publications.filters;
    const counts = {
      all: DATA.publications.length,
      journal: DATA.publications.filter((p) => p.type === "journal").length,
      editorial: DATA.publications.filter((p) => p.type === "editorial").length,
      conference: DATA.publications.filter((p) => p.type === "conference").length
    };

    const filtersEl = document.getElementById("pubFilters");
    if (!filtersEl) return;

    filtersEl.innerHTML = ["all", "journal", "editorial", "conference"]
      .map(
        (key) => `
        <button type="button" class="filter-btn ${state.pubFilter === key ? "active" : ""}" data-filter="${key}" role="tab" aria-selected="${state.pubFilter === key}">
          ${escapeHtml(dict[key])} (${counts[key]})
        </button>`
      )
      .join("");

    filtersEl.querySelectorAll(".filter-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pubFilter = btn.getAttribute("data-filter");
        state.showAllPubs = false;
        renderPublicationFilters();
        renderPublications();
      });
    });
  }

  function renderPublications() {
    const lang = state.lang;
    const dict = DATA.ui[lang].publications;
    const q = state.pubQuery.trim().toLowerCase();

    const filtered = DATA.publications.filter((p) => {
      const matchType = state.pubFilter === "all" || p.type === state.pubFilter;
      const matchQuery = !q || p.citation.toLowerCase().includes(q) || String(p.year).includes(q);
      return matchType && matchQuery;
    });

    const limit = state.showAllPubs || q ? filtered.length : 8;
    const visible = filtered.slice(0, limit);

    const countEl = document.getElementById("pubCountInfo");
    if (countEl) {
      countEl.textContent = `${dict.showingPrefix} ${visible.length} ${dict.showingOf} ${filtered.length} ${dict.showingUnit}`;
    }

    const listEl = document.getElementById("pubList");
    if (listEl) {
      if (!visible.length) {
        listEl.innerHTML = `<li class="pub-item">${escapeHtml(dict.noResults)}</li>`;
      } else {
        listEl.innerHTML = visible
          .map((p) => {
            const typeLabel = dict.filters[p.type] || p.type;
            return `
              <li class="pub-item">
                <div class="pub-head">
                  <span class="pub-type">${escapeHtml(typeLabel)}</span>
                  <span class="date-pill">${escapeHtml(p.year)}</span>
                </div>
                <p class="pub-citation">${escapeHtml(p.citation)}</p>
                ${
                  p.doi
                    ? `<a class="pub-doi" href="https://doi.org/${encodeURIComponent(p.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(p.doi)}</a>`
                    : ""
                }
              </li>`;
          })
          .join("");
      }
    }

    const moreBtn = document.getElementById("pubToggleMore");
    if (moreBtn) {
      if (filtered.length <= 8 || q) {
        moreBtn.style.display = "none";
      } else {
        moreBtn.style.display = "inline-flex";
        moreBtn.textContent = state.showAllPubs ? dict.showLess : `${dict.showAll} (${filtered.length})`;
      }
    }
  }

  function renderApps() {
    const lang = state.lang;
    const dict = DATA.ui[lang].apps;
    const container = document.getElementById("appsGrid");
    if (!container) return;

    container.innerHTML = DATA.apps
      .map((app) => {
        const info = app[lang];
        return `
          <article class="app-card">
            <div class="app-header">
              <div class="app-icon">
                <img src="${escapeHtml(app.icon)}" alt="${escapeHtml(info.name)}" width="36" height="36" loading="lazy" onerror="this.onerror=null;this.src='assets/icons/favicon.svg';" />
              </div>
              <div>
                <h3>${escapeHtml(info.name)}</h3>
                <p class="app-tagline">${escapeHtml(info.tagline)}</p>
              </div>
            </div>
            <p class="app-desc">${escapeHtml(info.description)}</p>
            <div class="app-footer">
              <span class="app-url">${escapeHtml(app.displayUrl)}</span>
              <a href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer" class="app-link">
                <span>${escapeHtml(dict.openBtn)}</span>
                ${EXTERNAL_SVG}
              </a>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderAll() {
    applyTheme();
    applyStaticTranslations();
    renderHeroExtras();
    renderAbout();
    renderExperienceAndEducation();
    renderResearch();
    renderPublicationFilters();
    renderPublications();
    renderApps();
  }

  function bindEvents() {
    const langBtn = document.getElementById("langToggle");
    if (langBtn) {
      langBtn.addEventListener("click", () => {
        state.lang = state.lang === "ar" ? "en" : "ar";
        localStorage.setItem("tf_lang", state.lang);
        renderAll();
      });
    }

    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.addEventListener("click", () => {
        state.theme = state.theme === "light" ? "dark" : "light";
        localStorage.setItem("tf_theme", state.theme);
        applyTheme();
      });
    }

    const menuBtn = document.getElementById("menuToggle");
    const navLinks = document.getElementById("navLinks");
    if (menuBtn && navLinks) {
      menuBtn.addEventListener("click", () => {
        const isOpen = navLinks.classList.toggle("open");
        menuBtn.setAttribute("aria-expanded", String(isOpen));
      });
      navLinks.querySelectorAll("a").forEach((link) => {
        link.addEventListener("click", () => {
          navLinks.classList.remove("open");
          menuBtn.setAttribute("aria-expanded", "false");
        });
      });
    }

    const searchInput = document.getElementById("pubSearch");
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        state.pubQuery = e.target.value;
        renderPublications();
      });
    }

    const moreBtn = document.getElementById("pubToggleMore");
    if (moreBtn) {
      moreBtn.addEventListener("click", () => {
        state.showAllPubs = !state.showAllPubs;
        renderPublications();
      });
    }
  }

  bindEvents();
  renderAll();
})();
