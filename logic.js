/* AirWise recommendation engine: pure functions with no DOM access, so they can be unit-tested (npm test). */
var CITIES = {
  "Delhi NCR": 312,
  Lucknow: 290,
  Kolkata: 240,
  Mumbai: 160,
  Pune: 130,
  Hyderabad: 110,
  Bengaluru: 90,
  Chennai: 85,
  Other: 200,
};
var BANDS = [
  [50, "Good", "#2e9e5b", "Air is clean. Normal outdoor life is fine."],
  [100, "Satisfactory", "#7ab648", "Minor discomfort is possible for people with breathing problems."],
  [
    200,
    "Moderate",
    "#e0a800",
    "People with lung or heart conditions, children and seniors may feel breathing discomfort.",
  ],
  [300, "Poor", "#e5772f", "Most people may feel discomfort with long outdoor exposure."],
  [
    400,
    "Very poor",
    "#d9534f",
    "Breathing trouble is likely on prolonged exposure, and even healthy people feel it.",
  ],
  [500, "Severe", "#8e2a63", "Serious risk for everyone. Treat it as a health emergency day."],
];
function band(a) {
  for (var i = 0; i < BANDS.length; i++) if (a <= BANDS[i][0]) return BANDS[i];
  return BANDS[5];
}
function item(a, w, imp) {
  return { a: a, w: w, i: imp };
}
function plan(s) {
  var A = s.aqi,
    sens = s.who.some(function (x) {
      return ["kids", "old", "resp", "preg", "heart"].indexOf(x) > -1;
    }),
    has = function (k) {
      return s.have.indexOf(k) > -1;
    },
    who = function (k) {
      return s.who.indexOf(k) > -1;
    };
  var R = [],
    I = [],
    S = [];
  if (A <= 100) {
    R.push(
      item(
        "Go outside as usual, and exercise outdoors.",
        "Particle levels are low enough that normal activity carries little risk.",
        "Outdoor exercise gives its full benefit today.",
      ),
    );
    I.push(
      item(
        "Open windows for 20 to 30 minutes to flush indoor air.",
        "Cooking and cleaning build up indoor pollutants that fresh air dilutes.",
        "Lowers indoor CO₂ and cooking fumes.",
      ),
    );
  } else {
    R.push(
      item(
        A > 300
          ? "Skip outdoor exercise today. Work out indoors."
          : "Move outdoor exercise indoors or shorten it to light activity.",
        "Breathing harder pulls more fine particles (PM2.5) deep into the lungs.",
        "Cuts the PM2.5 you inhale during a workout sharply compared with a hard outdoor session.",
      ),
    );
    R.push(
      item(
        "Go out around 12 noon to 4 pm if you must.",
        "Smog is often thickest in cool, still early mornings and late evenings. The afternoon sun lifts the haze.",
        "Often a noticeably lower reading than at dawn or dusk.",
      ),
    );
    I.push(
      item(
        "Keep windows closed during early morning and evening.",
        "Pollution is trapped near the ground at these hours and leaks in through open windows.",
        "Keeps indoor PM2.5 far below outdoor levels.",
      ),
    );
    I.push(
      item(
        "Ventilate briefly at midday for 10 minutes, then close up.",
        "Stale indoor air also needs refreshing, and midday is usually the cleanest window.",
        "Balances CO₂ buildup against pollution.",
      ),
    );
  }
  if (A > 150 && s.commute === "bike")
    R.push(
      item(
        "Wear an N95 and plan a route with fewer jams.",
        "Two-wheeler riders breathe exhaust directly with no cabin filtering.",
        "A fitted N95 filters at least 95% of fine particles.",
      ),
    );
  if (A > 150 && s.commute === "car")
    R.push(
      item(
        has("car_ac")
          ? "Run the car AC on recirculate in traffic."
          : "Keep car windows shut and use recirculation.",
        "Cabin recirculation keeps roadside exhaust out.",
        "Cuts in-car particle levels versus open windows.",
      ),
    );
  if (A > 150 && s.commute === "bus")
    R.push(
      item(
        "Wear an N95 at stops and in crowded stations.",
        "Waiting at roadsides is where exposure peaks for transit users.",
        "A well-fitted N95 filters at least 95% of fine particles.",
      ),
    );
  if (A > 200 && s.commute === "walk")
    R.push(
      item(
        "Switch to a metro or a closed vehicle on Poor days, or take quiet side lanes.",
        "Walking beside main roads multiplies exposure.",
        "Lanes away from traffic can lower exposure noticeably.",
      ),
    );
  if (who("kids") && A > 150)
    R.push(
      item(
        "Keep school sports indoors and ask the school about its smog policy.",
        "Children breathe faster and their lungs are still developing.",
        "Lowers children’s daily dose of fine particles.",
      ),
    );
  if (who("old") && A > 150)
    R.push(
      item(
        "Seniors should stay indoors, with essential trips in the afternoon.",
        "Older adults have a higher risk of heart and lung strain on smog days.",
        "Reduces risk of flare-ups.",
      ),
    );
  if (who("resp") && A > 100)
    R.push(
      item(
        "Keep your inhaler or prescribed medicines at hand and follow your doctor’s action plan.",
        "Smog is a common asthma trigger.",
        "Quick relief when symptoms start.",
      ),
    );
  if (who("preg") && A > 150)
    R.push(
      item(
        "Limit outdoor time and talk to your doctor if you notice breathlessness.",
        "High PM2.5 is linked to pregnancy complications.",
        "Lower exposure for you and the baby.",
      ),
    );
  if (who("pets") && A > 200)
    R.push(
      item(
        "Keep dog walks short and near home.",
        "Pets breathe the same air at ground level.",
        "Fewer symptoms such as coughing.",
      ),
    );
  if (A > 100) {
    if (has("pur"))
      I.push(
        item(
          "Run the purifier in the bedroom with doors closed, on high for the first hour.",
          "HEPA purifiers remove fine particles from a closed room.",
          "Can cut indoor PM2.5 by roughly half or more in a sealed room.",
        ),
      );
    else if (s.budget === "low")
      I.push(
        item(
          "Make a DIY box-fan filter: a HEPA or MERV 13 filter taped to a box fan.",
          "Corsi-Rosenthal boxes are tested to clean room air at low cost.",
          "Cleans a room for a fraction of a purifier’s price.",
        ),
      );
    else
      I.push(
        item(
          s.budget === "mid"
            ? "Buy a HEPA purifier sized for your bedroom."
            : "Buy HEPA purifiers for the bedroom and living room.",
          "A purifier gives you one reliably clean room.",
          "Can cut indoor PM2.5 by roughly half or more.",
        ),
      );
    I.push(
      item(
        "Seal door and window gaps with draught strips or damp cloth.",
        "Leaks let outdoor smog in even when windows look shut.",
        "Slows how fast the indoor air catches up with outside.",
      ),
    );
    I.push(
      item(
        "Damp-mop and wet-wipe instead of dry sweeping.",
        "Dry sweeping lifts settled dust back into the air.",
        "Keeps fine dust from re-entering the air.",
      ),
    );
    if (has("ac"))
      I.push(
        item(
          "Use the AC in recirculation mode with windows shut, and clean the filter monthly.",
          "A clean AC filter traps some dust and avoids pulling in outside air.",
          "Adds modest filtration with no extra device.",
        ),
      );
    if (!has("plants") && A <= 300)
      I.push(
        item(
          "Add pothos, snake plant or areca palm.",
          "They add greenery but do not clean air meaningfully, so treat them as a bonus.",
          "Small comfort effect, not a substitute for filtration.",
        ),
      );
  }
  I.push(
    item(
      "Run the kitchen exhaust fan while cooking, and for 10 minutes after.",
      "Cooking is a major indoor PM2.5 source.",
      "Removes cooking particles at the source.",
    ),
  );
  if (s.cook === "bio")
    S.push(
      item(
        "Move to LPG or an induction hotplate, or at least use an improved chulha with a chimney.",
        "Wood and dung smoke is one of the largest household PM2.5 sources.",
        "Can reduce kitchen PM2.5 by a large share. Check PM Ujjwala for subsidized LPG.",
      ),
    );
  if (s.cook === "lpg")
    S.push(
      item(
        "Consider an induction cooktop for daily cooking.",
        "It has no combustion at the stove, so no fumes or NO₂.",
        "Removes indoor combustion emissions from daily cooking.",
      ),
    );
  if (s.commute === "car" || s.commute === "bike")
    S.push(
      item(
        "Use metro or bus for one or two trips a week, or pool rides.",
        "Road transport is a major urban emission source, and every shared trip removes a vehicle.",
        "A shared trip nearly halves your emissions for that journey.",
      ),
    );
  if (s.commute === "walk" || s.commute === "bus")
    S.push(
      item(
        "Keep your low-emission commute, and choose lanes with trees and less traffic.",
        "You’re already part of the solution.",
        "Prevents roughly 100 to 200 g CO₂ for each car trip avoided.",
      ),
    );
  S.push(
    item(
      "Never burn leaves, garbage or plastic. Report burning to your municipal helpline.",
      "Open burning produces dense, toxic smoke in cold, still air.",
      "Neighborhood PM2.5 spikes drop when burning stops.",
    ),
  );
  S.push(
    item(
      "On smog alert days, turn off the engine at red lights and avoid short idling stops.",
      "Idling vehicles emit steadily and add to local build-up.",
      "Saves fuel and cuts street-level pollution.",
    ),
  );
  if (s.budget !== "low")
    S.push(
      item(
        "Switch to an e-scooter or EV for short city trips when you next replace a vehicle.",
        "Zero tailpipe emissions on your own street.",
        "Eliminates tailpipe exhaust for those trips.",
      ),
    );
  var mask =
    A <= 100
      ? "No mask needed today."
      : A <= 200
        ? sens
          ? "Sensitive members should wear an N95 on any outdoor trips."
          : "A mask is optional. Wear an N95 if you will be in traffic for a long time."
        : "Wear a fitted N95, N99 or FFP2 mask outdoors. Cloth and surgical masks do not stop fine particles. Kids need a small-size N95, and the mask must seal on the face.";
  return { R: R, I: I, S: S, mask: mask };
}
function pm(a) {
  var T = [
    [0, 0],
    [50, 30],
    [100, 60],
    [200, 90],
    [300, 120],
    [400, 250],
    [500, 380],
  ];
  for (var i = 1; i < T.length; i++)
    if (a <= T[i][0])
      return T[i - 1][1] + ((a - T[i - 1][0]) / (T[i][0] - T[i - 1][0])) * (T[i][1] - T[i - 1][1]);
  return 380;
}
var MUL = [
  1.05, 1.08, 1.1, 1.12, 1.15, 1.15, 1.1, 1.05, 0.98, 0.9, 0.82, 0.75, 0.7, 0.68, 0.7, 0.75, 0.85, 1, 1.1,
  1.15, 1.15, 1.12, 1.08, 1.05,
];
function hr(h) {
  return (h % 12 || 12) + (h < 12 ? " am" : " pm");
}
function bestWindow() {
  var best = 0,
    bm = Infinity;
  for (var h = 0; h < 22; h++) {
    var m = MUL[h] + MUL[h + 1] + MUL[h + 2];
    if (m < bm) {
      bm = m;
      best = h;
    }
  }
  return best;
}
function buildPrompt(s, p) {
  var b = band(s.aqi);
  return (
    "You are an urban air quality health assistant for Indian households. Profile: city " +
    s.city +
    ", AQI " +
    s.aqi +
    " (" +
    b[1] +
    "), commute " +
    s.commute +
    ", cooking fuel " +
    s.cook +
    ", budget " +
    s.budget +
    ", household: " +
    (s.who.join(", ") || "healthy adults") +
    ", already has: " +
    (s.have.join(", ") || "nothing") +
    ". Rule-based advice already shown: " +
    p.R.concat(p.I, p.S)
      .map(function (x) {
        return x.a;
      })
      .join(" | ") +
    ". Write a short plan for today in plain text with three parts: Morning, Afternoon, Night. Add one line per part naming a specific action and the reason it helps (the direct impact). Then one line on the best low-emission swap for this person. Keep under 220 words. No markdown symbols. This is general guidance, not medical advice."
  );
}
function offlineSummary(s, p) {
  var b = band(s.aqi),
    w = bestWindow(),
    f = function (l) {
      return l.length ? l[0].a : "Carry on as usual.";
    },
    bad = s.aqi > 100;
  return (
    "Morning: " +
    (bad
      ? "Keep windows shut and stay in your cleanest-air room. "
      : "Open windows briefly to refresh indoor air. ") +
    f(p.R) +
    "\nAfternoon: " +
    (bad
      ? "If you must go out, aim for " + hr(w) + " to " + hr(w + 3) + ", when the air is usually cleanest. "
      : "Enjoy time outdoors. ") +
    p.mask +
    "\nNight: " +
    f(p.I) +
    "\nBest swap: " +
    f(p.S) +
    "\n\nAQI " +
    s.aqi +
    " is " +
    b[1] +
    ". General guidance, not medical advice."
  );
}
if (typeof module !== "undefined")
  module.exports = {
    CITIES: CITIES,
    BANDS: BANDS,
    band: band,
    item: item,
    plan: plan,
    pm: pm,
    MUL: MUL,
    hr: hr,
    bestWindow: bestWindow,
    buildPrompt: buildPrompt,
    offlineSummary: offlineSummary,
  };
