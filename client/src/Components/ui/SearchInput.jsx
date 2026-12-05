import { forwardRef } from "react";
import Input from "./Input.jsx";

export const SearchInput = forwardRef(function SearchInput(
  { value = "", onChange, onClear, placeholder = "Search...", shortcut, size = "md", className = "", ...props },
  ref
) {
  return (
    <Input
      ref={ref}
      type="text"
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      size={size}
      className={className}
      leftIcon={
        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={1.75} viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
        </svg>
      }
      rightElement={
        value && onClear ? (
          <button
            type="button"
            onClick={onClear}
            aria-label="Clear search"
            className="text-[var(--text-tertiary)] hover:text-[var(--text-primary)] p-0.5 rounded cursor-pointer transition-colors"
          >
            <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        ) : shortcut ? (
          <kbd className="font-mono text-[10px] text-[var(--text-tertiary)] bg-[var(--surface-elevated)] border border-[var(--border-default)] px-1.5 py-0.5 rounded-[var(--radius-xs)] pointer-events-none">
            {shortcut}
          </kbd>
        ) : null
      }
      {...props}
    />
  );
});

export default SearchInput;
