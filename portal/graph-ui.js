// The site's copy of proto/graph/ui.js (tools/graph.py copies it to site2026/portal/graph-ui.js), plus the home link
// and the panel's links to each school's report, map and portal list and each player's position list.
// Shared by the four GRAPH.md prototypes: the filter bar (D1/D2/D3, positions), the three searches (school, player,
// position), the details panel, colors, and the filtered data. Each prototype gives draw(view) and focus(target).
(function () {
  "use strict";
  var COLORS = { D1: "#2a78d6", D2: "#e8590c", D3: "#2f9e44", portal: "#9ca3af" };
  var POS = { S: "S", OH: "OH", HIT: "OH", RS: "OPP", OPP: "OPP", MB: "MB", MH: "MB", L: "L", DS: "L" };
  var POS_ALL = ["S", "OH", "OPP", "MB", "L", "Other"];

  function groups(pos) {
    var g = {};
    String(pos || "").split("/").forEach(function (p) { g[POS[p.trim().toUpperCase()] || "Other"] = 1; });
    var out = POS_ALL.filter(function (k) { return g[k]; });
    if (out.length > 1) out = out.filter(function (k) { return k !== "Other"; });   // "L/DS/Beach" is a libero
    return out.length ? out : ["Other"];
  }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }

  var CSS = "\
  body{margin:0;font:14px/1.4 -apple-system,BlinkMacSystemFont,'Work Sans',sans-serif;background:#0d0d0f;color:#eee;overflow:hidden}\
  #bar{position:fixed;top:0;left:0;right:0;z-index:5;display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;padding:8px 12px;background:rgba(20,20,24,.92);border-bottom:1px solid #333}\
  #bar h1{font-size:15px;margin:0 8px 0 0;font-weight:600}\
  #bar label{white-space:nowrap;cursor:pointer}\
  #bar input[type=search]{background:#1c1c21;border:1px solid #444;color:#eee;border-radius:999px;padding:4px 10px;width:150px}\
  #bar .chip{border:1px solid #444;border-radius:999px;padding:2px 9px;cursor:pointer;user-select:none}\
  #bar .chip.on{background:#2a78d6;border-color:#2a78d6;color:#fff}\
  .sw{display:inline-block;width:10px;height:10px;border-radius:50%;margin:0 4px 0 2px;vertical-align:-1px}\
  #slist{position:fixed;z-index:9;width:340px;max-height:60vh;overflow:auto;background:#1c1c21;border:1px solid #444;border-radius:8px;padding:4px 0;display:none;box-shadow:0 6px 18px rgba(0,0,0,.5)}\
  #slist .hd{padding:3px 10px;color:#999;font-size:12px}\
  #slist .it{padding:3px 10px;cursor:pointer;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}\
  #slist .it.on,#slist .it:hover{background:#2a3446} #slist .it .muted{margin-left:6px} #slist .it.off{color:#888}\
  #panel{position:fixed;right:10px;top:64px;width:280px;max-height:70vh;overflow:auto;z-index:5;background:rgba(20,20,24,.95);border:1px solid #333;border-radius:8px;padding:10px 12px;display:none}\
  #bar h1 a.home{color:#9cc4ff;text-decoration:none;margin-right:2px}\
  #panel a{color:#9cc4ff} #panel .lk{margin:4px 0 2px;font-size:13px} #panel .lk a{margin-right:10px} #panel li a{font-size:12px}\
  #panel h3{margin:0 0 4px;font-size:15px} #panel .x{float:right;cursor:pointer;color:#999}\
  #panel ul{margin:4px 0;padding-left:18px} .muted{color:#999;font-size:12px}\
  #note{position:fixed;left:10px;bottom:8px;z-index:5;color:#999;font-size:12px;max-width:60vw}\
  #graph{position:fixed;inset:0}";

  function init(opt) {
    var D = window.GRAPH_SAMPLE;
    var byId = {}; D.nodes.forEach(function (n) { byId[n.id] = n; });
    D.links.forEach(function (l, i) { l.id = "p" + i; l.groups = groups(l.pos); });
    // schools with no move in the data (the full sample lists every Massey team): hidden unless the box is ticked
    var moved = {}; D.links.forEach(function (l) { moved[l.source] = 1; if (l.target) moved[l.target] = 1; });
    var nIdle = D.nodes.filter(function (n) { return !moved[n.id]; }).length;
    var st = document.createElement("style"); st.textContent = CSS; document.head.appendChild(st);
    var bar = document.createElement("div"); bar.id = "bar";
    bar.innerHTML = '<h1>' + (opt.home ? '<a class="home" href="' + esc(opt.home) + '" title="00 Home">←</a> ' : "") + esc(opt.title) + '</h1>' +
      ["D1", "D2", "D3"].map(function (d) { return '<label><input type="checkbox" data-div="' + d + '" checked><span class="sw" style="background:' + COLORS[d] + '"></span>' + d + "</label>"; }).join("") +
      '<input type="search" id="q-school" placeholder="School…" autocomplete="off">' +
      '<input type="search" id="q-player" placeholder="Player…" list="players">' +
      '<span>Position:</span>' + POS_ALL.map(function (p) { return '<span class="chip on" data-pos="' + p + '">' + p + "</span>"; }).join("") +
      // M: a "transferring" box beside it (committed players), so the commits can be turned off to see who is left
      (opt.commitsBox ? '<label><input type="checkbox" id="show-commits" checked> transferring</label>' : "") +
      '<label><input type="checkbox" id="show-portal" checked> still in portal</label>' +
      (nIdle ? '<label><input type="checkbox" id="show-moved" checked> schools with transfers (' + (D.nodes.length - nIdle) + ")</label>" +
               '<label><input type="checkbox" id="show-idle"> schools with no transfers (' + nIdle + ")</label>" : "") +
      '<datalist id="players">' + D.links.map(function (l) { return '<option value="' + esc(l.player) + '">'; }).join("") + "</datalist>";
    document.body.appendChild(bar);
    var panel = document.createElement("div"); panel.id = "panel"; document.body.appendChild(panel);
    var note = document.createElement("div"); note.id = "note"; note.innerHTML = opt.note || ""; document.body.appendChild(note);

    var state = { divs: { D1: 1, D2: 1, D3: 1 }, pos: {}, portal: true, commits: true, moved: true, idle: false, school: "", player: "" };
    POS_ALL.forEach(function (p) { state.pos[p] = 1; });

    // a school matches when every typed word is in its short (Massey) name or its full name: "ful" and
    // "cal state fullerton" both find CS Fullerton
    function hay(n) { return (n.name + " " + (n.full || "")).toLowerCase(); }
    function schoolMatch(n, q) {
      var h = hay(n);
      return q.split(/\s+/).every(function (w) { return !w || h.indexOf(w) >= 0; });
    }
    function view() {
      var links = D.links.filter(function (l) {
        if (!state.portal && !l.target) return false;
        if (!state.commits && l.target) return false;
        if (!state.moved) return false;   // every edge has a school with transfers at its end
        if (!l.groups.some(function (g) { return state.pos[g]; })) return false;
        var a = byId[l.source], b = l.target ? byId[l.target] : null;
        return state.divs[a.div] && (!b || state.divs[b.div]);
      });
      var used = {}; links.forEach(function (l) { used[l.source] = 1; if (l.target) used[l.target] = 1; });
      // a school with transfers shows with a visible edge; one with none only with its box ticked (in the full sample).
      // The samples without such schools keep the old rule: every school in the checked divisions when no edge is left
      var nodes = D.nodes.filter(function (n) {
        if (used[n.id]) return true;
        if (!state.divs[n.div]) return false;
        return nIdle ? state.idle && !moved[n.id] : !links.length;
      });
      var hiN = {}, hiL = {};
      var qs = state.school.toLowerCase(), qp = state.player.toLowerCase();
      // an exact name (as the suggestions fill in, case ignored) matches only that school: "Alabama" isn't also
      // North Alabama, Alabama St...; anything else matches every name containing it, while typing
      var exactS = qs && nodes.some(function (n) { return n.name.toLowerCase() === qs; });
      var exactP = qp && links.some(function (l) { return l.player.toLowerCase() === qp; });
      var sHit = function (n) { return exactS ? n.name.toLowerCase() === qs : schoolMatch(n, qs); };
      var pHit = function (l) { var t = l.player.toLowerCase(); return exactP ? t === qp : t.indexOf(qp) >= 0; };
      if (qs) nodes.forEach(function (n) { if (sHit(n)) hiN[n.id] = 1; });
      var hit = {}; for (var k in hiN) hit[k] = 1;   // the matched schools only, not the far ends marked below
      links.forEach(function (l) {
        if ((qp && pHit(l)) || hit[l.source] || (l.target && hit[l.target])) {
          hiL[l.id] = 1; hiN[l.source] = hiN[l.source] || 2; if (l.target) hiN[l.target] = hiN[l.target] || 2;
        }
      });
      // fresh link objects each time: the force layouts replace source/target with the node objects
      links = links.map(function (l) { return Object.assign({}, l); });
      return { nodes: nodes, links: links, hiN: hiN, hiL: hiL, any: !!(qs || qp) };
    }
    function redraw(focus) {
      var v = view(); opt.draw(v);
      if (focus === "school") { var n = v.nodes.find(function (n) { return v.hiN[n.id] === 1; }); if (n) opt.focus({ node: n }); }
      if (focus === "player") { var l = v.links.find(function (l) { return v.hiL[l.id]; }); if (l) opt.focus({ link: l }); }
    }
    bar.addEventListener("change", function (e) {
      var t = e.target;
      if (t.dataset.div) state.divs[t.dataset.div] = t.checked ? 1 : 0;
      if (t.id === "show-portal") state.portal = t.checked;
      if (t.id === "show-commits") state.commits = t.checked;
      if (t.id === "show-idle") state.idle = t.checked;
      if (t.id === "show-moved") state.moved = t.checked;
      redraw();
    });
    bar.addEventListener("click", function (e) {
      var p = e.target.dataset && e.target.dataset.pos;
      if (!p) return;
      // a click on one chip with all on picks that one; clicking again with one on brings all back
      var on = POS_ALL.filter(function (k) { return state.pos[k]; });
      if (on.length === POS_ALL.length) POS_ALL.forEach(function (k) { state.pos[k] = k === p ? 1 : 0; });
      else if (on.length === 1 && state.pos[p]) POS_ALL.forEach(function (k) { state.pos[k] = 1; });
      else state.pos[p] = state.pos[p] ? 0 : 1;
      Array.prototype.forEach.call(bar.querySelectorAll(".chip"), function (c) { c.classList.toggle("on", !!state.pos[c.dataset.pos]); });
      redraw();
    });
    document.getElementById("q-school").addEventListener("input", function (e) { state.school = e.target.value.trim(); redraw("school"); });
    schoolList();
    document.getElementById("q-player").addEventListener("input", function (e) { state.player = e.target.value.trim(); redraw("player"); });

    // the school suggestions: every school (the browser's own list showed only some, and matched only from the start
    // in some browsers), best matches first, the full name beside it, schools the filters hide grayed
    function schoolList() {
      var q = document.getElementById("q-school"), box = document.createElement("div"); box.id = "slist";
      document.body.appendChild(box);
      var items = [], cur = -1;
      var all = D.nodes.slice().sort(function (a, b) { return a.name.localeCompare(b.name); });
      function score(n, w) {
        var t = n.name.toLowerCase();
        if (t === w) return 0;
        if (t.indexOf(w) === 0) return 1;
        if ((" " + t).indexOf(" " + w) >= 0) return 2;
        if (t.indexOf(w) >= 0) return 3;
        return (" " + hay(n)).indexOf(" " + w) >= 0 ? 4 : 5;
      }
      function fill() {
        var w = q.value.trim().toLowerCase(), shown = {};
        view().nodes.forEach(function (n) { shown[n.id] = 1; });
        items = all.filter(function (n) { return !w || schoolMatch(n, w); });
        if (w) items = items.map(function (n, i) { return [score(n, w), i, n]; })
          .sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; }).map(function (x) { return x[2]; });
        cur = -1;
        box.innerHTML = '<div class="hd">' + (items.length ? items.length.toLocaleString() + " school" + (items.length === 1 ? "" : "s") +
          (w ? " matching" : "") : "No school matches") + "</div>" +
          items.map(function (n, i) {
            return '<div class="it' + (shown[n.id] ? "" : " off") + '" data-i="' + i + '"><span class="sw" style="background:' + COLORS[n.div] + '"></span>' +
              esc(n.name) + '<span class="muted">' + esc((n.full ? n.full + " · " : "") + n.conf) + (shown[n.id] ? "" : " · not shown") + "</span></div>";
          }).join("");
        var r = q.getBoundingClientRect();
        box.style.left = r.left + "px"; box.style.top = (r.bottom + 4) + "px"; box.style.display = "block";
      }
      function hl(i) {
        var els = box.querySelectorAll(".it"); if (!els.length) return;
        cur = Math.max(0, Math.min(els.length - 1, i));
        Array.prototype.forEach.call(els, function (el, k) { el.classList.toggle("on", k === cur); });
        els[cur].scrollIntoView({ block: "nearest" });
      }
      function pick(i) {
        var n = items[i]; if (!n) return;
        q.value = n.name; box.style.display = "none";
        q.dispatchEvent(new Event("input", { bubbles: true }));
        box.style.display = "none";
      }
      q.addEventListener("focus", fill);
      q.addEventListener("input", function (e) { if (e.isTrusted) fill(); });
      q.addEventListener("blur", function () { box.style.display = "none"; });
      q.addEventListener("keydown", function (e) {
        if (box.style.display !== "block" && (e.key === "ArrowDown" || e.key === "ArrowUp")) { fill(); return; }
        if (e.key === "ArrowDown") { hl(cur + 1); e.preventDefault(); }
        else if (e.key === "ArrowUp") { hl(cur - 1); e.preventDefault(); }
        else if (e.key === "Enter") { pick(cur >= 0 ? cur : 0); e.preventDefault(); }
        else if (e.key === "Escape") box.style.display = "none";
        e.stopPropagation();   // keep the arrows and letters from moving the view (J's keys)
      });
      box.addEventListener("mousedown", function (e) { e.preventDefault(); });   // keep the focus in the box
      box.addEventListener("click", function (e) { var it = e.target.closest(".it"); if (it) pick(+it.dataset.i); });
    }
    // a school's links (relative to portal/): its report profile (researched schools), conference map, portal list
    function schoolLinks(n) {
      // in a new tab, so the graph keeps its layout and selection
      var a = function (h, t) { return '<a href="' + esc(h) + '" target="_blank" rel="noopener">' + t + "</a>"; };
      return [n.report && a(n.report, "Report"), n.map && a(n.map, "Map"), n.portal && a(n.portal, "Portal list")].filter(Boolean).join("");
    }
    // a school name that opens its panel
    function schoolA(id) { return '<a href="#" data-school="' + esc(id) + '">' + esc(byId[id].name) + "</a>"; }
    function playerLine(l, from) {
      return "<li><b>" + esc(l.player) + "</b>" + (l.known ? ' <span class="muted">known</span>' : "") + " · " + esc(l.pos) +
        (l.yr ? " · " + esc(l.yr) : "") + " — " +
        (from ? "← " + schoolA(l.source) : l.target ? "→ " + schoolA(l.target) : "in portal") +
        (l.date ? ' <span class="muted">' + esc(l.date) + "</span>" : "") +
        (l.page ? ' <a href="' + esc(l.page) + '" target="_blank" rel="noopener" title="The portal list for her position">list</a>' : "") + "</li>";
    }
    function openPanel(html) {
      panel.innerHTML = '<span class="x">✕</span>' + html;
      panel.style.display = "block";
      panel.querySelector(".x").onclick = function () { panel.style.display = "none"; };
      Array.prototype.forEach.call(panel.querySelectorAll("a[data-school]"), function (a) {
        a.onclick = function (e) { e.preventDefault(); var n = byId[a.dataset.school]; api.showSchool(n); if (opt.pick) opt.pick(n); };
      });
    }
    var api;
    api = {
      COLORS: COLORS, esc: esc, byId: byId, data: D,
      nodeTip: function (n) {
        var out = D.links.filter(function (l) { return l.source === n.id; }), inn = D.links.filter(function (l) { return l.target === n.id; });
        return "<b>" + esc(n.name) + "</b><br>" + n.div + " · " + esc(n.conf) + (n.rank ? " · Massey " + n.rank : "") +
          "<br>" + out.filter(function (l) { return l.target; }).length + " out, " + inn.length + " in, " +
          out.filter(function (l) { return !l.target; }).length + " in portal";
      },
      linkTip: function (l) {
        var s = byId[l.source.id || l.source], t = l.target && (l.target.id || l.target);
        return "<b>" + esc(l.player) + "</b> · " + esc(l.pos) + (l.yr ? " · " + esc(l.yr) : "") + "<br>" + esc(s.name) +
          (t && byId[t] ? " → " + esc(byId[t].name) : " · in portal");
      },
      showSchool: function (n) {
        var out = D.links.filter(function (l) { return l.source === n.id; }), inn = D.links.filter(function (l) { return l.target === n.id; });
        openPanel("<h3>" + esc(n.name) + '</h3><div class="muted">' + (n.full ? esc(n.full) + "<br>" : "") + n.div + " · " + esc(n.conf) +
          (n.rank ? " · Massey " + n.rank : "") + '</div><div class="lk">' + schoolLinks(n) + "</div>" +
          (inn.length ? "<p><b style=\"color:#66d9e8\">Coming in (" + inn.length + ")</b></p><ul>" + inn.map(function (l) { return playerLine(l, true); }).join("") + "</ul>" : "") +
          (out.length ? "<p><b style=\"color:#f06595\">Leaving (" + out.length + ", incl. still in portal)</b></p><ul>" + out.map(function (l) { return playerLine(l); }).join("") + "</ul>" : "") +
          (inn.length || out.length ? "" : '<p class="muted">No transfers in the portal copies.</p>'));
      },
      showPlayer: function (l) {
        l = D.links.find(function (x) { return x.id === l.id; }) || l;   // the original, with school ids
        var s = byId[l.source], t = l.target && byId[l.target];
        openPanel("<h3>" + esc(l.player) + '</h3><div class="muted">' + esc(l.pos) + (l.yr ? " · " + esc(l.yr) : "") +
          (l.date ? " · posted " + esc(l.date) : "") + "</div><p>" + (t ? "Committed: " + schoolA(s.id) + " → " + schoolA(t.id) : "In the portal from " + schoolA(s.id)) +
          "</p>" + (l.page ? '<div class="lk"><a href="' + esc(l.page) + '" target="_blank" rel="noopener">Portal list for her position</a></div>' : "") +
          '<div class="lk">' + esc(s.name) + ": " + schoolLinks(s) + "</div>" +
          (t ? '<div class="lk">' + esc(t.name) + ": " + schoolLinks(t) + "</div>" : ""));
      },
      redraw: redraw
    };
    return api;
  }
  window.GraphUI = { init: init, COLORS: COLORS };
})();
