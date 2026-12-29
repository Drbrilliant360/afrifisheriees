import React, { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
export default function Water({ ponds, metrics, units }) {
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
            aria-pressed={m === i}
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
          <span className="sr-only">
            {metrics[m]} ranges from {Math.min(...data.map((d) => d.value))} to{" "}
            {Math.max(...data.map((d) => d.value))} {units[m]}
          </span>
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
                stroke="#1761d8"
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
