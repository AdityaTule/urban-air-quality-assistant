var shown = 0, raf; // declared first so the first render() can use them
/* AirWise UI: reads the form, renders the plan, and calls the optional GenAI helper. Depends on logic.js. */
var WHO = [
  ["kids", "Children under 12"],
  ["old", "Seniors"],
  ["resp", "Asthma or lung condition"],
  ["preg", "Pregnancy"],
  ["heart", "Heart condition"],
  ["pets", "Pets"],
];
var HAVE = [
  ["pur", "Air purifier"],
  ["ac", "Air conditioner"],
  ["plants", "Balcony plants"],
  ["n95", "N95 masks"],
  ["car_ac", "Car with AC"],
];
var $ = function (i) {
  return document.getElementById(i);
};
function mkChips(id, list, pre) {
  $(id).innerHTML = list
    .map(function (x) {
      return (
        '<label class="chip"><input type="checkbox" value="' +
        x[0] +
        '"' +
        (pre && pre.indexOf(x[0]) > -1 ? " checked" : "") +
        ">" +
        x[1] +
        "</label>"
      );
    })
    .join("");
}
function checked(id) {
  return [].slice.call($(id).querySelectorAll("input:checked")).map(function (e) {
    return e.value;
  });
}

var DONE = {};
function fill(id, list, tag) {
  var el = $(id);
  el.innerHTML = list
    .map(function () {
      return '<label class="item"><input type="checkbox"><span class="body"><span class="tag"></span><b></b><p></p><p class="imp"></p></span></label>';
    })
    .join("");
  [].slice.call(el.children).forEach(function (d, k) {
    var c = d.querySelector("input"),
      key = list[k].a,
      bd = d.querySelector(".body");
    c.checked = !!DONE[key];
    c.onchange = function () {
      DONE[key] = c.checked;
      prog();
    };
    bd.children[0].textContent = tag;
    bd.children[1].textContent = list[k].a;
    bd.children[2].textContent = list[k].w;
    bd.children[3].textContent = "Impact: " + list[k].i;
  });
}
function prog() {
  var all = [].slice.call(document.querySelectorAll(".pane input")),
    n = all.filter(function (e) {
      return e.checked;
    }).length,
    pc = Math.round((n / (all.length || 1)) * 100);
  $("pct").textContent = pc + "%";
  $("ring").setAttribute("stroke-dasharray", pc + " 100");
  $("pdone").textContent = n + " of " + all.length + " actions done";
}
function extras(s) {
  var p = pm(s.aqi),
    cg = p / 22,
    best,
    h,
    v,
    bb,
    svg = '<svg viewBox="0 0 480 118" role="img" aria-label="Estimated AQI by hour of day">';
  $("cig").textContent = cg < 0.5 ? "Under 1" : "≈ " + Math.round(cg);
  $("pm").textContent = "PM2.5 about " + Math.round(p) + " µg/m³";
  $("out").textContent =
    s.aqi <= 100 ? "All day" : s.aqi <= 200 ? "Limit hard exercise" : s.aqi <= 300 ? "Under 1 hour" : "Avoid";
  best = bestWindow();
  for (h = 0; h < 24; h++) {
    v = s.aqi * MUL[h];
    bb = band(v);
    var ht = 4 + (Math.min(v, 500) / 500) * 76,
      on = h >= best && h < best + 3;
    svg +=
      '<rect x="' +
      (h * 20 + 2) +
      '" y="' +
      (86 - ht) +
      '" width="16" height="' +
      ht +
      '" rx="3" fill="' +
      bb[2] +
      '"' +
      (on ? ' stroke="var(--ink)" stroke-width="2.5"' : "") +
      "/>";
    if (h % 6 === 0)
      svg +=
        '<text x="' +
        (h * 20 + 10) +
        '" y="108" text-anchor="middle" font-size="12" fill="var(--mute)">' +
        hr(h) +
        "</text>";
  }
  $("tl").innerHTML = svg + "</svg>";
  $("tlc").textContent =
    s.aqi <= 100
      ? "Air is good all day. Hourly bars show an illustrative daily pattern."
      : "Outlined bars mark the best window, about " +
        hr(best) +
        " to " +
        hr(best + 3) +
        ". Bars follow a typical daily pattern (worse at night and dawn). Real hourly readings vary.";
}
function state() {
  return {
    aqi: +$("aqi").value,
    city: $("city").value,
    commute: $("commute").value,
    cook: $("cook").value,
    budget: $("budget").value,
    who: checked("who"),
    have: checked("have"),
  };
}
var last = null;
function render() {
  var s = state(),
    b = band(s.aqi),
    p = plan(s);
  last = { s: s, p: p };
  document.documentElement.style.setProperty("--c", b[2]);
  var tint = b[2] + "22";
  document.documentElement.style.setProperty("--cs", tint);
  $("aqiv").textContent = s.aqi;
  countTo($("num"), s.aqi);
  setNeedle(s.aqi);
  $("cat").textContent = b[1];
  $("risk").textContent = b[3];
  $("mask").innerHTML = "<b>Mask guidance.</b> ";
  $("mask").appendChild(document.createTextNode(p.mask));
  fill("routine", p.R, "Today");
  fill("indoor", p.I, "Today");
  fill("swaps", p.S, "This week");
  extras(s);
  prog();
}
Object.keys(CITIES).forEach(function (c) {
  var o = document.createElement("option");
  o.value = c;
  o.textContent = c;
  $("city").appendChild(o);
});
$("city").value = "Delhi NCR";
mkChips("who", WHO, ["kids"]);
mkChips("have", HAVE, []);
[
  ["Clean day", 40],
  ["Moderate", 150],
  ["Poor", 250],
  ["Very poor", 350],
  ["Severe", 450],
].forEach(function (p) {
  var b = document.createElement("button");
  b.className = "alt";
  b.type = "button";
  b.textContent = p[0] + " (" + p[1] + ")";
  b.onclick = function () {
    $("aqi").value = p[1];
    render();
  };
  $("pre").appendChild(b);
});
$("city").onchange = function () {
  $("aqi").value = CITIES[$("city").value];
  render();
};
["aqi", "commute", "cook", "budget"].forEach(function (i) {
  $(i).oninput = render;
});
$("who").onchange = render;
$("have").onchange = render;
[].forEach.call(document.querySelectorAll(".tabs button"), function (b) {
  b.onclick = function () {
    [].forEach.call(document.querySelectorAll(".tabs button"), function (x) {
      x.setAttribute("aria-selected", x === b);
    });
    [].forEach.call(document.querySelectorAll(".pane"), function (p) {
      p.hidden = p.dataset.p !== b.dataset.t;
    });
  };
});
$("theme").onclick = function () {
  var r = document.documentElement,
    d =
      r.getAttribute("data-theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
  r.setAttribute("data-theme", d === "dark" ? "light" : "dark");
};
$("copy").onclick = function () {
  var b = $("copy"),
    t =
      "Air plan for AQI " +
      last.s.aqi +
      " (" +
      band(last.s.aqi)[1] +
      ")\n" +
      last.p.mask +
      "\n\n" +
      last.p.R.concat(last.p.I, last.p.S)
        .map(function (x) {
          return "- " + x.a + " (" + x.i + ")";
        })
        .join("\n");
  try {
    navigator.clipboard.writeText(t).then(
      function () {
        b.textContent = "Copied";
      },
      function () {
        b.textContent = "Copy blocked";
      },
    );
  } catch (e) {
    b.textContent = "Copy blocked";
  }
  setTimeout(function () {
    b.textContent = "Copy plan";
  }, 1800);
};
drawGauge();
render();

async function askAI(prompt, onText) {
  var sample = null;
  try {
    if (window.claude && claude.use) sample = await claude.use("sample");
  } catch (e) {}
  if (sample) {
    await sample(prompt, {
      cache: false,
      onText: function (t) {
        onText(t.text);
      },
    });
    return;
  }
  var key = $("apikey").value.trim();
  if (!key) throw new Error("Add an API key above for an AI-written plan.");
  var r = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": key,
      "anthropic-version": "2023-06-01",
      "anthropic-dangerous-direct-browser-access": "true",
    },
    body: JSON.stringify({
      model: "claude-sonnet-5-5",
      max_tokens: 700,
      messages: [{ role: "user", content: prompt }],
    }),
  });
  var d = await r.json();
  if (!r.ok) throw new Error((d.error && d.error.message) || "Request failed");
  onText(
    d.content
      .map(function (c) {
        return c.text || "";
      })
      .join(""),
  );
}
$("aibtn").onclick = async function () {
  var btn = $("aibtn"),
    out = $("aiout");
  btn.disabled = true;
  out.textContent = "Working…";
  try {
    await askAI(buildPrompt(last.s, last.p), function (t) {
      out.textContent = t;
    });
  } catch (e) {
    out.textContent = offlineSummary(last.s, last.p) + "\n\n(" + e.message + " Showing the offline plan.)";
  }
  btn.disabled = false;
};

function countTo(el, v) {
  if (raf && window.cancelAnimationFrame) cancelAnimationFrame(raf);
  var still = !window.requestAnimationFrame || matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (still) { el.textContent = shown = v; return; }
  var from = shown, t0 = null;
  function step(t) {
    t0 = t0 || t;
    var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
    shown = Math.round(from + (v - from) * e);
    el.textContent = shown;
    if (k < 1) raf = requestAnimationFrame(step);
  }
  raf = requestAnimationFrame(step);
}

function pt(a, r) {
  var t = Math.PI * (1 + a / 500);
  return [150 + r * Math.cos(t), 150 + r * Math.sin(t)];
}
function drawGauge() {
  var ns = "http://www.w3.org/2000/svg", lo = 0;
  BANDS.forEach(function (b) {
    var p1 = pt(lo + 2, 112), p2 = pt(b[0] - 2, 112), path = document.createElementNS(ns, "path");
    path.setAttribute("d", "M" + p1[0] + " " + p1[1] + "A112 112 0 0 1 " + p2[0] + " " + p2[1]);
    path.setAttribute("fill", "none");
    path.setAttribute("stroke", b[2]);
    path.setAttribute("stroke-width", 20);
    $("bands").appendChild(path);
    lo = b[0];
  });
  [0, 100, 200, 300, 400, 500].forEach(function (v) {
    var p = pt(v, 136), t = document.createElementNS(ns, "text");
    t.setAttribute("x", p[0]);
    t.setAttribute("y", p[1] + 4);
    t.textContent = v;
    $("ticks").appendChild(t);
  });
}
var needleDeg = -90, needleLive = false, needleTimer = null;
function applyNeedle() {
  $("needle").style.transform = "rotate(" + needleDeg + "deg)";
}
function setNeedle(a) {
  var idx = BANDS.indexOf(band(a));
  needleDeg = (Math.min(a, 500) / 500) * 180 - 90;
  [].forEach.call($("bands").children, function (p, i) { p.style.opacity = i === idx ? 1 : 0.35; });
  if (needleLive) return applyNeedle();
  if (!needleTimer) { // first load: short pause so the needle visibly sweeps in
    needleTimer = setTimeout(function () { needleLive = true; applyNeedle(); }, 350);
  }
}
