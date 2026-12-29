# Afrifishery

Responsive farm management prototype built with React, Vite, Tailwind CSS, Recharts and Sonner. Interaction styling follows Emil Kowalski’s emil-design-eng skill.

Run with Node 22.12+ using `npm ci` and `npm run dev`. Build with `npm run build`. With the dev server on port 5173 and Chromium at /usr/bin/chromium, run `node test.mjs` for the browser smoke test.

Kalinga is an illustrative six-pond demo. Data stays in localStorage under farmDB. Clearing that key resets all edits. Use fictional information only. There is no authentication, server, shared marketplace, SMS delivery or physical sensor integration. SamakiSense IDs are local assignments. Chart history, sparklines, weather and initial measurements are examples. Manual readings update pond values and oxygen alerts. Thresholds are demonstration values, not husbandry advice.

## UX checks

Run `npx playwright install --with-deps chromium firefox webkit`, start the app, then run `node ux.test.mjs`. Set APP_URL to test a production build served on another port. CHROMIUM_PATH and WEBKIT_PATH optionally select locally installed compatible executables.

The suite uses disposable browser contexts. It checks navigation and page width at 320, 390, 768 and 1366 pixels in three engines, then tests validation, saving, pagination, empty lists, local deletion and unreadable storage. It also runs axe-core on each primary screen in Chromium at 390 pixels. These checks do not replace physical-device or screen-reader testing.

Settings → Delete local profile removes the farmDB entry for this browser origin after typed confirmation. Sample records reappear on reload. No hosted accounts exist in this frontend.
