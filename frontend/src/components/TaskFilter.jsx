export function TaskFilter({ value, onChange }) {
  const options = [
    { id: "all", label: "All" },
    { id: "pending", label: "Pending" },
    { id: "completed", label: "Completed" },
  ];

  return (
    <div className="filter-bar" role="group" aria-label="Filter by status">
      {options.map((opt) => (
        <button
          key={opt.id}
          type="button"
          className={`filter-bar__btn ${value === opt.id ? "is-active" : ""}`}
          onClick={() => onChange(opt.id)}
        >
          {opt.label}
        </button>
      ))}
    </div>
  );
}
