const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("../logic.js");

const base = { aqi: 200, city: "Delhi NCR", commute: "bus", cook: "lpg", budget: "mid", who: [], have: [] };
const mk = (o) => Object.assign({}, base, o);
const all = (p) => p.R.concat(p.I, p.S);
const text = (p) =>
  all(p)
    .map((x) => x.a)
    .join(" | ");

test("AQI bands follow CPCB boundaries", () => {
  [
    [0, "Good"],
    [50, "Good"],
    [51, "Satisfactory"],
    [100, "Satisfactory"],
    [101, "Moderate"],
    [200, "Moderate"],
    [201, "Poor"],
    [300, "Poor"],
    [301, "Very poor"],
    [400, "Very poor"],
    [401, "Severe"],
    [999, "Severe"],
  ].forEach(([a, n]) => assert.equal(L.band(a)[1], n, "AQI " + a));
});

test("PM2.5 conversion hits anchor points and never decreases", () => {
  [
    [0, 0],
    [50, 30],
    [100, 60],
    [300, 120],
    [400, 250],
    [500, 380],
  ].forEach(([a, v]) => assert.equal(L.pm(a), v));
  for (let a = 1; a <= 500; a++) assert.ok(L.pm(a) >= L.pm(a - 1), "AQI " + a);
});

test("mask advice scales with AQI and sensitivity", () => {
  assert.equal(L.plan(mk({ aqi: 40 })).mask, "No mask needed today.");
  assert.match(L.plan(mk({ aqi: 150 })).mask, /optional/);
  assert.match(L.plan(mk({ aqi: 150, who: ["kids"] })).mask, /Sensitive members/);
  assert.match(L.plan(mk({ aqi: 350 })).mask, /N95/);
});

test("clean air keeps outdoor exercise, smog moves it indoors", () => {
  assert.match(text(L.plan(mk({ aqi: 40 }))), /exercise outdoors/);
  assert.match(text(L.plan(mk({ aqi: 350 }))), /Skip outdoor exercise/);
});

test("household and lifestyle rules fire only when relevant", () => {
  assert.match(text(L.plan(mk({ who: ["kids"] }))), /school/);
  assert.doesNotMatch(text(L.plan(mk())), /school/);
  assert.match(text(L.plan(mk({ commute: "bike" }))), /plan a route/);
  assert.match(text(L.plan(mk({ cook: "bio" }))), /LPG or an induction/);
  assert.match(text(L.plan(mk({ who: ["resp"] }))), /inhaler/);
});

test("purifier and budget change indoor advice", () => {
  assert.match(text(L.plan(mk({ aqi: 250, have: ["pur"] }))), /purifier in the bedroom/);
  assert.match(text(L.plan(mk({ aqi: 250, budget: "low" }))), /box fan/);
  assert.match(text(L.plan(mk({ aqi: 250, budget: "high" }))), /purifiers for the bedroom and living room/);
});

test("every profile gets complete, unique advice", () => {
  const who = [[], ["kids", "old"], ["resp", "preg", "heart", "pets"]];
  for (const aqi of [0, 50, 100, 150, 250, 350, 450])
    for (const commute of ["bike", "car", "bus", "walk", "wfh"])
      for (const cook of ["lpg", "ind", "bio"])
        for (const budget of ["low", "mid", "high"])
          for (const w of who) {
            const p = L.plan(mk({ aqi, commute, cook, budget, who: w, have: ["ac"] }));
            assert.ok(p.R.length && p.I.length && p.S.length && p.mask);
            all(p).forEach((x) =>
              ["a", "w", "i"].forEach((k) => assert.ok(typeof x[k] === "string" && x[k].length > 5)),
            );
            const acts = all(p).map((x) => x.a);
            assert.equal(new Set(acts).size, acts.length, "duplicate action");
          }
});

test("cleanest window is early afternoon", () => {
  assert.equal(L.bestWindow(), 12);
  assert.equal(L.hr(12), "12 pm");
  assert.equal(L.hr(15), "3 pm");
  assert.equal(L.hr(0), "12 am");
});

test("AI prompt carries the user's profile", () => {
  const s = mk({ who: ["kids"], have: ["pur"] });
  const pr = L.buildPrompt(s, L.plan(s));
  ["Delhi NCR", "AQI 200", "Moderate", "kids", "pur"].forEach((t) => assert.ok(pr.includes(t), t));
});

test("offline plan works without any AI", () => {
  const s = mk(),
    o = L.offlineSummary(s, L.plan(s));
  ["Morning:", "Afternoon:", "Night:", "Best swap:", "AQI 200"].forEach((t) => assert.ok(o.includes(t), t));
});
