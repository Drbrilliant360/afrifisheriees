import React, { useState, useRef } from "react";
import { Paged, Recovery } from "./ux";
import { Toaster, toast } from "sonner";
import {
  LayoutDashboard,
  Waves,
  Fish,
  ClipboardList,
  RadioTower,
  Store,
  Settings,
  Bell,
  Menu,
  Plus,
  ChevronDown,
  ChevronRight,
  ArrowRight,
  CloudSun,
  Droplets,
  Wheat,
  CalendarDays,
  Check,
  X,
  BookOpen,
  Warehouse,
  Wallet,
  Activity,
} from "./icons";

const nav = {
  Dashboard: LayoutDashboard,
  Ponds: Waves,
  "Fish stock": Fish,
  "Farm records": BookOpen,
  Tasks: ClipboardList,
  "Water quality": Droplets,
  Biosensors: RadioTower,
  Alerts: Bell,
  Marketplace: Store,
  Finances: Wallet,
  Settings,
};
const metrics = ["Dissolved oxygen", "Temperature", "pH"];
const units = ["mg/L", "°C", ""];
const date = (d = new Date()) => d.toLocaleDateString("sv-SE");
const today = date();
const fmt = (n) => n.toLocaleString("en-US");
const pondName = (i) => "Pond 0" + (i + 1);
const seed = {
  farm: "Afrifishery",
  location: "Iringa, Tanzania",
  name: "Amina Hassan",
  role: "Farm manager",
  sms: false,
  ponds: [4200, 3600, 5100, 2800, 4900, 3900].map((count, i) => ({
    name: pondName(i),
    species: i % 3 === 1 ? "African catfish" : "Nile tilapia",
    count,
    weight: [320, 250, 295, 180, 310, 265][i],
    values: [
      [6.9, 26.4, 7.2],
      [6.6, 26, 7.4],
      [4.2, 27, 7.1],
      [7, 26.1, 7.2],
      [6.8, 25, 7.5],
      [6.9, 26, 7.3],
    ][i],
    limit: 5,
    device: "SS-00" + (i + 1),
  })),
  tasks: [
    "Morning feeding",
    "Check oxygen levels",
    "Afternoon feeding",
    "Inspect pond nets",
  ].map((name, i) => ({
    name,
    pond: ["All ponds", "Pond 03", "All ponds", "Pond 05"][i],
    time: ["07:00", "10:30", "14:00", "16:30"][i],
    date: today,
    done: i === 0,
  })),
  records: [
    { type: "Feeding", pond: "Pond 01", amount: 42, date: today },
    { type: "Feeding", pond: "Pond 02", amount: 38, date: today },
    { type: "Feeding", pond: "Pond 04", amount: 45, date: today },
  ],
  market: [
    {
      name: "Nile tilapia",
      price: 8500,
      unit: "kg",
      seller: "Iringa Fish Co.",
    },
    { name: "Floating feed", price: 62000, unit: "bag", seller: "Lake Feeds" },
  ],
};
const types = {
  Feeding: "kg",
  Stocking: "fish",
  Harvest: "fish",
  Mortality: "fish",
  "Average weight": "g",
  Expense: "TZS",
  Sale: "TZS",
  "Water reading": "",
};
const colors = ["#0077b6", "#00a889", "#9256e7", "#ed9220"];
function Trend({ i }) {
  const points = [
    [6, 9, 8, 15, 14, 20, 19, 25, 22, 30, 33],
    [5, 13, 12, 16, 21, 17, 24, 23, 29, 27, 36],
    [6, 12, 9, 21, 17, 22, 29, 21, 24, 30, 35],
    [12, 18, 15, 27, 23, 17, 25, 21, 29, 26, 32],
  ][i]
    .map((v, j) => j * 8.6 + 2 + "," + (42 - v))
    .join(" ");
  return (
    <svg
      className="spark"
      width="90"
      height="44"
      viewBox="0 0 90 44"
      aria-hidden="true"
    >
      <polygon
        points={"2,44 " + points + " 88,44"}
        fill={colors[i]}
        opacity=".09"
      />
      <polyline
        points={points}
        fill="none"
        stroke={colors[i]}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}
const Water = React.lazy(() => import("./Water"));
const route = (name) => name.toLowerCase().replaceAll(" ", "-");
function currentPage() {
  return (
    Object.keys(nav).find((x) => route(x) === location.hash.slice(1)) ||
    "Dashboard"
  );
}
export default function App() {
  const [db, set] = useState(() => {
    const saved = JSON.parse(localStorage.farmDB || "null");
    if (!saved) return seed;
    // Only migrate the previous demo name. Preserve user-defined farm names.
    if (/^Kalinga(?: Fresh Fish Farm)?$/i.test(saved.farm?.trim()))
      saved.farm = seed.farm;
    return saved;
  });
  const { ponds, tasks, records, market } = db;
  const [page, go] = useState(currentPage),
    [menu, toggle] = useState(false),
    [form, F] = useState(""),
    [kind, K] = useState("Feeding"),
    [selected, S] = useState(0);
  const dialog = useRef();
  const [error, fail] = useState("");
  const [issues, setIssues] = useState({});
  const [review, setReview] = useState("");
  const feedback = useRef(null);
  React.useEffect(() => {
    const navigate = () => {
      dialog.current?.close();
      toggle(false);
      go(currentPage());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", navigate);
    return () => window.removeEventListener("hashchange", navigate);
  }, []);
  React.useEffect(() => {
    document.title = page + " · Afrifishery";
  }, [page]);
  React.useEffect(() => {
    if (review || error) feedback.current?.focus();
  }, [review, error]);
  function validate(input) {
    if (!input.name || !input.validity) return;
    const v = input.validity;
    const message = v.valid
      ? ""
      : v.badInput
        ? "Enter a valid number."
        : v.valueMissing
          ? "This field is required."
          : v.patternMismatch
            ? input.name === "confirmation"
              ? "Type DELETE in capital letters."
              : "Enter text, not just spaces."
            : v.stepMismatch
              ? "Enter a whole number."
              : input.validationMessage;
    setIssues((old) => ({ ...old, [input.name]: message }));
  }
  function reject(name, message) {
    setIssues((old) => ({ ...old, [name]: message }));
    dialog.current.querySelector("form").elements.namedItem(name)?.focus();
  }
  function fieldError(name) {
    return (
      issues[name] && (
        <span
          id={"issue-" + encodeURIComponent(name)}
          className="field-error"
          role="alert"
        >
          {issues[name]}
        </span>
      )
    );
  }
  function validityProps(name) {
    return {
      "aria-invalid": !!issues[name],
      "aria-describedby": issues[name]
        ? "issue-" + encodeURIComponent(name)
        : undefined,
    };
  }

  React.useEffect(() => {
    if (!menu) return;
    document.querySelector("aside .active")?.focus();
    const close = () => toggle(false);
    const wide = matchMedia("(min-width:1024px)");
    wide.addEventListener("change", close);
    return () => wide.removeEventListener("change", close);
  }, [menu]);
  React.useEffect(() => {
    if (form)
      dialog.current.querySelector("input,select,button.primary")?.focus();
  }, [form]);
  const pond = ponds[selected];
  const alert = (p) => p.values && p.values[0] < p.limit;
  const alerts = ponds.filter(alert);
  const home = page === "Dashboard";
  const open = (title, index = 0, type = "Feeding") => {
    fail("");
    setIssues({});
    setReview("");
    S(index);
    K(type);
    F(title);
    dialog.current.showModal();
  };
  const save = (patch) => {
    const next = { ...db, ...patch };
    try {
      localStorage.farmDB = JSON.stringify(next);
    } catch {
      const message =
        "Could not save. Check free space and browser storage permissions.";
      if (form) fail(message);
      else toast.error(message);
      return false;
    }
    set(next);
    return true;
  };
  const visit = (x) => {
    if (currentPage() !== x) history.pushState(null, "", "#" + route(x));
    go(x);
    toggle(false);
    window.scrollTo(0, 0);
  };
  const link = (x, label = "View all") => (
    <button className="link" onClick={() => visit(x)}>
      {label}
      <ArrowRight size={15} />
    </button>
  );
  const action =
    {
      Ponds: "Add pond",
      Tasks: "Add task",
      Biosensors: "Connect biosensor",
      Marketplace: "Add listing",
      Settings: "Edit profile",
      Alerts: "Alert settings",
    }[page] || "Add record";
  const showTasks = tasks
    .map((t, i) => ({ ...t, i }))
    .filter((t) => !home || t.date === today)
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const names = ponds.map((p) => p.name);
  const update = (i, patch) =>
    ponds.map((p, j) => (i === j ? { ...p, ...patch } : p));
  function submit(e) {
    e.preventDefault();
    if (!dialog.current.open) return;
    if (!e.currentTarget.checkValidity()) {
      e.currentTarget.querySelector(":invalid")?.focus();
      return;
    }
    if (form === "Delete local profile") {
      try {
        localStorage.removeItem("farmDB");
      } catch {
        return fail("Could not delete data. Check browser permissions.");
      }
      dialog.current.close();
      set(seed);
      visit("Dashboard");
      toast.success("Local profile deleted. Sample farm restored.");
      return;
    }
    const data = Object.fromEntries(
      [...new FormData(e.target)].map(([key, value]) => [key, value.trim()]),
    );
    const i = names.indexOf(data.pond),
      p = ponds[i];
    let patch;
    if (form === "Add record") {
      const amount = Number(data.amount),
        r = { ...data, type: kind, amount };
      let change = {};
      if (kind === "Harvest" || kind === "Mortality") {
        if (amount > p.count)
          return reject(
            "amount",
            "Quantity exceeds current stock. Enter up to " +
              fmt(p.count) +
              " fish.",
          );
        change.count = p.count - amount;
      }
      if (kind === "Stocking") change.count = p.count + amount;
      if (kind === "Average weight") change.weight = amount;
      if (kind === "Water reading") {
        r.values = metrics.map((x) => +data[x]);
        change = { values: r.values, source: "Manual" };
      }
      patch = { ponds: update(i, change), records: [r, ...records] };
    } else if (form === "Add task") patch = { tasks: [...tasks, data] };
    else if (form === "Add pond") {
      if (
        [...names, "All ponds"].some(
          (n) => n.toLowerCase() === data.name.toLowerCase(),
        )
      )
        return reject("name", "This name is in use. Choose another pond name.");
      patch = {
        ponds: [
          ...ponds,
          {
            ...data,
            name: data.name.trim(),
            count: +data.count,
            weight: +data.weight,
            limit: +data.limit,
          },
        ],
      };
    } else if (form === "Add listing")
      patch = {
        market: [{ ...data, price: +data.price, seller: db.name }, ...market],
      };
    else if (form === "Connect biosensor") {
      if (
        ponds.some((q) => q.device?.toLowerCase() === data.device.toLowerCase())
      )
        return reject(
          "device",
          "Device already assigned. Check the ID or choose another device.",
        );
      patch = { ponds: update(i, { device: data.device }) };
    } else if (form === "Alert settings")
      patch = {
        sms: !!data.sms,
        ponds: ponds.map((q, j) => ({ ...q, limit: +data[j] })),
      };
    else patch = data;
    if (!review) {
      if (form === "Connect biosensor" && p.device)
        return setReview(
          "Replace " +
            p.device +
            " with " +
            data.device +
            " on " +
            p.name +
            "?",
        );
      if (
        form === "Add record" &&
        ["Sale", "Expense", "Harvest", "Mortality"].includes(kind)
      )
        return setReview(
          "Record " +
            kind.toLowerCase() +
            " of " +
            fmt(+data.amount) +
            " " +
            types[kind] +
            " for " +
            p.name +
            " on " +
            data.date +
            "?",
        );
    }
    if (!save(patch)) return;
    dialog.current.close();
    toast.success(
      {
        "Add record": kind + " recorded",
        "Add task": "Task added",
        "Add listing": "Listing added",
        "Add pond": "Pond added",
        "Edit profile": "Profile updated",
        "Connect biosensor": "Device assignment saved",
        "Alert settings": "Alert settings saved",
      }[form] || "Changes saved",
    );
  }
  function field(
    label,
    name,
    initial = "",
    type = "text",
    min = 0,
    step = "any",
    max = undefined,
  ) {
    return (
      <label>
        {label}
        {Array.isArray(type) ? (
          <select name={name} defaultValue={initial} required>
            {type.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        ) : (
          <input
            name={name}
            {...validityProps(name)}
            defaultValue={initial}
            type={type}
            required
            min={type === "number" ? min : undefined}
            step={type === "number" ? step : undefined}
            max={
              max ?? (type === "number" ? Number.MAX_SAFE_INTEGER : undefined)
            }
            maxLength={type === "text" ? 80 : undefined}
            pattern={type === "text" ? ".*\\S.*" : undefined}
          />
        )}
        {fieldError(name)}
      </label>
    );
  }
  const pick = field("Pond", "pond", pond.name, names);
  const financial = records.filter((r) => ["Sale", "Expense"].includes(r.type));
  const sum = (type, rows = records) =>
    rows.filter((r) => r.type === type).reduce((a, r) => a + r.amount, 0);
  const total = ponds.reduce((s, p) => s + p.count, 0);
  const weight = ponds.reduce((s, p) => s + p.weight * p.count, 0) / 1000;
  return (
    <>
      <Toaster richColors position="bottom-center" />
      {menu && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 bg-black/30 z-10"
          onClick={() => toggle(false)}
        />
      )}
      <aside
        id="navigation"
        onKeyDown={(e) => {
          if (menu && e.key === "Escape") {
            toggle(false);
            requestAnimationFrame(() =>
              document.querySelector('[aria-label="Menu"]').focus(),
            );
          }
        }}
        className={menu ? "visibleMenu" : ""}
      >
        <button
          className="drawer-close"
          aria-label="Close navigation"
          onClick={() => toggle(false)}
        >
          <X />
        </button>
        <a
          href="#home"
          aria-label="Afrifishery – return to farm homepage"
          className="brand"
        >
          <img src="/afrifishery.svg" width="37" height="37" alt="" />
          Afrifishery
        </a>
        {Object.entries(nav).map(([x, Icon], i) => (
          <React.Fragment key={x}>
            {[0, 5, 8].includes(i) && (
              <small>
                {{ 0: "Farm management", 5: "Monitoring", 8: "Business" }[i]}
              </small>
            )}
            <button
              className={
                "nav " +
                (page === x ? "active" : "") +
                (x === "Settings" ? " mt-auto border-t border-slate-100" : "")
              }
              aria-current={page === x ? "page" : undefined}
              onClick={() => {
                visit(x);
                requestAnimationFrame(() =>
                  document.querySelector("h1").focus(),
                );
              }}
            >
              <Icon />
              {x}
              {x === "Alerts" && !!alerts.length && (
                <b className="badge">{alerts.length}</b>
              )}
            </button>
          </React.Fragment>
        ))}
      </aside>
      <main inert={menu}>
        <header>
          <button
            aria-label="Menu"
            aria-expanded={menu}
            aria-controls="navigation"
            className="lg:hidden"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <button
            onClick={() => visit("Settings")}
            className="font-semibold min-w-0"
          >
            <Warehouse className="text-[var(--blue)] shrink-0" />
            <span className="truncate">{db.farm}</span>
            <ChevronDown size={15} />
          </button>
          <div className="ml-auto hidden sm:flex gap-2 items-center text-slate-500">
            <CloudSun color="#eea326" />
            26°C · {db.location}
          </div>
          <button
            className="relative max-sm:ml-auto"
            aria-label="Alerts"
            onClick={() => visit("Alerts")}
          >
            <Bell />
            {!!alerts.length && <i className="dot" />}
          </button>
          <button
            className="avatar"
            title="Profile"
            onClick={() => visit("Settings")}
          >
            {db.name
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
            <span className="sr-only"> Profile</span>
          </button>
        </header>
        <article>
          <div className="row gap-2">
            <div>
              <h1 tabIndex={-1}>{home ? "Farm overview" : page}</h1>
              <p className="flex items-center gap-2">
                <CalendarDays size={15} />
                {new Date().toLocaleDateString("en-GB", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </p>
            </div>
            <button
              className="primary"
              onClick={() =>
                open(
                  action,
                  0,
                  {
                    "Water quality": "Water reading",
                    Finances: "Expense",
                    "Fish stock": "Stocking",
                  }[page],
                )
              }
            >
              <Plus size={18} />
              {action}
            </button>
          </div>
          {home && (
            <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
              {[
                [Fish, "Total fish", fmt(total), ""],
                [
                  Waves,
                  "Active ponds",
                  ponds.filter((p) => p.count).length,
                  "",
                ],
                [Activity, "Est. biomass", fmt(Math.round(weight)), "kg"],
                [
                  Wheat,
                  "Feed today",
                  fmt(
                    sum(
                      "Feeding",
                      records.filter((r) => r.date === today),
                    ),
                  ),
                  "kg",
                ],
              ].map(([Icon, title, value, u], i) => (
                <section key={title} className="stat">
                  <div className="flex items-center gap-3 font-medium text-slate-600">
                    <span
                      className="icon"
                      style={{ color: colors[i], background: colors[i] + "14" }}
                    >
                      <Icon />
                    </span>
                    {title}
                  </div>
                  <div className="row mt-3">
                    <strong>
                      {value} <em>{u}</em>
                    </strong>
                    <Trend i={i} />
                  </div>
                </section>
              ))}
            </div>
          )}
          <div className={home ? "panels" : "contents"}>
            {(home || page === "Water quality") && (
              <Recovery label="water trends">
                <React.Suspense
                  fallback={
                    <section role="status" className="min-h-80">
                      Loading water trends…
                      <progress aria-label="Loading water trends" />
                    </section>
                  }
                >
                  <Water ponds={ponds} metrics={metrics} units={units} />
                </React.Suspense>
              </Recovery>
            )}
            {(home || page === "Tasks") && (
              <section>
                <div className="row">
                  <h2>{home ? "Today’s tasks" : "Task schedule"}</h2>
                  <button className="link" onClick={() => open("Add task")}>
                    <Plus size={16} />
                    Add task
                  </button>
                </div>
                <div className="row my-4 gap-4">
                  <div
                    role="progressbar"
                    aria-label="Task completion"
                    aria-valuemin={0}
                    aria-valuenow={showTasks.filter((t) => t.done).length}
                    aria-valuemax={showTasks.length || 1}
                    className="grow rounded bg-slate-100 h-1.5"
                  >
                    <div
                      className="bg-[var(--blue)] rounded h-full"
                      style={{
                        width:
                          (100 * showTasks.filter((t) => t.done).length) /
                            (showTasks.length || 1) +
                          "%",
                      }}
                    />
                  </div>
                  <p>
                    {showTasks.filter((t) => t.done).length}/{showTasks.length}{" "}
                    done
                  </p>
                </div>
                <Paged
                  key={page + tasks.length}
                  items={home ? showTasks.slice(0, 4) : showTasks}
                  empty="No tasks scheduled. Add a task to get started."
                >
                  {(rows) =>
                    rows.map((t) => (
                      <button
                        key={t.i}
                        className="task"
                        aria-pressed={!!t.done}
                        onClick={(event) => {
                          if (event.detail > 1) return;
                          if (
                            save({
                              tasks: tasks.map((q, j) =>
                                t.i === j ? { ...q, done: !q.done } : q,
                              ),
                            })
                          )
                            toast.success(
                              t.done ? "Task reopened" : "Task completed",
                            );
                        }}
                      >
                        <span className={t.done ? "box checked" : "box"}>
                          {t.done && <Check size={14} />}
                        </span>
                        <div className="text-left">
                          <b
                            className={
                              t.done ? "line-through text-slate-600" : ""
                            }
                          >
                            {t.name}
                          </b>
                          <p>
                            {t.pond} {!home && t.date}
                          </p>
                        </div>
                        <p className="ml-auto">{t.time}</p>
                      </button>
                    ))
                  }
                </Paged>
                {home && (
                  <div className="flex justify-center mt-3">
                    {link("Tasks", "View all tasks")}
                  </div>
                )}
              </section>
            )}
          </div>
          {(home ||
            [
              "Ponds",
              "Fish stock",
              "Water quality",
              "Biosensors",
              "Alerts",
            ].includes(page)) && (
            <section>
              <div className="row mb-4">
                <h2>
                  {page === "Alerts"
                    ? "Oxygen alerts"
                    : page === "Biosensors"
                      ? "SamakiSense pond buoys"
                      : "Pond overview"}
                </h2>
                {home && link("Ponds", "View all ponds")}
              </div>
              {page === "Alerts" && (
                <p>
                  Verify low readings with a reference meter and inspect
                  aeration. Demo thresholds are adjustable by pond. SMS preview{" "}
                  {db.sms ? "enabled" : "off"}.
                </p>
              )}
              <Paged
                key={page + ponds.length}
                items={page === "Alerts" ? alerts : ponds}
                empty={
                  page === "Alerts"
                    ? "No active alerts"
                    : "No ponds yet. Add a pond to get started."
                }
              >
                {(rows) => (
                  <div className="overflow-x-auto">
                    <table>
                      <thead>
                        <tr>
                          {[
                            "Pond",
                            "Species",
                            "Fish count",
                            "Avg. weight",
                            "Oxygen",
                            "Temp.",
                            "pH",
                            home ? "Status" : "Source",
                            "",
                          ].map((x) => (
                            <th key={x}>
                              {x || (
                                <span className="sr-only">Pond details</span>
                              )}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {rows.map((p) => (
                          <tr
                            key={p.name}
                            onClick={() =>
                              open("Pond details", ponds.indexOf(p))
                            }
                          >
                            <td>
                              <button>
                                <Waves color="#0077b6" size={17} />
                                {p.name}
                              </button>
                            </td>
                            <td>{p.species}</td>
                            <td data-label="Fish count">{fmt(p.count)}</td>
                            <td data-label="Avg. weight">{p.weight} g</td>
                            {metrics.map((x, j) => (
                              <td
                                key={x}
                                data-label={["Oxygen", "Temp.", "pH"][j]}
                              >
                                {p.values ? p.values[j] + " " + units[j] : "—"}
                              </td>
                            ))}
                            <td>
                              {home ? (
                                <span
                                  className={"pill " + (alert(p) ? "warn" : "")}
                                >
                                  {!p.values
                                    ? "Unmeasured"
                                    : alert(p)
                                      ? "Low oxygen"
                                      : "Normal"}
                                </span>
                              ) : page === "Biosensors" ? (
                                p.device || "Unpaired"
                              ) : (
                                p.source || p.device || "—"
                              )}
                            </td>
                            <td>
                              <ChevronRight size={16} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </Paged>
            </section>
          )}
          {page === "Finances" && (
            <section>
              <h2>Net sales less expenses</h2>
              <strong>TZS {fmt(sum("Sale") - sum("Expense"))}</strong>
            </section>
          )}
          {["Farm records", "Finances"].includes(page) && (
            <section>
              <h2>Activity log</h2>
              <Paged
                key={page + records.length}
                items={page === "Finances" ? financial : records}
                empty={
                  page === "Finances"
                    ? "No sales or expenses recorded yet."
                    : "No farm records yet. Add a record to get started."
                }
              >
                {(rows) =>
                  rows.map((r, i) => (
                    <div className="row py-4 border-b border-slate-100" key={i}>
                      <div>
                        <b>{r.type}</b>
                        <p>
                          {r.pond} · {r.date}
                        </p>
                      </div>
                      {r.values
                        ? r.values.join(" / ")
                        : fmt(r.amount) + " " + types[r.type]}
                    </div>
                  ))
                }
              </Paged>
            </section>
          )}
          {page === "Marketplace" && (
            <Paged
              key={market.length}
              items={market}
              empty="No products listed yet."
            >
              {(rows) => (
                <div className="grid sm:grid-cols-2 gap-4">
                  {rows.map((l, i) => (
                    <section key={i}>
                      <h2>{l.name}</h2>
                      <p>{l.seller}</p>
                      <b>
                        TZS {fmt(l.price)} / {l.unit}
                      </b>
                    </section>
                  ))}
                </div>
              )}
            </Paged>
          )}
          {page === "Settings" && (
            <section>
              <h2>
                {db.name} · {db.role}
              </h2>
              <p>
                {db.farm} · {db.location}
              </p>
              <button
                className="link mt-6"
                onClick={() => open("Alert settings")}
              >
                Alert settings
              </button>
              <button
                className="mt-6 text-red-800"
                onClick={() => open("Delete local profile")}
              >
                Delete local profile
              </button>
            </section>
          )}
        </article>
      </main>
      <dialog aria-label={form} ref={dialog} onClose={() => F("")}>
        <form
          key={form}
          noValidate
          onInvalid={(e) => {
            e.preventDefault();
            validate(e.target);
          }}
          onBlur={(e) => {
            if (!issues[e.target.name]) validate(e.target);
          }}
          onChange={() => setReview("")}
          onInput={(e) => {
            fail("");
            setReview("");
            if (issues[e.target.name]) validate(e.target);
          }}
          onSubmit={submit}
        >
          <div className="row">
            <h2>{form}</h2>
            <button
              type="button"
              aria-label="Close"
              onClick={() => dialog.current.close()}
            >
              <X />
            </button>
          </div>
          {form === "Add record" && (
            <>
              <label>
                Record type
                <select
                  value={kind}
                  onChange={(e) => {
                    setIssues({});
                    setReview("");
                    K(e.target.value);
                  }}
                >
                  {Object.keys(types).map((x) => (
                    <option key={x}>{x}</option>
                  ))}
                </select>
              </label>
              {pick}
              {field("Date", "date", today, "date", 0, 1, today)}
              {kind === "Water reading"
                ? metrics.map((x, i) => (
                    <div key={x}>
                      {field(
                        x + " " + units[i],
                        x,
                        "",
                        "number",
                        0,
                        "any",
                        i === 2 ? 14 : undefined,
                      )}
                    </div>
                  ))
                : field(
                    "Amount (" + types[kind] + ")",
                    "amount",
                    "",
                    "number",
                    types[kind] === "fish" ? 1 : 0.01,
                    types[kind] === "fish" ? 1 : "any",
                  )}
            </>
          )}
          {form === "Add pond" && (
            <>
              {field("Pond name", "name")}
              {field("Species", "species")}
              {field("Fish count", "count", 0, "number", 0, 1)}
              {field("Average weight (g)", "weight", 0, "number")}
              {field("Oxygen alert below (mg/L)", "limit", "", "number")}
            </>
          )}
          {form === "Add task" && (
            <>
              {field("Task", "name")}
              {field("Pond", "pond", "All ponds", ["All ponds", ...names])}
              {field("Date", "date", today, "date")}
              {field("Time", "time", "", "time")}
            </>
          )}
          {form === "Connect biosensor" && (
            <>
              {pick}
              {field("SamakiSense device ID", "device")}
              <p>
                Demo pairing replaces the assigned device. No hardware
                connection is made.
              </p>
            </>
          )}
          {form === "Edit profile" && (
            <>
              {field("Name", "name", db.name)}
              {field("Role", "role", db.role, [
                "Farm manager",
                "Farmer",
                "Buyer",
                "Supplier",
              ])}
              {field("Farm", "farm", db.farm)}
              {field("Location", "location", db.location)}
            </>
          )}
          {form === "Alert settings" && (
            <>
              <p>
                Low oxygen thresholds in mg/L. Confirm appropriate levels with
                your aquaculture specialist.
              </p>
              {ponds.map((p, i) => (
                <div key={i}>{field(p.name, i, p.limit, "number")}</div>
              ))}
              <label>
                <input name="sms" type="checkbox" defaultChecked={db.sms} /> SMS
                preview only
              </label>
              {alerts.map((p) => (
                <p key={p.name}>
                  {p.name} · Oksijeni iko chini. Hakiki kipimo.
                </p>
              ))}
            </>
          )}
          {form === "Add listing" && (
            <>
              {field("Product", "name")}
              {field("Price (TZS)", "price", "", "number", 1)}
              {field("Unit", "unit", "kg", ["kg", "bag", "piece"])}
            </>
          )}
          {error && (
            <p
              ref={feedback}
              tabIndex={-1}
              role="alert"
              className="text-red-800"
            >
              {error}
            </p>
          )}
          {form === "Delete local profile" ? (
            <>
              <p>
                This permanently removes your profile and all farm records,
                tasks, settings and listings from this browser. The sample farm
                will reopen.
              </p>
              <label>
                Type DELETE to confirm
                <input
                  name="confirmation"
                  {...validityProps("confirmation")}
                  required
                  pattern="DELETE"
                  autoComplete="off"
                />
                {fieldError("confirmation")}
              </label>
              <button className="primary bg-red-800!">Delete local data</button>
            </>
          ) : form === "Pond details" ? (
            <>
              <h2>
                {pond.name} · {pond.species}
              </h2>
              <p>
                {fmt(pond.count)} fish · {pond.weight} g average
              </p>
              <p>SamakiSense · {pond.device || "Unpaired"}</p>
              {metrics.map((x, j) => (
                <div key={x} className="row">
                  {x}
                  <b>
                    {pond.values?.[j] ?? "—"} {units[j]}
                  </b>
                </div>
              ))}
              {alert(pond) && (
                <p className="text-orange-700">
                  Low oxygen. Verify with a reference meter.
                </p>
              )}
              <button
                type="button"
                className="primary"
                onClick={() => open("Add record", selected)}
              >
                Add record
              </button>
            </>
          ) : review ? (
            <>
              <div
                className="review"
                role="status"
                ref={feedback}
                tabIndex={-1}
              >
                <b>Step 2 of 2 · Review</b>
                <p>{review}</p>
              </div>
              <button
                className="primary"
                onClick={(e) => {
                  if (e.detail > 1) e.preventDefault();
                }}
              >
                Confirm
              </button>
              <button
                type="button"
                className="link justify-center"
                onClick={() => setReview("")}
              >
                Back to editing
              </button>
            </>
          ) : (
            <button className="primary">Save</button>
          )}
        </form>
      </dialog>
    </>
  );
}
