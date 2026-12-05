/* ============================================================
   CyberCours — logique du site
   Navigation, progression, quiz, thème, recherche
   ============================================================ */
(function () {
  "use strict";

  /* -------- Catalogue des modules (source unique de vérité) -------- */
  const MODULES = [
    {
      id: "00",
      file: "modules/00-introduction.html",
      short: "Introduction",
      title: "Introduction à la cybersécurité",
      tag: "Fondamentaux",
      time: "35 min",
      level: "Débutant",
      desc: "La triade CIA, les types de menaces, les métiers et le cadre légal. Le socle de tout le parcours."
    },
    {
      id: "01",
      file: "modules/01-hygiene-numerique.html",
      short: "Hygiène & mots de passe",
      title: "Hygiène numérique et authentification",
      tag: "Fondamentaux",
      time: "40 min",
      level: "Débutant",
      desc: "Mots de passe, gestionnaires, MFA, sauvegardes 3-2-1 et réflexes anti-phishing."
    },
    {
      id: "02",
      file: "modules/02-reseaux.html",
      short: "Réseaux",
      title: "Réseaux pour la cybersécurité",
      tag: "Technique",
      time: "55 min",
      level: "Débutant+",
      desc: "OSI/TCP-IP, IP, ports, DNS, HTTP/TLS, Wireshark et premières commandes nmap."
    },
    {
      id: "03",
      file: "modules/03-linux.html",
      short: "Linux & durcissement",
      title: "Linux et durcissement système",
      tag: "Technique",
      time: "50 min",
      level: "Intermédiaire",
      desc: "Permissions, sudo, processus, logs, SSH durci, fail2ban et audit avec Lynis."
    },
    {
      id: "04",
      file: "modules/04-cryptographie.html",
      short: "Cryptographie",
      title: "Cryptographie appliquée",
      tag: "Technique",
      time: "55 min",
      level: "Intermédiaire",
      desc: "AES, RSA, hachage, Argon2, signatures, TLS 1.3 et PKI. Les erreurs qui cassent tout."
    },
    {
      id: "05",
      file: "modules/05-securite-web.html",
      short: "Sécurité web",
      title: "Sécurité des applications web",
      tag: "Technique",
      time: "70 min",
      level: "Intermédiaire",
      desc: "OWASP Top 10 : injections, XSS, CSRF, IDOR, SSRF, plus les défenses et les en-têtes."
    },
    {
      id: "06",
      file: "modules/06-vulnerabilites.html",
      short: "Vulnérabilités",
      title: "Vulnérabilités et gestion des risques",
      tag: "Défense",
      time: "45 min",
      level: "Intermédiaire",
      desc: "CVE, CVSS, EPSS, KEV, scan de vulnérabilités et priorisation des correctifs."
    },
    {
      id: "07",
      file: "modules/07-defense-reseau.html",
      short: "Défense réseau",
      title: "Défense réseau et architecture",
      tag: "Défense",
      time: "50 min",
      level: "Intermédiaire",
      desc: "Pare-feu, segmentation, IDS/IPS, VPN, Zero Trust et détection avec Suricata."
    },
    {
      id: "08",
      file: "modules/08-pentest.html",
      short: "Pentest éthique",
      title: "Introduction au pentest éthique",
      tag: "Offensif",
      time: "60 min",
      level: "Intermédiaire",
      desc: "Cadre légal, méthodologie, reconnaissance, outils et rédaction du rapport."
    },
    {
      id: "09",
      file: "modules/09-forensics.html",
      short: "Forensics & incident",
      title: "Forensics et réponse à incident",
      tag: "Forensics",
      time: "55 min",
      level: "Intermédiaire",
      desc: "Cycle de réponse, ordre de volatilité, artefacts Windows/Linux, timeline et IOC."
    },
    {
      id: "10",
      file: "modules/10-cloud-conteneurs.html",
      short: "Cloud & conteneurs",
      title: "Sécurité du cloud et des conteneurs",
      tag: "Cloud",
      time: "50 min",
      level: "Intermédiaire",
      desc: "Responsabilité partagée, IAM, buckets exposés, Docker, Kubernetes et scan d'images."
    },
    {
      id: "11",
      file: "modules/11-labs.html",
      short: "Labs & parcours",
      title: "Labs guidés et parcours d'entraînement",
      tag: "Pratique",
      time: "30 min",
      level: "Tous",
      desc: "Monter son lab, choisir ses plateformes et suivre un plan de progression semaine par semaine."
    },
    {
      id: "12",
      file: "modules/12-ressources.html",
      short: "Ressources & carrière",
      title: "Ressources, certifications et carrière",
      tag: "Pratique",
      time: "30 min",
      level: "Tous",
      desc: "Certifications, veille, communautés et plan d'action sur 90 jours."
    }
  ];

  const KEY = "cybercours.progress.v1";
  const THEME_KEY = "cybercours.theme";
  const root = document.body.getAttribute("data-root") || "./";
  const current = document.body.getAttribute("data-module") || "home";

  /* -------- Progression -------- */
  function getProgress() {
    try {
      const raw = localStorage.getItem(KEY);
      const arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) {
      return [];
    }
  }
  function setProgress(arr) {
    try { localStorage.setItem(KEY, JSON.stringify(arr)); } catch (e) {}
    refreshProgressUI();
  }
  function isDone(id) { return getProgress().indexOf(id) !== -1; }
  function toggleDone(id) {
    const p = getProgress();
    const i = p.indexOf(id);
    if (i === -1) p.push(id); else p.splice(i, 1);
    setProgress(p);
    return isDone(id);
  }
  function pct() {
    if (!MODULES.length) return 0;
    return Math.round((getProgress().filter(id => MODULES.some(m => m.id === id)).length / MODULES.length) * 100);
  }

  /* -------- Thème -------- */
  function applyTheme(t) {
    document.documentElement.setAttribute("data-theme", t);
    const btn = document.getElementById("theme-btn");
    if (btn) btn.textContent = t === "dark" ? "☀" : "☾";
  }
  function initTheme() {
    let t = "dark";
    try { t = localStorage.getItem(THEME_KEY) || "dark"; } catch (e) {}
    applyTheme(t);
    const btn = document.getElementById("theme-btn");
    if (btn) btn.addEventListener("click", function () {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      applyTheme(next);
      try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
    });
  }

  /* -------- Menu mobile -------- */
  function initMenu() {
    const btn = document.getElementById("menu-btn");
    const sidebar = document.getElementById("sidebar");
    if (!btn || !sidebar) return;
    btn.addEventListener("click", function (e) {
      e.stopPropagation();
      sidebar.classList.toggle("open");
    });
    document.addEventListener("click", function (e) {
      if (sidebar.classList.contains("open") && !sidebar.contains(e.target)) {
        sidebar.classList.remove("open");
      }
    });
  }

  /* -------- Navigation latérale -------- */
  function buildNav() {
    const nav = document.getElementById("sidebar-nav");
    if (!nav) return;
    let html = '<a class="nav-home' + (current === "home" ? " active" : "") + '" href="' + root + 'index.html">🏠 Accueil</a>';
    let lastTag = null;
    MODULES.forEach(function (m) {
      if (m.tag !== lastTag) {
        html += '<div class="nav-group">' + m.tag + "</div>";
        lastTag = m.tag;
      }
      html += '<a class="nav-link' + (current === m.id ? " active" : "") + '" href="' + root + m.file + '">' +
        '<span class="nav-num">' + m.id + "</span>" +
        '<span class="nav-title">' + m.short + "</span>" +
        '<span class="nav-check" data-check="' + m.id + '"></span></a>';
    });
    html += '<div class="nav-group">Annexes</div>' +
      '<a class="nav-link' + (current === "labs" ? " active" : "") + '" href="' + root + 'labs.html">' +
      '<span class="nav-num">★</span><span class="nav-title">Tous les labs</span></a>';
    nav.innerHTML = html;
  }

  function refreshProgressUI() {
    const p = getProgress();
    const done = p.filter(id => MODULES.some(m => m.id === id));
    const percentage = Math.round((done.length / MODULES.length) * 100);

    document.querySelectorAll("[data-check]").forEach(function (el) {
      el.classList.toggle("done", p.indexOf(el.getAttribute("data-check")) !== -1);
    });

    const fill = document.getElementById("top-progress-fill");
    const label = document.getElementById("top-progress-label");
    if (fill) fill.style.width = percentage + "%";
    if (label) label.textContent = percentage + "%";

    const bigFill = document.getElementById("home-progress-fill");
    if (bigFill) bigFill.style.width = percentage + "%";
    const bigLabel = document.getElementById("home-progress-label");
    if (bigLabel) bigLabel.textContent = done.length + " / " + MODULES.length + " modules";

    const markBtn = document.getElementById("mark-done");
    if (markBtn && current !== "home" && current !== "labs") {
      const d = isDone(current);
      markBtn.textContent = d ? "✓ Module terminé — cliquer pour annuler" : "Marquer ce module comme terminé";
      markBtn.classList.toggle("primary", !d);
      markBtn.classList.toggle("ghost", d);
    }

    document.querySelectorAll(".card[data-module]").forEach(function (card) {
      card.classList.toggle("done", isDone(card.getAttribute("data-module")));
    });
  }

  /* -------- Grille de modules (accueil) -------- */
  function buildGrid() {
    const grid = document.getElementById("module-grid");
    if (!grid) return;
    grid.innerHTML = MODULES.map(function (m) {
      return '<a class="card" data-module="' + m.id + '" href="' + root + m.file + '">' +
        '<span class="num">MODULE ' + m.id + " · " + m.tag + "</span>" +
        "<h3>" + m.title + "</h3>" +
        "<p>" + m.desc + "</p>" +
        '<span class="foot"><span>' + m.level + " · " + m.time + "</span><span>→</span></span></a>";
    }).join("");
  }

  /* -------- Recherche -------- */
  function initSearch() {
    const input = document.getElementById("search");
    if (!input) return;
    input.addEventListener("input", function () {
      const q = input.value.trim().toLowerCase();
      document.querySelectorAll("#module-grid .card").forEach(function (card) {
        card.style.display = card.textContent.toLowerCase().indexOf(q) !== -1 ? "" : "none";
      });
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
        e.preventDefault();
        input.focus();
      }
    });
  }

  /* -------- Quiz -------- */
  function initQuiz() {
    document.querySelectorAll(".quiz").forEach(function (q) {
      const fb = q.querySelector(".quiz-feedback");
      q.querySelectorAll(".quiz-opt").forEach(function (btn) {
        btn.addEventListener("click", function () {
          if (q.getAttribute("data-answered") === "1") return;
          q.setAttribute("data-answered", "1");
          const ok = btn.getAttribute("data-correct") === "true";
          btn.classList.add(ok ? "correct" : "wrong");
          if (!ok) {
            const good = q.querySelector('.quiz-opt[data-correct="true"]');
            if (good) good.classList.add("correct");
          }
          if (fb) {
            fb.textContent = ok
              ? "✅ Correct. " + (btn.getAttribute("data-explain") || q.getAttribute("data-explain") || "")
              : "❌ Raté. " + (q.getAttribute("data-explain") || "La bonne réponse est surlignée en vert.");
            fb.classList.add(ok ? "ok" : "ko");
          }
        });
      });
    });
  }

  /* -------- Bouton "terminé" -------- */
  function initComplete() {
    const btn = document.getElementById("mark-done");
    if (!btn) return;
    btn.addEventListener("click", function () {
      toggleDone(current);
    });
  }

  /* -------- Pagination précédent / suivant -------- */
  function initPager() {
    const pager = document.getElementById("pager");
    if (!pager) return;
    const i = MODULES.findIndex(function (m) { return m.id === current; });
    if (i === -1) return;
    const prev = MODULES[i - 1];
    const next = MODULES[i + 1];
    pager.innerHTML =
      (prev ? '<a href="' + root + prev.file + '"><span class="dir">← Précédent</span>' + prev.title + "</a>" : "<span></span>") +
      (next ? '<a class="next" href="' + root + next.file + '"><span class="dir">Suivant →</span>' + next.title + "</a>" : "<span></span>");
  }

  /* -------- Boutons copier le code -------- */
  function initCopy() {
    document.querySelectorAll("pre").forEach(function (pre) {
      const btn = document.createElement("button");
      btn.className = "copy-btn";
      btn.type = "button";
      btn.textContent = "Copier";
      btn.addEventListener("click", function () {
        const text = pre.querySelector("code") ? pre.querySelector("code").innerText : pre.innerText;
        const done = function () {
          btn.textContent = "Copié ✓";
          setTimeout(function () { btn.textContent = "Copier"; }, 1400);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          const ta = document.createElement("textarea");
          ta.value = text;
          document.body.appendChild(ta);
          ta.select();
          try { document.execCommand("copy"); } catch (e) {}
          document.body.removeChild(ta);
          done();
        }
      });
      pre.appendChild(btn);
    });
  }

  /* -------- Barre de lecture -------- */
  function initScroll() {
    const fill = document.getElementById("scroll-fill");
    if (!fill) return;
    function update() {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      const p = max > 0 ? (h.scrollTop / max) * 100 : 0;
      fill.style.width = p + "%";
    }
    document.addEventListener("scroll", update, { passive: true });
    update();
  }

  /* -------- Initialisation -------- */
  document.addEventListener("DOMContentLoaded", function () {
    initTheme();
    initMenu();
    buildNav();
    buildGrid();
    initSearch();
    initQuiz();
    initComplete();
    initPager();
    initCopy();
    initScroll();
    refreshProgressUI();
  });
})();
