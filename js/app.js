/*
 * LabTrail app — storage, views, and glue. No frameworks, no network.
 * Everything lives in localStorage under one key; export/import is plain JSON.
 */

(function () {
  "use strict";

  /* ============================== storage ============================== */

  var STORE_KEY = "labtrail.v1";

  function blankState() {
    return { version: 1, profile: { sex: "" }, draws: [] };
  }

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return blankState();
      var s = JSON.parse(raw);
      if (!s || !Array.isArray(s.draws)) return blankState();
      if (!s.profile) s.profile = { sex: "" };
      return s;
    } catch (e) {
      console.warn("LabTrail: could not read saved data", e);
      return blankState();
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(state));
    } catch (e) {
      alert("Could not save to this browser's local storage: " + e.message);
    }
  }

  var state = loadState();

  /* ============================== helpers ============================== */

  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  function h(tag, attrs, children) {
    var node = document.createElement(tag);
    if (attrs) {
      for (var k in attrs) {
        if (k === "class") node.className = attrs[k];
        else if (k === "text") node.textContent = attrs[k];
        else if (k === "html") node.innerHTML = attrs[k];
        else if (k.slice(0, 2) === "on") node.addEventListener(k.slice(2), attrs[k]);
        else node.setAttribute(k, attrs[k]);
      }
    }
    (children || []).forEach(function (c) { if (c) node.appendChild(c); });
    return node;
  }

  function parseISO(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    return new Date(+m[1], +m[2] - 1, +m[3]);   /* local time, avoids TZ off-by-one */
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmtISO(s) {
    var d = parseISO(s);
    return d ? MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear() : s;
  }

  function fmtVal(v, decimals) {
    if (v == null || !isFinite(v)) return "—";
    var s = v.toFixed(Math.min(decimals != null ? decimals : 2, 4));
    return s.indexOf(".") >= 0 ? s.replace(/\.?0+$/, "") : s;
  }

  function sortedDraws() {
    return state.draws.slice().sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; });
  }

  /* All results for one marker, chronological: [{date:Date, iso, value, drawId, lab}] */
  function seriesFor(markerId) {
    var out = [];
    sortedDraws().forEach(function (d) {
      var v = d.results ? d.results[markerId] : undefined;
      if (typeof v === "number" && isFinite(v)) {
        out.push({ date: parseISO(d.date), iso: d.date, value: v, drawId: d.id, lab: d.lab || "" });
      }
    });
    return out;
  }

  function rangeFor(marker) { return ltRangeFor(marker, state.profile.sex); }

  function statusBadge(status) {
    var txt = status === "in" ? "In range" : status === "high" ? "High" : "Low";
    return h("span", { class: "badge badge-" + status, text: txt });
  }

  function uid() {
    return "d-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 7);
  }

  /* ============================== tabs ============================== */

  var VIEWS = ["dashboard", "add", "trends", "data"];
  var currentView = "dashboard";

  function showView(name) {
    currentView = name;
    VIEWS.forEach(function (v) {
      $("#view-" + v).hidden = v !== name;
      var tab = $("#tab-" + v);
      tab.classList.toggle("active", v === name);
      tab.setAttribute("aria-selected", v === name ? "true" : "false");
    });
    if (name === "dashboard") renderDashboard();
    if (name === "trends") renderTrends();
    if (name === "data") renderDataView();
    window.scrollTo(0, 0);
  }

  /* ============================== dashboard ============================== */

  function renderDashboard() {
    var root = $("#view-dashboard");
    root.innerHTML = "";

    if (!state.draws.length) {
      root.appendChild(h("div", { class: "empty-hero" }, [
        h("h2", { text: "Your labs, on your machine." }),
        h("p", { html: "LabTrail keeps every value in <strong>this browser's local storage</strong> — nothing is uploaded, ever. Enter results from your lab reports, watch trends across years, and export a JSON backup whenever you like." }),
        h("div", { class: "hero-actions" }, [
          h("button", { class: "btn btn-primary", text: "Enter your first results", onclick: function () { showView("add"); } }),
          h("button", { class: "btn", text: "Load demo data (fictional)", onclick: loadDemo })
        ])
      ]));
      return;
    }

    var draws = sortedDraws();
    var latestDraw = draws[draws.length - 1];

    /* -- header row: latest draw + flags summary -- */
    var flags = [];
    LT_CATALOG.forEach(function (m) {
      var s = seriesFor(m.id);
      if (!s.length) return;
      var lastPt = s[s.length - 1];
      var st = ltClassify(lastPt.value, rangeFor(m));
      if (st !== "in") flags.push({ marker: m, pt: lastPt, status: st });
    });

    root.appendChild(h("div", { class: "dash-head" }, [
      h("div", {}, [
        h("h2", { text: "Latest snapshot" }),
        h("p", { class: "subtle", text: "Most recent draw: " + fmtISO(latestDraw.date) + (latestDraw.lab ? " · " + latestDraw.lab : "") + " · " + draws.length + " draws on record" })
      ]),
      h("div", { class: "flag-summary " + (flags.length ? "has-flags" : ""), html: flags.length
        ? "<strong>" + flags.length + "</strong> value" + (flags.length === 1 ? "" : "s") + " outside typical range"
        : "All latest values within typical ranges" })
    ]));

    /* -- biggest movers -- */
    var movers = [];
    LT_CATALOG.forEach(function (m) {
      var s = seriesFor(m.id);
      if (s.length < 2) return;
      var a = s[s.length - 2], b = s[s.length - 1];
      if (a.value === 0) return;
      var pct = ((b.value - a.value) / Math.abs(a.value)) * 100;
      movers.push({ marker: m, a: a, b: b, pct: pct });
    });
    movers.sort(function (x, y) { return Math.abs(y.pct) - Math.abs(x.pct); });
    movers = movers.slice(0, 5).filter(function (mv) { return Math.abs(mv.pct) >= 0.5; });

    if (movers.length) {
      var moverList = h("ul", { class: "movers" });
      movers.forEach(function (mv) {
        var dir = mv.pct > 0 ? "▲" : "▼";
        var li = h("li", { onclick: function () { openTrend(mv.marker.id); },
                           tabindex: "0", role: "button",
                           "aria-label": mv.marker.name + " changed " + mv.pct.toFixed(0) + " percent" }, [
          h("span", { class: "mover-name", text: mv.marker.name }),
          h("span", { class: "mover-delta " + (mv.pct > 0 ? "up" : "down"),
                      text: dir + " " + Math.abs(mv.pct).toFixed(mv.pct >= 10 ? 0 : 1) + "%" }),
          h("span", { class: "mover-vals subtle",
                      text: fmtVal(mv.a.value, mv.marker.decimals) + " → " + fmtVal(mv.b.value, mv.marker.decimals) + " " + mv.marker.unit })
        ]);
        li.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") openTrend(mv.marker.id); });
        moverList.appendChild(li);
      });
      root.appendChild(h("section", { class: "card" }, [
        h("h3", { text: "Biggest movers since last draw" }),
        h("p", { class: "subtle", text: "Largest % change between each biomarker's two most recent results." }),
        moverList
      ]));
    }

    /* -- panels grid -- */
    LT_PANELS.forEach(function (panel) {
      var cards = [];
      LT_CATALOG.forEach(function (m) {
        if (m.panel !== panel.id) return;
        var s = seriesFor(m.id);
        if (!s.length) return;
        var lastPt = s[s.length - 1];
        var range = rangeFor(m);
        var st = ltClassify(lastPt.value, range);
        var prev = s.length > 1 ? s[s.length - 2] : null;
        var deltaTxt = "";
        if (prev) {
          var diff = lastPt.value - prev.value;
          deltaTxt = (diff >= 0 ? "+" : "−") + fmtVal(Math.abs(diff), m.decimals) + " vs " + fmtISO(prev.iso);
        }
        var card = h("button", { class: "bio-card status-" + st, onclick: function () { openTrend(m.id); },
                                 "aria-label": m.name + ": " + fmtVal(lastPt.value, m.decimals) + " " + m.unit }, [
          h("span", { class: "bio-name", text: m.name }),
          h("span", { class: "bio-value" }, [
            h("strong", { text: fmtVal(lastPt.value, m.decimals) }),
            h("span", { class: "bio-unit", text: " " + m.unit })
          ]),
          h("span", { class: "bio-meta" }, [
            statusBadge(st),
            h("span", { class: "subtle", text: fmtISO(lastPt.iso) })
          ]),
          deltaTxt ? h("span", { class: "bio-delta subtle", text: deltaTxt }) : null
        ]);
        cards.push(card);
      });
      if (cards.length) {
        root.appendChild(h("section", { class: "panel-block" }, [
          h("h3", { class: "panel-title", text: panel.name }),
          h("div", { class: "bio-grid" }, cards)
        ]));
      }
    });
  }

  /* ============================== add / edit form ============================== */

  var editingId = null;

  function buildForm() {
    var root = $("#draw-fields");
    root.innerHTML = "";
    LT_PANELS.forEach(function (panel) {
      var rows = LT_CATALOG.filter(function (m) { return m.panel === panel.id; }).map(function (m) {
        var range = rangeFor(m);
        var rangeTxt = ltRangeText(range, "") +
          (range.sexSpecific ? (range.combined ? " (sex-specific — set sex under Data)" : " (" + state.profile.sex + ")") : "");
        return h("label", { class: "field-row", for: "in-" + m.id }, [
          h("span", { class: "field-name", text: m.name, title: m.desc }),
          h("input", { type: "number", step: "any", inputmode: "decimal", id: "in-" + m.id,
                       "data-marker": m.id, autocomplete: "off" }),
          h("span", { class: "field-unit", text: m.unit }),
          h("span", { class: "field-range subtle", text: rangeTxt })
        ]);
      });
      root.appendChild(h("details", { class: "panel-details", open: "" }, [
        h("summary", { text: panel.name }),
        h("div", { class: "field-grid" }, rows)
      ]));
    });
  }

  function clearForm() {
    editingId = null;
    $("#draw-date").value = "";
    $("#draw-lab").value = "";
    $("#draw-notes").value = "";
    $$("#draw-fields input[data-marker]").forEach(function (inp) { inp.value = ""; });
    $("#form-title").textContent = "Enter a lab draw";
    $("#save-draw").textContent = "Save draw";
    $("#cancel-edit").hidden = true;
  }

  function editDraw(id) {
    var d = state.draws.find(function (x) { return x.id === id; });
    if (!d) return;
    editingId = id;
    showView("add");
    $("#draw-date").value = d.date;
    $("#draw-lab").value = d.lab || "";
    $("#draw-notes").value = d.notes || "";
    $$("#draw-fields input[data-marker]").forEach(function (inp) {
      var v = d.results ? d.results[inp.dataset.marker] : undefined;
      inp.value = typeof v === "number" ? String(v) : "";
    });
    $("#form-title").textContent = "Edit draw — " + fmtISO(d.date);
    $("#save-draw").textContent = "Save changes";
    $("#cancel-edit").hidden = false;
  }

  function submitDraw(e) {
    e.preventDefault();
    var date = $("#draw-date").value;
    if (!parseISO(date)) { alert("Please pick the draw date."); $("#draw-date").focus(); return; }

    var results = {};
    var count = 0;
    $$("#draw-fields input[data-marker]").forEach(function (inp) {
      if (inp.value.trim() === "") return;
      var v = parseFloat(inp.value);
      if (isFinite(v)) { results[inp.dataset.marker] = v; count++; }
    });
    if (!count) { alert("Enter at least one result value."); return; }

    var draw = {
      id: editingId || uid(),
      date: date,
      lab: $("#draw-lab").value.trim(),
      notes: $("#draw-notes").value.trim(),
      results: results
    };
    if (editingId) {
      var idx = state.draws.findIndex(function (x) { return x.id === editingId; });
      if (idx >= 0) state.draws[idx] = draw; else state.draws.push(draw);
    } else {
      state.draws.push(draw);
    }
    saveState();
    clearForm();
    showView("dashboard");
  }

  /* ============================== trends ============================== */

  var trendMarkerId = null;

  function openTrend(markerId) {
    trendMarkerId = markerId;
    showView("trends");
  }

  function renderTrends() {
    var select = $("#marker-select");
    if (!select.options.length) {
      LT_PANELS.forEach(function (panel) {
        var group = h("optgroup", { label: panel.name });
        LT_CATALOG.forEach(function (m) {
          if (m.panel === panel.id) group.appendChild(h("option", { value: m.id, text: m.name }));
        });
        select.appendChild(group);
      });
    }
    if (!trendMarkerId) {
      /* Default to the first marker that actually has data. */
      var withData = LT_CATALOG.find(function (m) { return seriesFor(m.id).length; });
      trendMarkerId = (withData || LT_CATALOG[0]).id;
    }
    select.value = trendMarkerId;
    drawTrend();
  }

  function drawTrend() {
    var marker = LT_BY_ID[trendMarkerId];
    var range = rangeFor(marker);
    var series = seriesFor(marker.id);

    $("#trend-title").textContent = marker.name;
    $("#trend-desc").textContent = marker.desc;

    var rangeBits = "Typical adult reference range: " + ltRangeText(range, marker.unit);
    if (range.sexSpecific && range.combined) rangeBits += " (combined male + female span — set sex under the Data tab for a tighter range)";
    else if (range.sexSpecific) rangeBits += " (" + state.profile.sex + ")";
    if (marker.rangeNote) rangeBits += ". " + marker.rangeNote;
    $("#trend-range").textContent = rangeBits + ". Labs vary — compare with the range on your own report.";

    ltRenderChart($("#trend-chart"), series.map(function (p) {
      return { date: p.date, value: p.value, drawId: p.drawId, lab: p.lab };
    }), range, marker);

    /* Data table (also the accessibility fallback for the chart). */
    var tbl = $("#trend-table");
    tbl.innerHTML = "";
    if (series.length) {
      var thead = h("thead", {}, [h("tr", {}, [
        h("th", { text: "Date" }), h("th", { text: "Value (" + marker.unit + ")" }),
        h("th", { text: "Status" }), h("th", { text: "Lab" })
      ])]);
      var tbody = h("tbody");
      series.slice().reverse().forEach(function (p) {
        var st = ltClassify(p.value, range);
        tbody.appendChild(h("tr", {}, [
          h("td", { text: fmtISO(p.iso) }),
          h("td", { class: "num", text: fmtVal(p.value, marker.decimals) }),
          h("td", {}, [statusBadge(st)]),
          h("td", { class: "subtle", text: p.lab || "—" })
        ]));
      });
      tbl.appendChild(thead); tbl.appendChild(tbody);
    }
  }

  /* ============================== data view ============================== */

  function renderDataView() {
    $("#profile-sex").value = state.profile.sex || "";

    var list = $("#draw-list");
    list.innerHTML = "";
    var draws = sortedDraws().reverse();
    if (!draws.length) {
      list.appendChild(h("p", { class: "subtle", text: "No draws recorded yet." }));
      return;
    }
    draws.forEach(function (d) {
      var n = d.results ? Object.keys(d.results).length : 0;
      list.appendChild(h("div", { class: "draw-row" }, [
        h("div", { class: "draw-info" }, [
          h("strong", { text: fmtISO(d.date) }),
          h("span", { class: "subtle", text: (d.lab ? d.lab + " · " : "") + n + " result" + (n === 1 ? "" : "s") + (d.notes ? " · " + d.notes : "") })
        ]),
        h("div", { class: "draw-actions" }, [
          h("button", { class: "btn btn-small", text: "Edit", onclick: function () { editDraw(d.id); } }),
          h("button", { class: "btn btn-small btn-danger", text: "Delete", onclick: function () {
            if (confirm("Delete the draw from " + fmtISO(d.date) + "? This cannot be undone.")) {
              state.draws = state.draws.filter(function (x) { return x.id !== d.id; });
              saveState(); renderDataView();
            }
          } })
        ])
      ]));
    });
  }

  function exportJSON() {
    var blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url;
    a.download = "labtrail-backup-" + new Date().toISOString().slice(0, 10) + ".json";
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  }

  function importJSON(file) {
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var incoming = JSON.parse(reader.result);
        if (!incoming || !Array.isArray(incoming.draws)) throw new Error("no draws array");
        var ok = !state.draws.length ||
          confirm("Importing replaces your current " + state.draws.length + " draw(s) with the " +
                  incoming.draws.length + " draw(s) in this file. Continue?");
        if (!ok) return;
        state = {
          version: 1,
          profile: incoming.profile && typeof incoming.profile === "object" ? incoming.profile : { sex: "" },
          draws: incoming.draws.filter(function (d) {
            return d && typeof d.date === "string" && parseISO(d.date) && d.results && typeof d.results === "object";
          }).map(function (d) {
            return { id: typeof d.id === "string" ? d.id : uid(), date: d.date,
                     lab: typeof d.lab === "string" ? d.lab : "",
                     notes: typeof d.notes === "string" ? d.notes : "",
                     results: d.results };
          })
        };
        saveState();
        buildForm();
        renderDataView();
        alert("Imported " + state.draws.length + " draw(s).");
      } catch (e) {
        alert("That file doesn't look like a LabTrail backup (" + e.message + ").");
      }
    };
    reader.readAsText(file);
  }

  function loadDemo() {
    var ok = !state.draws.length ||
      confirm("Loading demo data replaces your current " + state.draws.length + " draw(s). Continue?");
    if (!ok) return;
    state = JSON.parse(JSON.stringify(LT_DEMO));
    saveState();
    buildForm();
    trendMarkerId = "ldl";
    showView("dashboard");
  }

  function clearAll() {
    if (!confirm("Erase ALL LabTrail data from this browser? Export a backup first if you want to keep it.")) return;
    if (!confirm("Really erase everything? This cannot be undone.")) return;
    state = blankState();
    saveState();
    buildForm();
    showView("dashboard");
  }

  /* ============================== print summary ============================== */

  function buildPrintReport() {
    var root = $("#print-report");
    root.innerHTML = "";
    var draws = sortedDraws();

    root.appendChild(h("header", { class: "pr-head" }, [
      h("h1", { text: "LabTrail — lab history summary" }),
      h("p", { text: "Generated " + new Date().toLocaleDateString() + " · " + draws.length + " draws" +
        (draws.length ? " · " + fmtISO(draws[0].date) + " to " + fmtISO(draws[draws.length - 1].date) : "") })
    ]));
    root.appendChild(h("p", { class: "pr-disclaimer",
      text: "Personal records entered by hand — verify against original lab reports. Reference ranges shown are typical adult ranges; individual labs use their own intervals. This document is not medical advice." }));

    LT_PANELS.forEach(function (panel) {
      var rows = [];
      LT_CATALOG.forEach(function (m) {
        if (m.panel !== panel.id) return;
        var s = seriesFor(m.id);
        if (!s.length) return;
        var range = rangeFor(m);
        var lastPt = s[s.length - 1];
        var prev = s.length > 1 ? s[s.length - 2] : null;
        var st = ltClassify(lastPt.value, range);
        rows.push(h("tr", { class: st !== "in" ? "pr-flagged" : "" }, [
          h("td", { text: m.name }),
          h("td", { class: "num", text: fmtVal(lastPt.value, m.decimals) + " " + m.unit }),
          h("td", { text: fmtISO(lastPt.iso) }),
          h("td", { text: st === "in" ? "In range" : st === "high" ? "HIGH" : "LOW" }),
          h("td", { class: "num", text: prev ? fmtVal(prev.value, m.decimals) + " (" + fmtISO(prev.iso) + ")" : "—" }),
          h("td", { text: ltRangeText(range, m.unit) + (range.combined ? " *" : "") })
        ]));
      });
      if (rows.length) {
        root.appendChild(h("section", {}, [
          h("h2", { text: panel.name }),
          h("table", { class: "pr-table" }, [
            h("thead", {}, [h("tr", {}, [
              h("th", { text: "Biomarker" }), h("th", { text: "Latest" }), h("th", { text: "Date" }),
              h("th", { text: "Status" }), h("th", { text: "Previous" }), h("th", { text: "Typical range" })
            ])]),
            h("tbody", {}, rows)
          ])
        ]));
      }
    });
    root.appendChild(h("p", { class: "pr-foot subtle",
      text: "* combined male + female span (sex not set in LabTrail profile). Made with LabTrail — free, open-source, local-only lab tracking." }));
  }

  /* ============================== wiring ============================== */

  document.addEventListener("DOMContentLoaded", function () {
    buildForm();

    VIEWS.forEach(function (v) {
      $("#tab-" + v).addEventListener("click", function () { showView(v); });
    });

    $("#draw-form").addEventListener("submit", submitDraw);
    $("#cancel-edit").addEventListener("click", function (e) { e.preventDefault(); clearForm(); });

    $("#marker-select").addEventListener("change", function () {
      trendMarkerId = this.value;
      drawTrend();
    });

    $("#btn-export").addEventListener("click", exportJSON);
    $("#file-import").addEventListener("change", function () {
      if (this.files && this.files[0]) importJSON(this.files[0]);
      this.value = "";
    });
    $("#btn-demo").addEventListener("click", loadDemo);
    $("#btn-clear").addEventListener("click", clearAll);
    $("#btn-print").addEventListener("click", function () {
      buildPrintReport();
      window.print();
    });
    window.addEventListener("beforeprint", buildPrintReport);

    $("#profile-sex").addEventListener("change", function () {
      state.profile.sex = this.value;
      saveState();
      buildForm();           /* range hints in the form change with sex */
    });

    showView("dashboard");
  });
})();
