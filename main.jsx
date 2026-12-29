import React, { useState, useRef } from "react";
import { createRoot } from "react-dom/client";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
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
} from "lucide-react";
import "@fontsource-variable/inter";
import "./style.css";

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
  farm: "Kalinga Fresh Fish Farm",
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
const colors = ["#2563eb", "#00a889", "#9256e7", "#ed9220"];
function Trend({ i }) {
  const points = [
    [6, 9, 8, 15, 14, 20, 19, 25, 22, 30, 33],
    [5, 13, 12, 16, 21, 17, 24, 23, 29, 27, 36],
    [6, 12, 9, 21, 17, 22, 29, 21, 24, 30, 35],
    [12, 18, 15, 27, 23, 17, 25, 21, 29, 26, 32],
  ][i].map((v, j) => ({ v }));
  return (
    <AreaChart width={90} height={44} data={points}>
      <defs>
        <linearGradient id={"g" + i} x2="0" y2="1">
          <stop stopColor={colors[i]} stopOpacity=".22" />
          <stop offset="1" stopColor={colors[i]} stopOpacity="0" />
        </linearGradient>
      </defs>
      <Area
        isAnimationActive={false}
        type="monotone"
        dataKey="v"
        stroke={colors[i]}
        strokeWidth={2}
        fill={"url(#g" + i + ")"}
      />
    </AreaChart>
  );
}
function Water({ ponds }) {
  const [m, M] = useState(0),
    [period, P] = useState("Last 24 hours"),
    [unit, U] = useState("All ponds");
  const sample = ponds.filter(
    (p) => (unit === "All ponds" || unit === p.name) && p.values,
  );
  const avg = sample.reduce((s, p) => s + p.values[m], 0) / sample.length;
  const daily = period === "Last 7 days";
  const data = (
    daily
      ? [0.1, -0.6, 0.35, 0.6, -0.4, 0.3, 0]
      : [
          0.2, 0.35, 0.1, 0.24, -0.12, -0.45, -0.32, -0.55, -0.8, -0.68, -0.95,
          -0.6, -0.35, -0.44, 0.2, 0.55, 0.39, 0.78, 0.64, 0.32, 0.53, 0.25,
          0.1, 0.28, 0,
        ]
  ).map((v, i, a) => {
    let d = new Date(
      Date.now() - (a.length - 1 - i) * (daily ? 24 : 1) * 3600000,
    );
    return {
      time: daily
        ? d.toLocaleDateString("en", { weekday: "short" })
        : String(d.getHours()).padStart(2, "0") + ":00",
      value: +(avg + v * [1, 1.5, 0.3][m]).toFixed(2),
    };
  });
  return (
    <section>
      <div className="row flex-wrap gap-2">
        <h2>Water quality</h2>
        <div className="flex gap-2">
          {[
            [unit, U, ["All ponds", ...ponds.map((p) => p.name)]],
            [period, P, ["Last 24 hours", "Last 7 days"]],
          ].map(([v, set, list], i) => (
            <select
              key={i}
              aria-label={i ? "Period" : "Pond"}
              value={v}
              onChange={(e) => set(e.target.value)}
            >
              {list.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </select>
          ))}
        </div>
      </div>
      <div className="tabs">
        {metrics.map((x, i) => (
          <button
            key={x}
            className={m === i ? "selected" : ""}
            onClick={() => M(i)}
          >
            {x}
          </button>
        ))}
      </div>
      {sample.length ? (
        <>
          <div className="my-4 text-xs text-slate-500">
            Simulated trend {units[m] && "(" + units[m] + ")"}
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart
              data={data}
              margin={{ right: 20, left: 0, bottom: 0, top: 6 }}
            >
              <defs>
                <linearGradient id="water" x2="0" y2="1">
                  <stop stopColor="#3386ff" stopOpacity=".24" />
                  <stop offset="1" stopColor="#3386ff" stopOpacity=".015" />
                </linearGradient>
              </defs>
              <CartesianGrid
                stroke="#dde5ef"
                vertical={false}
                strokeDasharray="4 4"
              />
              <XAxis
                dataKey="time"
                interval="preserveStartEnd"
                minTickGap={22}
                dy={9}
                tickLine={false}
                axisLine={false}
              />
              <YAxis
                width={34}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => Number(v.toFixed(2))}
                domain={["auto", "auto"]}
              />
              <Tooltip labelFormatter={(t) => t} />
              <Area
                name={metrics[m]}
                unit={" " + units[m]}
                dataKey="value"
                type="monotone"
                stroke="#2475f6"
                strokeWidth={2.8}
                fill="url(#water)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </>
      ) : (
        <p>No readings yet</p>
      )}
    </section>
  );
}
function App() {
  const [db, set] = useState(
    () => JSON.parse(localStorage.farmDB || "null") || seed,
  );
  const { ponds, tasks, records, market } = db;
  const [page, go] = useState("Dashboard"),
    [menu, toggle] = useState(false),
    [form, F] = useState(""),
    [kind, K] = useState("Feeding"),
    [selected, S] = useState(0);
  const dialog = useRef();
  const pond = ponds[selected];
  const alert = (p) => p.values && p.values[0] < p.limit;
  const alerts = ponds.filter(alert);
  const home = page === "Dashboard";
  const open = (title, index = 0, type = "Feeding") => {
    S(index);
    K(type);
    F(title);
    dialog.current.showModal();
  };
  const save = (patch) => {
    const next = { ...db, ...patch };
    localStorage.farmDB = JSON.stringify(next);
    set(next);
  };
  const visit = (x) => {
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
    const data = Object.fromEntries(new FormData(e.target));
    const i = names.indexOf(data.pond),
      p = ponds[i];
    let patch;
    if (form === "Add record") {
      const amount = Number(data.amount),
        r = { ...data, type: kind, amount };
      let change = {};
      if (kind === "Harvest" || kind === "Mortality") {
        if (amount > p.count)
          return toast.error("Quantity exceeds current stock");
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
      if (names.includes(data.name.trim()) || data.name.trim() === "All ponds")
        return toast.error("Choose a different pond name");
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
      if (ponds.some((q) => q.device === data.device))
        return toast.error("Device already assigned");
      patch = { ponds: update(i, { device: data.device }) };
    } else if (form === "Alert settings")
      patch = {
        sms: !!data.sms,
        ponds: ponds.map((q, j) => ({ ...q, limit: +data[j] })),
      };
    else patch = data;
    save(patch);
    dialog.current.close();
    toast.success("Saved on this device");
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
            defaultValue={initial}
            type={type}
            required
            min={type === "number" ? min : undefined}
            step={type === "number" ? step : undefined}
            max={max}
            pattern={type === "text" ? ".*\\S.*" : undefined}
          />
        )}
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
      <Toaster richColors position="top-center" />
      {menu && (
        <button
          aria-label="Close menu"
          className="fixed inset-0 bg-black/30 z-10"
          onClick={() => toggle(false)}
        />
      )}
      <aside className={menu ? "visibleMenu" : ""}>
        <div className="brand">
          <svg width="37" viewBox="0 0 40 40" fill="#1769ed">
            <path d="M1 9 11 15 Q26 0 39 19 Q24 12 12 24 L1 31 5 20Z" />
            <path fill="#17b8cf" d="M11 27 Q24 15 39 22 Q26 39 11 27" />
            <circle cx="29" cy="13" r="2" fill="white" />
          </svg>
          Afrifishery
        </div>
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
              onClick={() => visit(x)}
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
      <main>
        <header>
          <button
            aria-label="Menu"
            className="lg:hidden"
            onClick={() => toggle(true)}
          >
            <Menu />
          </button>
          <button
            onClick={() => visit("Settings")}
            className="font-semibold min-w-0"
          >
            <Warehouse className="text-blue-600 shrink-0" />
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
            aria-label="Profile"
            onClick={() => visit("Settings")}
          >
            {db.name
              .split(" ")
              .map((x) => x[0])
              .join("")
              .slice(0, 2)}
          </button>
        </header>
        <article>
          <div className="row gap-2">
            <div>
              <h1>{home ? "Farm overview" : page}</h1>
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
            {(home || page === "Water quality") && <Water ponds={ponds} />}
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
                  <div className="grow rounded bg-slate-100 h-1.5">
                    <div
                      className="bg-blue-600 rounded h-full"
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
                {showTasks.slice(0, home ? 4 : undefined).map((t) => (
                  <button
                    key={t.i}
                    className="task"
                    onClick={() =>
                      save({
                        tasks: tasks.map((q, j) =>
                          t.i === j ? { ...q, done: !q.done } : q,
                        ),
                      })
                    }
                  >
                    <span className={t.done ? "box checked" : "box"}>
                      {t.done && <Check size={14} />}
                    </span>
                    <div className="text-left">
                      <b
                        className={t.done ? "line-through text-slate-400" : ""}
                      >
                        {t.name}
                      </b>
                      <p>
                        {t.pond} {!home && t.date}
                      </p>
                    </div>
                    <p className="ml-auto">{t.time}</p>
                  </button>
                ))}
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
                        <th key={x}>{x}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {ponds.map((p, i) =>
                      page === "Alerts" && !alert(p) ? null : (
                        <tr
                          key={p.name}
                          onClick={() => open("Pond details", i)}
                        >
                          <td>
                            <button>
                              <Waves color="#2780e8" size={17} />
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
                      ),
                    )}
                  </tbody>
                </table>
              </div>
              {page === "Alerts" && !alerts.length && <p>No active alerts</p>}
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
              {(page === "Finances" ? financial : records).map((r, i) => (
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
              ))}
              {page === "Finances" && !financial.length && (
                <p>No sales or expenses recorded yet.</p>
              )}
            </section>
          )}
          {page === "Marketplace" && (
            <div className="grid sm:grid-cols-2 gap-4">
              {market.map((l, i) => (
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
            </section>
          )}
        </article>
      </main>
      <dialog ref={dialog} onClose={() => F("")}>
        <form key={form} onSubmit={submit}>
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
                <select value={kind} onChange={(e) => K(e.target.value)}>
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
          {form === "Pond details" ? (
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
          ) : (
            <button className="primary">Save</button>
          )}
        </form>
      </dialog>
    </>
  );
}
createRoot(document.getElementById("root")).render(<App />);
