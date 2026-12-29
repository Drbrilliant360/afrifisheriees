import React, { useState, useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  WavesIcon,
  PlayIcon,
  PauseIcon,
  CallIcon,
  ArrowUpRight01Icon,
  ArrowDown02Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  DashboardSquare01Icon,
  Store01Icon,
  DropletIcon,
  Activity01Icon,
  Menu01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import "./landing.css";
import { useLandingMotion } from "./useLandingMotion";
const phone = "tel:+255672411558";
const photos = [
  [
    "feeding",
    "A member of the Afrifishery team tending a net enclosure at the pond",
  ],
  ["ponds", "Afrifishery’s outdoor fish ponds in Iringa"],
  ["visit", "Farm hosts and visitors by the ponds"],
];
const products = [
  [
    DashboardSquare01Icon,
    "Farm management",
    "Stock, feeding & finances",
    "Plan the day across every pond",
    "Check fish counts and estimated biomass, schedule daily tasks and record feed, harvests and expenses. Each entry updates the farm overview in this browser.",
    "dashboard",
    "Open dashboard",
    "/dashboard.webp",
    "Afrifishery dashboard showing sample pond readings, fish counts and daily tasks",
  ],
  [
    Activity01Icon,
    "Biosensors",
    "Water quality & alerts",
    "Check water conditions with SamakiSense",
    "Assign a biosensor to a pond and explore simulated oxygen, temperature and pH readings. Set a low-oxygen threshold for each pond or enter readings from a handheld meter.",
    "biosensors",
    "Explore biosensors",
    "/farm/water.webp",
    "Water flowing into a fish pond",
  ],
  [
    Store01Icon,
    "Marketplace",
    "Fish, feed & supplies",
    "See what’s available and at what price",
    "Browse sample listings for tilapia and feed, compare prices by unit or list your own harvest. In this demo, listings stay on your device.",
    "marketplace",
    "Browse marketplace",
    "/farm/tilapia.webp",
    "Freshly harvested tilapia",
  ],
];
const links = [
  ["home", "Home"],
  ["products", "Platform"],
  ["farm", "How it works"],
  ["contact", "Contact"],
];
function Icon({ i, size = 20 }) {
  return (
    <HugeiconsIcon icon={i} size={size} strokeWidth={1.7} aria-hidden="true" />
  );
}
function Logo() {
  return (
    <a className="farm-logo" href="#home">
      <img src="/afrifishery.svg" alt="" width="48" height="48" />
      <span>Afrifishery</span>
    </a>
  );
}
export default function Landing() {
  const { root, photo, slide, paused, reduced, setPaused } = useLandingMotion(
    photos.length,
  );
  const [menu, toggle] = useState(false),
    [product, choose] = useState(0);
  const [active, select] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    document.title = "Afrifishery · Smart Aquaculture Platform";
    const update = () => {
      select(location.hash.slice(1) || "home");
      toggle(false);
    };
    const escape = (e) => {
      if (e.key === "Escape" && document.querySelector("#farm-nav.shown")) {
        toggle(false);
        document.querySelector(".farm-menu")?.focus();
      }
    };
    window.addEventListener("hashchange", update);
    window.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("hashchange", update);
      window.removeEventListener("keydown", escape);
    };
  }, []);
  const start = React.useRef(null);
  function swipe(e) {
    const origin = start.current;
    start.current = null;
    if (!origin || e.changedTouches.length !== 1) return;
    const dx = e.changedTouches[0].clientX - origin.clientX;
    const dy = e.changedTouches[0].clientY - origin.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5)) slide(dx < 0 ? 1 : -1);
  }
  useEffect(() => {
    if (!menu) return;
    function dismiss(e) {
      if (!e.target.closest(".farm-bar")) toggle(false);
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, [menu]);
  const item = products[product];
  return (
    <div ref={root} className="landing" id="home">
      <div className="farm-bar wrap" role="banner">
        <div onClick={() => toggle(false)}>
          <Logo />
        </div>
        <nav aria-label="Main" id="farm-nav" className={menu ? "shown" : ""}>
          {links.map(([id, label]) => (
            <a
              key={id}
              aria-current={active === id ? "location" : undefined}
              href={"#" + id}
              onClick={() => toggle(false)}
            >
              {label}
            </a>
          ))}
        </nav>
        <a className="farm-btn dashboard" href="#dashboard">
          Open dashboard <Icon i={ArrowUpRight01Icon} size={18} />
        </a>
        <button
          className="farm-menu"
          aria-label="Toggle navigation"
          aria-expanded={menu}
          aria-controls="farm-nav"
          onClick={() => toggle(!menu)}
        >
          <Icon i={menu ? Cancel01Icon : Menu01Icon} size={25} />
        </button>
      </div>
      <main>
        <div
          className="hero"
          onTouchStart={(e) => {
            start.current = e.touches.length === 1 ? e.touches[0] : null;
          }}
          onTouchCancel={() => {
            start.current = null;
          }}
          onTouchEnd={swipe}
        >
          <div className="scene">
            <div className="scene-inner">
              {photos.map(([file, alt], i) => (
                <img
                  key={file}
                  className={"photo" + i}
                  src={"/farm/" + file + ".webp"}
                  alt={alt}
                  aria-hidden={i !== photo}
                  fetchPriority={i === 0 ? "high" : "low"}
                />
              ))}
            </div>
          </div>
          <div className="wrap hero-inner">
            <div className="kicker">
              <Icon i={WavesIcon} size={18} /> Farm management software
            </div>
            <h1>
              Smart aquaculture
              <br />
              <i>for Africa.</i>
            </h1>
            <p>
              Manage your ponds, monitor water quality with biosensors and find
              fish and supplies in the Afrifishery marketplace.
            </p>
            <div className="actions">
              <a href="#dashboard" className="farm-btn mint">
                Try the demo <Icon i={ArrowRight02Icon} />
              </a>
              <a href="#products" className="farm-btn outlined">
                Explore platform <Icon i={ArrowDown02Icon} size={18} />
              </a>
            </div>
            <a className="reading" href="#water-quality">
              <span>
                <Icon i={DropletIcon} size={18} />
                Pond 01 <b>Sample data</b>
              </span>
              <div>Dissolved oxygen</div>
              <div className="reading-row">
                <span>
                  6.9 <em>mg/L</em>
                </span>
                <svg viewBox="0 0 102 40" aria-hidden="true">
                  <defs>
                    <linearGradient id="oxygen" x2="0" y2="1">
                      <stop stopColor="#14b8a6" stopOpacity=".35" />
                      <stop offset="1" stopColor="#14b8a6" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <path
                    d="M0 30 9 25 17 28 27 18 36 22 45 16 53 20 63 10 72 15 82 7 90 12 99 5V40H0Z"
                    fill="url(#oxygen)"
                  />
                  <path
                    d="M0 30 9 25 17 28 27 18 36 22 45 16 53 20 63 10 72 15 82 7 90 12 99 5"
                    fill="none"
                    stroke="#088575"
                    strokeDasharray="150"
                    strokeWidth="2.3"
                    strokeLinejoin="round"
                  />
                  <circle cx="99" cy="5" r="3" fill="#088575" />
                </svg>
              </div>
            </a>
            <div className="controls">
              <div
                className="counter"
                aria-live={paused || reduced ? "polite" : "off"}
              >
                0{photo + 1}
                <span>
                  <b style={{ width: ((photo + 1) * 100) / 3 + "%" }} />
                </span>
                03<span className="sr-only">{photos[photo][1]}</span>
              </div>
              {!reduced && (
                <button
                  className="playback"
                  aria-label={paused ? "Play slideshow" : "Pause slideshow"}
                  onClick={() => setPaused(!paused)}
                >
                  <Icon i={paused ? PlayIcon : PauseIcon} size={18} />
                </button>
              )}
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  aria-label={n < 0 ? "Previous farm photo" : "Next farm photo"}
                  onClick={() => slide(n)}
                >
                  <Icon i={n < 0 ? ArrowLeft02Icon : ArrowRight02Icon} />
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="services wrap">
          {products.map(([icon, title, subtitle], i) => (
            <a key={title} href="#products" onClick={() => choose(i)}>
              <Icon i={icon} size={36} />
              <div>
                <b>{title}</b>
                <p>{subtitle}</p>
              </div>
            </a>
          ))}
        </div>

        <section className="wrap" id="products">
          <div className="kicker">Explore Afrifishery</div>
          <h2>One platform for your farm</h2>
          <div className="options">
            {products.map(([icon, title], i) => (
              <button
                key={title}
                aria-pressed={product === i}
                onClick={() => choose(i)}
              >
                <Icon i={icon} />
                {title}
              </button>
            ))}
          </div>
          <div className="block-pair" aria-live="polite">
            <div>
              <h3>{item[3]}</h3>
              <p>{item[4]}</p>
              <a className="farm-btn" href={"#" + item[5]}>
                {item[6]}
                <Icon i={ArrowRight02Icon} />
              </a>
            </div>
            <a href={"#" + item[5]}>
              <img
                className={product === 0 ? "dashboard-shot" : ""}
                src={item[7]}
                alt={item[8]}
                loading="lazy"
              />
            </a>
          </div>
        </section>
        <section id="farm" className="wrap block-pair">
          <img
            src="/farm/ponds.webp"
            loading="lazy"
            alt="A group of fish ponds in Iringa, Tanzania"
          />
          <div>
            <div className="kicker">How it works</div>
            <h2>From stocking to harvest</h2>
            <ol>
              {[
                [
                  "ponds",
                  "Set up your ponds",
                  "Add a pond, species, fish count and average weight.",
                ],
                [
                  "water-quality",
                  "Check the water",
                  "Review pond readings and investigate oxygen alerts before feeding.",
                ],
                [
                  "farm-records",
                  "Record the harvest",
                  "Update stock, log sales and prepare a marketplace listing.",
                ],
              ].map(([page, title, text]) => (
                <li key={page}>
                  <a href={"#" + page}>
                    {title}
                    <Icon i={ArrowRight02Icon} size={16} />
                  </a>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <div>
            <h2>Talk to Afrifishery</h2>
            <p>Smart aquaculture · Iringa, Tanzania</p>
          </div>
          <a href={phone}>
            <Icon i={CallIcon} />
            +255 672 411 558
          </a>
          <a href="#marketplace">
            Marketplace <Icon i={ArrowUpRight01Icon} />
          </a>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
