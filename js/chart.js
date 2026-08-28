/*
 * LabTrail chart — a hand-rolled SVG line chart. No libraries.
 *
 * ltRenderChart(container, points, range, marker)
 *   container : DOM element to render into (emptied first)
 *   points    : [{ date: Date, value: Number, drawId, lab }] sorted ascending by date
 *   range     : resolved reference range { low, high } (null = open-ended)
 *   marker    : catalog entry (for unit + precision)
 *
 * Handles: empty data, a single point, all-in-range data, open-ended ranges,
 * degenerate (flat) value series, and multi-year x-axes.
 */

(function () {
  "use strict";

  var DAY = 86400000;
  var W = 720, H = 300;
  var M = { top: 18, right: 22, bottom: 40, left: 56 };
  var IW = W - M.left - M.right;
  var IH = H - M.top - M.bottom;

  var SVG_NS = "http://www.w3.org/2000/svg";

  function el(name, attrs, text) {
    var node = document.createElementNS(SVG_NS, name);
    for (var k in attrs) node.setAttribute(k, attrs[k]);
    if (text != null) node.textContent = text;
    return node;
  }

  function fmtNum(v, decimals) {
    if (!isFinite(v)) return "—";
    var s = v.toFixed(Math.min(decimals != null ? decimals : 2, 4));
    return s.indexOf(".") >= 0 ? s.replace(/\.?0+$/, "") : s;
  }

  var MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  function fmtDate(d) {
    return MONTHS[d.getMonth()] + " " + d.getDate() + ", " + d.getFullYear();
  }

  /* "Nice" y-axis ticks: ~4-6 steps of 1/2/5 × 10^n covering [lo, hi]. */
  function niceTicks(lo, hi) {
    var span = hi - lo;
    if (!(span > 0)) return [lo];
    var raw = span / 4.5;
    var mag = Math.pow(10, Math.floor(Math.log10(raw)));
    var norm = raw / mag;
    var step = (norm < 1.5 ? 1 : norm < 3.5 ? 2 : norm < 7.5 ? 5 : 10) * mag;
    var ticks = [];
    for (var v = Math.ceil(lo / step) * step; v <= hi + step * 1e-6; v += step) {
      ticks.push(Math.round(v / step) * step);
    }
    return ticks;
  }

  /*
   * Time ticks. Picks a month step in {1,2,3,6,12} so tick count stays ≤ 8,
   * then walks month starts. A 12-month step snaps to January so multi-year
   * axes label clean year boundaries.
   */
  function timeTicks(t0, t1) {
    var spanMonths = (t1 - t0) / (DAY * 30.44);
    var steps = [1, 2, 3, 6, 12];
    var step = steps[steps.length - 1];
    for (var i = 0; i < steps.length; i++) {
      if (spanMonths / steps[i] <= 8) { step = steps[i]; break; }
    }
    if (spanMonths / step > 8) step = Math.ceil(spanMonths / 8 / 12) * 12; /* very long spans: multi-year */

    var d0 = new Date(t0);
    var d = new Date(d0.getFullYear(), d0.getMonth(), 1);
    if (step >= 12) d = new Date(d0.getFullYear(), 0, 1);
    else d = new Date(d0.getFullYear(), Math.floor(d0.getMonth() / step) * step, 1);
    if (d.getTime() < t0) d = addMonths(d, step);

    var ticks = [];
    while (d.getTime() <= t1) {
      ticks.push({ t: d.getTime(), d: new Date(d.getTime()) });
      d = addMonths(d, step);
    }
    if (!ticks.length) {
      /* Tiny domain with no month boundary inside: one mid-domain tick. */
      var mid = (t0 + t1) / 2;
      ticks.push({ t: mid, d: new Date(mid) });
    }
    return { ticks: ticks, step: step };
  }

  function addMonths(d, n) {
    return new Date(d.getFullYear(), d.getMonth() + n, 1);
  }

  function tickLabel(tick, step) {
    if (step >= 12) return String(tick.d.getFullYear());
    return MONTHS[tick.d.getMonth()] + " ’" + String(tick.d.getFullYear()).slice(2);
  }

  function ltRenderChart(container, points, range, marker) {
    container.innerHTML = "";

    if (!points.length) {
      var empty = document.createElement("p");
      empty.className = "chart-empty";
      empty.textContent = "No results recorded for this biomarker yet.";
      container.appendChild(empty);
      return;
    }

    /* ---- domains ---- */
    var t0, t1;
    if (points.length === 1) {
      /* Single point: fabricate a ±6 month window so it sits mid-chart. */
      t0 = points[0].date.getTime() - 182 * DAY;
      t1 = points[0].date.getTime() + 182 * DAY;
    } else {
      t0 = points[0].date.getTime();
      t1 = points[points.length - 1].date.getTime();
      var tPad = Math.max((t1 - t0) * 0.04, 14 * DAY);
      t0 -= tPad; t1 += tPad;
    }

    var values = points.map(function (p) { return p.value; });
    var cand = values.slice();
    if (range.low != null) cand.push(range.low);
    if (range.high != null) cand.push(range.high);
    var lo = Math.min.apply(null, cand);
    var hi = Math.max.apply(null, cand);
    if (lo === hi) {                      /* flat series with no distinct range bounds */
      var pad0 = Math.abs(lo) * 0.15 || 1;
      lo -= pad0; hi += pad0;
    } else {
      var pad = (hi - lo) * 0.12;
      var wasNonNeg = lo >= 0;
      lo -= pad; hi += pad;
      if (wasNonNeg && lo < 0) lo = 0;    /* never imply negative lab values */
    }

    var x = function (t) { return M.left + ((t - t0) / (t1 - t0)) * IW; };
    var y = function (v) { return M.top + (1 - (v - lo) / (hi - lo)) * IH; };

    /* ---- svg scaffold ---- */
    var svg = el("svg", {
      viewBox: "0 0 " + W + " " + H,
      class: "trend-svg",
      role: "img",
      "aria-label": marker.name + " over time, " + points.length +
        " result" + (points.length === 1 ? "" : "s") + ". Values in " + marker.unit +
        ". Full data in the table below."
    });

    /* Reference range band (clamped into the plot; open ends run to the edge). */
    var bandTop = range.high != null ? y(range.high) : M.top;
    var bandBot = range.low != null ? y(range.low) : M.top + IH;
    bandTop = Math.max(M.top, Math.min(M.top + IH, bandTop));
    bandBot = Math.max(M.top, Math.min(M.top + IH, bandBot));
    if ((range.low != null || range.high != null) && bandBot > bandTop) {
      svg.appendChild(el("rect", {
        x: M.left, y: bandTop, width: IW, height: bandBot - bandTop,
        class: "range-band"
      }));
    }

    /* Gridlines + y ticks. */
    var yticks = niceTicks(lo, hi);
    yticks.forEach(function (v) {
      var yy = y(v);
      svg.appendChild(el("line", { x1: M.left, x2: M.left + IW, y1: yy, y2: yy, class: "gridline" }));
      svg.appendChild(el("text", { x: M.left - 8, y: yy + 3.5, class: "tick-label", "text-anchor": "end" },
        fmtNum(v, marker.decimals)));
    });

    /* X ticks. */
    var tt = timeTicks(t0, t1);
    tt.ticks.forEach(function (tick) {
      var xx = x(tick.t);
      svg.appendChild(el("line", { x1: xx, x2: xx, y1: M.top + IH, y2: M.top + IH + 5, class: "axisline" }));
      svg.appendChild(el("text", { x: xx, y: M.top + IH + 20, class: "tick-label", "text-anchor": "middle" },
        tickLabel(tick, tt.step)));
    });

    /* Baseline. */
    svg.appendChild(el("line", { x1: M.left, x2: M.left + IW, y1: M.top + IH, y2: M.top + IH, class: "axisline" }));

    /* Range bound edge labels (right side). */
    if (range.high != null && bandTop > M.top + 6 && bandTop < M.top + IH - 6) {
      svg.appendChild(el("text", { x: M.left + IW + 4, y: bandTop + 3.5, class: "band-label" },
        fmtNum(range.high, marker.decimals)));
    }
    if (range.low != null && bandBot > M.top + 6 && bandBot < M.top + IH - 6) {
      svg.appendChild(el("text", { x: M.left + IW + 4, y: bandBot + 3.5, class: "band-label" },
        fmtNum(range.low, marker.decimals)));
    }

    /* Line path. */
    var pts = points.map(function (p) {
      return { px: x(p.date.getTime()), py: y(p.value), p: p, status: ltClassify(p.value, range) };
    });
    if (pts.length > 1) {
      var dAttr = pts.map(function (q, i) {
        return (i === 0 ? "M" : "L") + q.px.toFixed(2) + " " + q.py.toFixed(2);
      }).join(" ");
      svg.appendChild(el("path", { d: dAttr, class: "trend-line" }));
    }

    /* Points: in-range = series blue; out-of-range = status red + H/L letter
       (letter + table row mean the flag is never carried by color alone). */
    pts.forEach(function (q) {
      svg.appendChild(el("circle", {
        cx: q.px, cy: q.py, r: 4.5,
        class: q.status === "in" ? "pt pt-in" : "pt pt-out"
      }));
      if (q.status !== "in") {
        var above = q.status === "high";
        svg.appendChild(el("text", {
          x: q.px, y: above ? q.py - 9 : q.py + 16,
          class: "pt-flag", "text-anchor": "middle"
        }, q.status === "high" ? "H" : "L"));
      }
    });

    /* Direct label on the latest point. */
    var last = pts[pts.length - 1];
    var lastLabelY = last.py - (last.status === "high" ? 20 : 10);
    if (lastLabelY < M.top + 8) lastLabelY = last.py + (last.status === "low" ? 28 : 18);
    svg.appendChild(el("text", {
      x: Math.min(last.px, M.left + IW - 4), y: lastLabelY,
      class: "pt-label", "text-anchor": last.px > M.left + IW - 40 ? "end" : "middle"
    }, fmtNum(last.p.value, marker.decimals)));

    container.appendChild(svg);

    /* ---- hover layer: nearest-point tooltip ---- */
    var tip = document.createElement("div");
    tip.className = "chart-tip";
    tip.setAttribute("aria-hidden", "true");
    container.appendChild(tip);

    var hoverDot = el("circle", { r: 7.5, class: "pt-hover", style: "display:none" });
    svg.appendChild(hoverDot);

    function toSvgX(evt) {
      var rect = svg.getBoundingClientRect();
      return (evt.clientX - rect.left) * (W / rect.width);
    }

    function nearest(sx) {
      var best = null, bd = Infinity;
      pts.forEach(function (q) {
        var d = Math.abs(q.px - sx);
        if (d < bd) { bd = d; best = q; }
      });
      return best;
    }

    function showTip(q) {
      var statusText = q.status === "in" ? "In range" : (q.status === "high" ? "Above range" : "Below range");
      tip.innerHTML =
        "<strong>" + fmtNum(q.p.value, marker.decimals) + " " + marker.unit + "</strong>" +
        "<span>" + fmtDate(q.p.date) + (q.p.lab ? " · " + q.p.lab : "") + "</span>" +
        "<span class='tip-status tip-" + q.status + "'>" + statusText + "</span>";
      tip.style.display = "block";
      var rect = svg.getBoundingClientRect();
      var px = q.px * (rect.width / W);
      var py = q.py * (rect.height / H);
      var left = Math.max(4, Math.min(px - tip.offsetWidth / 2, rect.width - tip.offsetWidth - 4));
      var top = py - tip.offsetHeight - 14;
      if (top < 0) top = py + 14;
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      hoverDot.setAttribute("cx", q.px);
      hoverDot.setAttribute("cy", q.py);
      hoverDot.style.display = "";
    }

    function hideTip() {
      tip.style.display = "none";
      hoverDot.style.display = "none";
    }

    svg.addEventListener("mousemove", function (evt) {
      var q = nearest(toSvgX(evt));
      if (q) showTip(q);
    });
    svg.addEventListener("mouseleave", hideTip);
    svg.addEventListener("touchstart", function (evt) {
      if (evt.touches.length) {
        var q = nearest(toSvgX(evt.touches[0]));
        if (q) showTip(q);
      }
    }, { passive: true });
    hideTip();
  }

  window.ltRenderChart = ltRenderChart;
})();
