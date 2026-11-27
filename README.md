# AirWise: Urban Air Quality Assistant

A GenAI-assisted web app that helps families and communities get through severe winter smog. Enter today's AQI and how your household lives, and get a plan for the day: low-emission routines, indoor air hacks and sustainable alternatives. Every step explains its direct health or emission impact.

**Live demo:** https://adityatule.github.io/urban-air-quality-assistant/

## Challenge coverage (Challenge 06)

| Requirement | How it is met |
|---|---|
| Low-emission daily routines | "Today's routine" tab: exercise timing, commute choices, a cleanest-window timeline |
| Indoor air quality hacks | "Indoor air" tab: sealing, purifier or DIY box-fan filter, wet-mopping, ventilation timing |
| Sustainable alternatives for location and lifestyle | "Cleaner alternatives" tab, driven by city, commute type, cooking fuel and budget |
| Explain the direct impact | Every action shows a "why" line and an "Impact" line |
| GenAI-powered | Claude writes a personalized day plan from the user's profile (see below) |

## Features
- AQI gauge on India's CPCB scale (Good to Severe) with a plain-language health risk
- Profile inputs: city presets, commute, cooking fuel, budget, who is at home (children, seniors, asthma, pregnancy, heart condition, pets) and what they already own
- Mask guidance that adapts to AQI and sensitive household members
- Health snapshot: cigarette-equivalent breathing load (rule of thumb), outdoor time guidance, plan progress
- 24-hour "when the air is cleanest" chart
- Tickable action checklist, copy-plan button, light and dark themes

## How the GenAI part works
1. **Rules engine (`logic.js`)** builds the structured advice instantly and works fully offline.
2. **Claude** receives the profile and the rule-based advice, then writes a short Morning, Afternoon and Night plan with the reason for each step.
3. Three ways to run step 2, picked automatically:
   - Inside Claude artifacts: uses the built-in sampling capability.
   - On any other host: the user pastes their own Anthropic API key. It lives only in that tab and is sent only to `api.anthropic.com`. It is never stored or committed.
   - No key: an offline plan is generated from the rules, so the feature never dead-ends.

## Run locally
```bash
git clone https://github.com/AdityaTule/urban-air-quality-assistant
cd urban-air-quality-assistant
npx serve .        # or just open index.html
```

## Tests
```bash
npm test           # Node 18+, no dependencies
```
Ten tests cover AQI band boundaries, the PM2.5 conversion, mask rules, household and lifestyle rules, budget handling, a matrix of 900+ profiles (every item complete, no duplicates), the best-window calculation, the AI prompt and the offline plan. A GitHub Actions workflow runs them on every push.

## Project structure
```
index.html   page structure and form
style.css    design tokens, light and dark themes
logic.js     pure recommendation engine (tested)
app.js       DOM rendering and AI call
tests/       unit tests
```

## Accessibility
- Semantic landmarks, labelled form controls, visible keyboard focus
- Gauge and chart have text alternatives, and results announce through `aria-live`
- Colour is never the only signal: the AQI category is always written out
- Responsive layout, light and dark themes, respects safe areas on phones

## Security and privacy
- No backend, no analytics, no data leaves the browser except the optional AI request
- No secrets in the repo. User text is only inserted with `textContent`
- Users are advised to use a spend-limited key

## Assumptions and limitations
- AQI is entered manually (a static page cannot call live AQI APIs without a backend). City values are rough winter averages.
- The cigarette equivalent uses the common rule of thumb of 22 µg/m³ PM2.5 per cigarette a day. The hourly chart is an illustrative daily pattern, not live data.
- Impact statements are general estimates. This is guidance, not medical advice.

## Roadmap
Live AQI from CPCB or OpenAQ through a small proxy, Hindi and Marathi translations, and saved household profiles.
