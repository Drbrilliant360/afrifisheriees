# Afrifishery

Responsive farm management prototype built with React, Vite, Tailwind CSS, Recharts and Sonner. Interaction styling follows Emil Kowalski’s emil-design-eng skill.

Run with Node 22.12+ using `npm ci` and `npm run dev`. Build with `npm run build`. With the dev server on port 5173 and Chromium at /usr/bin/chromium, run `node test.mjs` for the browser smoke test.

Afrifishery includes an illustrative six-pond demo. Data stays in localStorage under farmDB. Clearing that key resets all edits. Use fictional information only. There is no authentication, server, shared marketplace, SMS delivery or physical sensor integration. SamakiSense IDs are local assignments. Chart history, sparklines, weather and initial measurements are examples. Manual readings update pond values and oxygen alerts. Thresholds are demonstration values, not husbandry advice.

## UX checks

Run `npx playwright install --with-deps chromium firefox webkit`, start the app, then run `node ux.test.mjs`. Set APP_URL to test a production build served on another port. CHROMIUM_PATH and WEBKIT_PATH optionally select locally installed compatible executables.

The suite uses disposable browser contexts. It checks navigation and page width at 320, 390, 768 and 1366 pixels in three engines, then tests validation, saving, pagination, empty lists, local deletion and unreadable storage. It also runs axe-core on each primary screen in Chromium at 390 pixels. These checks do not replace physical-device or screen-reader testing.

Settings → Delete local profile removes the farmDB entry for this browser origin after typed confirmation. Sample records reappear on reload. No hosted accounts exist in this frontend.

## Interface

Interface icons use Hugeicons React with the free core set. The custom fish brand mark remains inline SVG. The [Coolors ocean palette](https://coolors.co/palette/03045e-023e8a-0077b6-0096c7-00b4d8-48cae4-90e0ef-ade8f4-caf0f8) guides the blues and cyan accents, with darker shades for contrast.

Browser Back and Forward follow section changes. Harvest, mortality, expense, sale and replacement sensor submissions include a review step. Current writes are synchronous and local. Future server-backed transactions will need server-side duplicate protection.

## Smart aquaculture landing page

The root URL opens Afrifishery. Use #dashboard for the existing Afrifishery workspace. The original farm posts supplied the service descriptions and photos. Local WebP copies avoid relying on expiring Instagram links.

- [Services and logo](https://www.instagram.com/p/DdjFZeLMqnB/)
- [Visit, pond water, pump and ponds](https://www.instagram.com/p/DcYz9zOjIGv/)
- [Tilapia](https://www.instagram.com/p/DalD386AnY-/)
- [Pond work](https://www.instagram.com/p/DXZcBY7DCRW/)

The call links use the phone number on the profile logo. Confirm current contact details and permission to publish the farm images before a public launch.

Run `node mobile.test.mjs` with the same server and browser environment variables for touch checks in Chromium and WebKit. This covers the public site, dashboard entry and exit, and recording a feeding in portrait and landscape. Chromium also exercises a horizontal gallery swipe.

## Button feedback

The React hook in `motion.js` uses Anime.js scopes to animate arrow movement, feature selections, task updates and button releases. The scopes restore inline styles when animations end or the page changes. The hook skips keyboard activation and respects changes to the reduced-motion preference. See the [Anime.js React guide](https://animejs.com/documentation/getting-started/using-with-react/).

The homepage uses Anime.js for one-time scroll reveals and a slow photo zoom. The gallery advances every 7.5 seconds while visible. Manual navigation pauses autoplay. Reduced motion disables automatic movement. Run `node landing-motion.test.mjs` with the same browser and server variables to check these controls and transitions.
