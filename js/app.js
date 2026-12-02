/* ==========================================================================
   Dr. Tamer Ahmed Farrag — UI Controller (Bilingual, Theme, Filters)
   ========================================================================== */

(function () {
  const DATA = window.SITE_DATA;
  if (!DATA) return;

  const state = {
    lang: localStorage.getItem("tf_lang") || "ar",
    theme: localStorage.getItem("tf_theme") || "light",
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
    const themeBtn = document.getElementById("themeToggle");
    if (themeBtn) {
      themeBtn.textContent = state.theme === "dark" ? "☀️" : "🌙";
      themeBtn.setAttribute("aria-label", DATA.ui[state.lang].themeBtnAria);
    }
  }

  function applyStaticTranslations() {
    const lang = state.lang;
    const dict = DATA.ui[lang];

    document.documentElement.lang = lang;
    document.documentElement.dir = lang === "ar" ? "rtl" : "ltr";

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      const val = getNested(dict, key);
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

    const profilesEl = document.getElementById("profilesList");
    if (profilesEl) {
      profilesEl.innerHTML = DATA.profiles
        .map(
          (p) =>
            `<a class="profile-pill" href="${escapeHtml(p.url)}" target="_blank" rel="noopener noreferrer">
              <strong>${escapeHtml(p.label)}</strong>
              <span>${escapeHtml(p.tag)}</span>
            </a>`
        )
        .join("");
    }

    const statsEl = document.getElementById("statsGrid");
    if (statsEl) {
      statsEl.innerHTML = DATA.stats
        .map(
          (s) =>
            `<div class="stat-box">
              <strong>${escapeHtml(s.value)}</strong>
              <span>${escapeHtml(s[lang])}</span>
            </div>`
        )
        .join("");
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
          <article class="app-card" style="--app-accent: ${escapeHtml(app.accent)}">
            <div class="app-card-top">
              <div class="app-icon-wrap">
                <img src="${escapeHtml(app.icon)}" alt="${escapeHtml(info.name)}" width="48" height="48" loading="lazy" onerror="this.onerror=null;this.src='assets/icons/favicon.svg';" />
              </div>
              <span class="app-badge">${escapeHtml(info.badge)}</span>
            </div>
            <div>
              <h3>${escapeHtml(info.name)}</h3>
              <p class="app-tagline">${escapeHtml(info.tagline)}</p>
            </div>
            <p class="app-desc">${escapeHtml(info.description)}</p>
            <div class="app-footer">
              <span class="app-domain">${escapeHtml(app.displayUrl)}</span>
              <a href="${escapeHtml(app.url)}" target="_blank" rel="noopener noreferrer" class="app-btn">
                ${escapeHtml(dict.openBtn)} ↗
              </a>
            </div>
          </article>`;
      })
      .join("");
  }

  function renderAbout() {
    const lang = state.lang;

    const interestsEl = document.getElementById("interestsList");
    if (interestsEl) {
      interestsEl.innerHTML = DATA.researchInterests[lang]
        .map((item) => `<span class="tag">${escapeHtml(item)}</span>`)
        .join("");
    }

    const compEl = document.getElementById("competenciesGrid");
    if (compEl) {
      compEl.innerHTML = DATA.competencies
        .map(
          (group) => `
          <div class="card comp-card">
            <h4>${escapeHtml(lang === "ar" ? group.arTitle : group.enTitle)}</h4>
            <div class="tags-wrap">
              ${group.items.map((item) => `<span class="tag">${escapeHtml(item)}</span>`).join("")}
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
      expEl.innerHTML = DATA.experience
        .map((exp) => {
          const period = lang === "ar" ? exp.periodAr : exp.periodEn;
          const role = lang === "ar" ? exp.roleAr : exp.roleEn;
          const org = lang === "ar" ? exp.orgAr : exp.orgEn;
          const bullets = lang === "ar" ? exp.bulletsAr : exp.bulletsEn;
          return `
            <article class="card timeline-item">
              <span class="period-badge">${escapeHtml(period)}</span>
              <h4>${escapeHtml(role)}</h4>
              <p class="timeline-org">${escapeHtml(org)}</p>
              ${
                bullets.length
                  ? `<ul class="clean-list">${bullets.map((b) => `<li>${escapeHtml(b)}</li>`).join("")}</ul>`
                  : ""
              }
            </article>`;
        })
        .join("");
    }

    const eduEl = document.getElementById("educationList");
    if (eduEl) {
      eduEl.innerHTML = DATA.education
        .map(
          (edu) => `
          <article class="card edu-card">
            <span class="period-badge">${escapeHtml(edu.year)}</span>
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
          <article class="card project-card">
            <span class="period-badge">${escapeHtml(lang === "ar" ? p.periodAr : p.periodEn)}</span>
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
        <button type="button" class="filter-btn ${state.pubFilter === key ? "active" : ""}" data-filter="${key}">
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
                <div class="pub-item-head">
                  <span class="pub-type-badge">${escapeHtml(typeLabel)}</span>
                  <span class="period-badge">${escapeHtml(p.year)}</span>
                </div>
                <p class="pub-citation">${escapeHtml(p.citation)}</p>
                ${
                  p.doi
                    ? `<a class="pub-doi" href="https://doi.org/${encodeURIComponent(p.doi)}" target="_blank" rel="noopener noreferrer">DOI: ${escapeHtml(p.doi)} ↗</a>`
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

  function renderAll() {
    applyTheme();
    applyStaticTranslations();
    renderHeroExtras();
    renderApps();
    renderAbout();
    renderExperienceAndEducation();
    renderResearch();
    renderPublicationFilters();
    renderPublications();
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
