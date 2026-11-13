/* Content loader for the hosted portfolio (Decap CMS edition).
   The page ships with the full v3 copy baked in as fallback, so it renders
   even opened as a plain file. When served over HTTP(S), it fetches the
   editable JSON in /content (the files Decap CMS edits) and re-renders the
   sections from them, so a save in /admin changes the live site.
   The brief form is wired to Web3Forms: it POSTs to
   https://api.web3forms.com/submit (access key + subject + honeypot are
   hidden fields in index.html, and the submit handler there does a fetch
   POST with the mapped field names). The copy-brief fallback is kept. */
(function () {
  function get(path) {
    return fetch(path, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error(path + " " + r.status);
      return r.json();
    });
  }
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function activeFilter() {
    var chip = document.querySelector('.chip[aria-pressed="true"]');
    return chip ? chip.getAttribute("data-filter") : "all";
  }

  /* --- Projects (replaces PROJECTS, re-renders the grid) --- */
  get("content/projects.json").then(function (data) {
    var list = (data.projects || []).slice().sort(function (a, b) {
      return (a.order || 0) - (b.order || 0);
    });
    if (!list.length) return;
    PROJECTS = list;
    renderProjects(activeFilter());
  }).catch(function () { /* keep the baked-in fallback */ });

  /* --- Site text: hero, stats, process, about, closing --- */
  get("content/site.json").then(function (s) {
    var setText = function (id, v) { var el = document.getElementById(id); if (el && v) el.textContent = v; };
    var avail = document.getElementById("siteAvailability");
    if (avail && s.availability) { avail.childNodes.forEach(function (n) { if (n.nodeType === 3) n.nodeValue = " " + s.availability; }); }
    setText("siteEyebrow", s.eyebrow);
    setText("siteHeroSub", s.hero_sub);
    setText("siteLede", s.lede);
    setText("workIntro", s.work_intro);
    setText("servicesIntro", s.services_intro);
    setText("closingTitle", s.closing_title);
    setText("closingText", s.closing_text);
    setText("formIntro", s.form_intro);
    if (s.tools) {
      var tools = document.querySelector(".tools");
      if (tools) tools.innerHTML = "<span>Tools</span>" + s.tools.map(function (t) { return '<span class="tool">' + esc(t) + "</span>"; }).join("");
    }
    if (s.stats) {
      var row = document.getElementById("statsRow");
      if (row) row.innerHTML = s.stats.map(function (st) {
        var b = st.suffix ? esc(st.value) + "<em>" + esc(st.suffix) + "</em>" : esc(st.value);
        return '<div class="stat"><b>' + b + "</b><span>" + esc(st.label) + "</span></div>";
      }).join("");
    }
    if (s.process) {
      var steps = document.getElementById("processSteps");
      if (steps) steps.innerHTML = s.process.map(function (st, i) {
        return '<div class="step"><b><i>' + String(i + 1).padStart(2, "0") + "</i>" + esc(st.title) + "</b><p>" + esc(st.text) + "</p></div>";
      }).join("");
    }
    if (s.about_paragraphs) {
      var ps = document.querySelectorAll(".about-card p");
      s.about_paragraphs.forEach(function (t, i) { if (ps[i]) ps[i].textContent = t; });
    }
    if (s.focus_areas) {
      var fs = document.querySelectorAll(".focus-strip > div");
      s.focus_areas.forEach(function (t, i) { if (fs[i]) { var b = fs[i].querySelector("b"); if (b) b.textContent = t; } });
    }
    if (s.trust) {
      var tl = document.getElementById("trustList");
      if (tl) tl.innerHTML = s.trust.map(function (t) {
        return "<li><b>" + esc(t.title) + "</b><span>" + esc(t.text) + "</span></li>";
      }).join("");
    }
  }).catch(function () {});

  /* --- Services + prices --- */
  get("content/services.json").then(function (data) {
    var grid = document.getElementById("servicesGrid");
    var list = data.services || [];
    if (!grid || !list.length) return;
    grid.innerHTML = list.map(function (sv, i) {
      var price = sv.price ? esc(sv.price) : "Price on enquiry";
      var foot = sv.best_for
        ? 'Best for: <span>' + esc(sv.best_for) + "</span>"
        : (sv.price_note ? esc(sv.price_note) : "");
      return '<article class="svc"><span class="num">' + String(i + 1).padStart(2, "0") + "</span><h3>" + esc(sv.name) + "</h3><p>" + esc(sv.description) + "</p><ul>" +
        (sv.deliverables || []).map(function (d) { return "<li>" + esc(d) + "</li>"; }).join("") +
        '</ul><div class="price">' + price + '</div><div class="foot">' + foot + "</div></article>";
    }).join("");
  }).catch(function () {});

  /* --- Client websites --- */
  get("content/clients.json").then(function (data) {
    var grid = document.getElementById("clientsGrid");
    var list = data.clients || [];
    if (!grid || !list.length) return;
    grid.innerHTML = list.map(function (c) {
      if (c.status === "Empty") {
        return '<article class="slot"><div class="slot-visual" aria-hidden="true"></div><h4>' + esc(c.name) + "</h4><p>" + esc(c.blurb) + "</p><ul>" +
          (c.details || []).map(function (d) { return "<li><b>" + esc(d.label) + ":</b> " + esc(d.text) + "</li>"; }).join("") + "</ul></article>";
      }
      var cls = c.status === "Live" ? "live" : "progress";
      return '<article class="slot real"><span class="slot-status ' + cls + '"><span class="dot"></span> ' + esc(c.status) + '</span><span class="slot-org">' + esc(c.org) + "</span>" +
        "<h4>" + esc(c.name) + "</h4><p>" + esc(c.blurb) + "</p><ul>" +
        (c.details || []).map(function (d) { return "<li><b>" + esc(d.label) + ":</b> " + esc(d.text) + "</li>"; }).join("") +
        "</ul>" + (c.link ? '<a class="slot-link" href="' + esc(c.link) + '" target="_blank" rel="noopener noreferrer">' + esc(c.link_text || "Visit site →") + "</a>" : "") +
        "</article>";
    }).join("");
  }).catch(function () {});

  /* --- FAQ --- */
  get("content/faq.json").then(function (data) {
    var faq = document.getElementById("faqList");
    var list = data.faqs || [];
    if (!faq || !list.length) return;
    faq.innerHTML = list.map(function (f) {
      return "<details><summary>" + esc(f.question) + "</summary><p>" + esc(f.answer) + "</p></details>";
    }).join("");
  }).catch(function () {});
})();
