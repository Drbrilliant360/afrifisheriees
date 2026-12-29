import React, { useState, useEffect } from "react";
import { HugeiconsIcon } from "@hugeicons/react";
import {
  Location01Icon,
  InstagramIcon,
  CallIcon,
  ArrowUpRight01Icon,
  ArrowDown02Icon,
  ArrowLeft02Icon,
  ArrowRight02Icon,
  FishIcon,
  FishSymbolIcon,
  UserGroupIcon,
  Activity01Icon,
  Menu01Icon,
  Cancel01Icon,
} from "@hugeicons/core-free-icons";
import "./landing.css";
const insta = "https://www.instagram.com/kalinga_fresh_fish_farm/";
const phone = "tel:+255672411558";
const photos = [
  [
    "feeding",
    "A member of the Kalinga team tending a net enclosure at the pond",
  ],
  ["ponds", "Kalinga’s outdoor fish ponds in Iringa"],
  ["visit", "Farm hosts and visitors by the ponds"],
];
const products = [
  [
    FishIcon,
    "Fresh fish",
    "Tilapia & catfish",
    "tilapia",
    "Order fresh tilapia and catfish for your kitchen, restaurant or shop. Call for available sizes and wholesale or retail prices.",
  ],
  [
    FishSymbolIcon,
    "Fingerlings",
    "For pond stocking",
    "water",
    "Starting a new pond or restocking an existing one? Ask about tilapia and catfish fingerlings, quantities and collection dates.",
  ],
  [
    UserGroupIcon,
    "Consultation",
    "Pond setup & advice",
    "visit",
    "Discuss pond construction, stocking and daily feeding with our team. Tell us about your site and the fish you plan to raise.",
  ],
  [
    Activity01Icon,
    "Farm technology",
    "Biosensors & equipment",
    "pump",
    "Explore water management equipment and ask how biosensors can help you monitor oxygen, pH and temperature in your ponds.",
  ],
];
const links = [
  ["home", "Home"],
  ["farm", "Our farm"],
  ["products", "Products & services"],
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
      <img src="/farm/mark.webp" alt="" width="54" height="49" />
      <span>
        Kalinga<small>Fresh Fish Farm</small>
      </span>
    </a>
  );
}
export default function Landing() {
  const [photo, slide] = useState(0),
    [menu, toggle] = useState(false),
    [product, choose] = useState(0);
  const [active, select] = useState(location.hash.slice(1) || "home");
  useEffect(() => {
    document.title = "Kalinga Fresh Fish Farm · Iringa, Tanzania";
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
    if (Math.abs(dx) > Math.max(45, Math.abs(dy) * 1.5))
      slide(
        (current) =>
          (current + (dx < 0 ? 1 : -1) + photos.length) % photos.length,
      );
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
    <div className="landing" id="home">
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
          Farm dashboard <Icon i={ArrowUpRight01Icon} size={18} />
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
          <img
            className={"scene photo" + photo}
            src={"/farm/" + photos[photo][0] + ".webp"}
            alt={photos[photo][1]}
            fetchPriority="high"
          />
          <div className="wrap hero-inner">
            <div className="kicker">
              <Icon i={Location01Icon} size={18} /> Iringa, Tanzania
            </div>
            <h1>
              Fresh fish,
              <br />
              <i>raised with care.</i>
            </h1>
            <p>
              We raise tilapia and catfish in the Iringa highlands and help
              fellow farmers stock and manage their ponds.
            </p>
            <div className="actions">
              <a href="#products" className="farm-btn mint">
                Explore products <Icon i={ArrowDown02Icon} />
              </a>
              <a href={phone} className="farm-btn outlined">
                <Icon i={CallIcon} size={18} />
                Call the farm
              </a>
            </div>
            <div className="controls">
              <div className="counter" aria-live="polite">
                0{photo + 1}
                <span>
                  <b style={{ width: ((photo + 1) * 100) / 3 + "%" }} />
                </span>
                03<span className="sr-only">{photos[photo][1]}</span>
              </div>
              {[-1, 1].map((n) => (
                <button
                  key={n}
                  aria-label={n < 0 ? "Previous farm photo" : "Next farm photo"}
                  onClick={() => slide((photo + n + 3) % 3)}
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
        <section id="farm" className="block-pair wrap">
          <img loading="lazy" alt={photos[1][1]} src="/farm/ponds.webp" />
          <div>
            <div className="kicker">Our farm</div>
            <h2>Rooted in Iringa</h2>
            <p>
              At Kalinga Fresh Fish Farm, we grow fish for local tables and
              raise fingerlings for other farmers. Our work starts at the pond,
              from setting up water systems to tending young fish in net
              enclosures.
            </p>
            <p>
              See our latest harvests, pond projects and farm visits on
              Instagram.
            </p>
            <a className="social" href={insta}>
              <Icon i={InstagramIcon} /> @kalinga_fresh_fish_farm{" "}
              <Icon i={ArrowUpRight01Icon} />
            </a>
          </div>
        </section>
        <section id="products" className="wrap">
          <div className="kicker">What we offer</div>
          <h2>Products & services</h2>
          <div className="options">
            {products.map(([icon, title], i) => (
              <button
                key={title}
                aria-pressed={i === product}
                onClick={() => choose(i)}
              >
                {title}
              </button>
            ))}
          </div>
          <div className="block-pair" aria-live="polite">
            <div>
              <h3>{item[1]}</h3>
              <p>{item[4]}</p>
              <a href={phone} className="farm-btn">
                <Icon i={CallIcon} />
                Enquire by phone
              </a>
            </div>
            <img
              src={"/farm/" + item[3] + ".webp"}
              alt={
                [
                  "A freshly caught tilapia",
                  "Water entering a pond",
                  "Visitors at the farm",
                  "A water pump beside the pond",
                ][product]
              }
              loading="lazy"
            />
          </div>
        </section>
      </main>
      <footer id="contact">
        <div className="wrap">
          <div>
            <h2>Contact the farm</h2>
            <p>Kalinga Fresh Fish Farm · Iringa, Tanzania</p>
          </div>
          <a href={phone}>
            <Icon i={CallIcon} />
            +255 672 411 558
          </a>
          <a href={insta}>
            <Icon i={InstagramIcon} />
            Instagram
          </a>
          <a href="#home">Back to top ↑</a>
        </div>
      </footer>
    </div>
  );
}
