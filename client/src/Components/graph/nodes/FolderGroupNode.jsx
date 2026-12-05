import { memo } from "react";

const FolderGroupNode = memo(function FolderGroupNode({ data }) {
  const { label, fileCount } = data;

  return (
    <div
      className="w-full h-full rounded-[var(--radius-lg)] border border-dashed border-[var(--border-strong)] bg-[var(--surface-2)]/65 pointer-events-none"
      style={{ boxShadow: "var(--shadow-xs)" }}
    >
      <div className="px-3 py-1.5 border-b border-[var(--border-subtle)] flex items-center justify-between gap-2 bg-[var(--surface-1)]/80 rounded-t-[var(--radius-lg)]">
        <span className="font-mono text-[11px] font-semibold text-[var(--text-primary)] truncate">
          {label}
        </span>
        <span className="font-mono text-[10px] text-[var(--text-tertiary)] shrink-0">
          {fileCount} {fileCount === 1 ? "file" : "files"}
        </span>
      </div>
    </div>
  );
});

export default FolderGroupNode;
