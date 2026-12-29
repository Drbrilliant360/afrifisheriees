import { useButtonMotion } from "./motion";
import React from "react";
import { createRoot } from "react-dom/client";
import { Recovery } from "./ux";
import "@fontsource-variable/inter";
import "./style.css";
import Landing from "./Landing";
const Dashboard = React.lazy(() => import("./main"));
const isPublic = () =>
  ["", "#home", "#products", "#farm", "#contact"].includes(location.hash);
function Site() {
  const [landing, setLanding] = React.useState(isPublic);
  useButtonMotion(landing);
  React.useEffect(() => {
    const change = () => {
      setLanding(isPublic());
      requestAnimationFrame(() => {
        const anchor = document.getElementById(location.hash.slice(1));
        if (anchor) anchor.scrollIntoView();
        else window.scrollTo(0, 0);
      });
    };
    change();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, []);
  return landing ? (
    <Landing />
  ) : (
    <Recovery label="your farm">
      <React.Suspense
        fallback={
          <div role="status" className="p-8">
            Opening farm dashboard…
            <progress />
          </div>
        }
      >
        <Dashboard />
      </React.Suspense>
    </Recovery>
  );
}
createRoot(document.getElementById("root")).render(<Site />);
