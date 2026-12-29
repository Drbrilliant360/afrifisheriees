import React from "react";
export class Recovery extends React.Component {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <section role="alert">
        <h2>Couldn’t load {this.props.label}</h2>
        <p>
          Check your connection and browser storage, then reload. Your saved
          data has not been changed.
        </p>
        <button className="link" onClick={() => location.reload()}>
          Reload
        </button>
      </section>
    );
  }
}
export function Paged({ items, children, empty, size = 10 }) {
  const [index, setIndex] = React.useState(0);
  const start = React.useRef(null);
  const pages = Math.ceil(items.length / size);
  if (!pages) return <p className="py-4">{empty}</p>;
  const current = Math.min(index, pages - 1);
  function move(to) {
    setIndex(to);
    start.current.focus({ preventScroll: true });
    start.current.scrollIntoView({ block: "start" });
  }
  return (
    <div className="col-span-full" ref={start} tabIndex={-1}>
      {children(items.slice(current * size, (current + 1) * size))}
      {pages > 1 && (
        <nav aria-label="Pagination" className="row mt-4">
          <button
            className="link"
            disabled={!current}
            onClick={() => move(current - 1)}
          >
            Previous
          </button>
          <span aria-live="polite">
            {current + 1} of {pages}
          </span>
          <button
            className="link"
            disabled={current + 1 === pages}
            onClick={() => move(current + 1)}
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
