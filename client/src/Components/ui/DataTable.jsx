import { SkeletonTable } from "./Skeleton.jsx";

export function DataTable({
  columns = [],
  data = [],
  rowKey = (row, idx) => row.id ?? idx,
  onRowClick,
  loading = false,
  emptyState = null,
  minWidth = "640px",
  className = "",
}) {
  if (loading) {
    return (
      <div className="p-4 border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)]">
        <SkeletonTable rows={5} />
      </div>
    );
  }

  if (!data || data.length === 0) {
    return emptyState ? (
      emptyState
    ) : (
      <div className="p-8 text-center text-xs text-[var(--text-tertiary)] border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)]">
        No records found.
      </div>
    );
  }

  return (
    <div
      data-v3-reveal
      className={`border border-[var(--border-default)] rounded-[var(--radius-lg)] bg-[var(--surface-1)] overflow-hidden ${className}`}
      style={{ boxShadow: "var(--shadow-xs)" }}
    >
      <div className="overflow-x-auto custom-scrollbar">
        <table className="w-full border-collapse text-left" style={{ minWidth }}>
          <thead>
            <tr className="bg-[var(--surface-2)] border-b border-[var(--border-default)]">
              {columns.map((col) => (
                <th
                  key={col.key}
                  style={{ width: col.width }}
                  className={`px-4 py-2.5 font-mono text-[10px] font-semibold text-[var(--text-secondary)] uppercase tracking-[0.08em] whitespace-nowrap ${
                    col.align === "right"
                      ? "text-right"
                      : col.align === "center"
                      ? "text-center"
                      : "text-left"
                  }`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-subtle)]">
            {data.map((row, idx) => (
              <tr
                key={typeof rowKey === "function" ? rowKey(row, idx) : row[rowKey]}
                onClick={onRowClick ? () => onRowClick(row) : undefined}
                className={`transition-colors duration-[var(--transition-fast)] ${
                  onRowClick
                    ? "cursor-pointer hover:bg-[var(--surface-elevated)]"
                    : "hover:bg-[var(--surface-2)]"
                }`}
              >
                {columns.map((col) => (
                  <td
                    key={col.key}
                    className={`px-4 py-3 text-[13px] text-[var(--text-primary)] ${
                      col.align === "right"
                        ? "text-right"
                        : col.align === "center"
                        ? "text-center"
                        : "text-left"
                    } ${col.className || ""}`}
                  >
                    {col.render ? col.render(row, idx) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default DataTable;
