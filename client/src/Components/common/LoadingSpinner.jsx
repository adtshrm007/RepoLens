export default function LoadingSpinner({ fullPage = false, size = "md" }) {
  const sizes = { sm: "w-4 h-4", md: "w-7 h-7", lg: "w-10 h-10" };

  const spinner = (
    <div className={`${sizes[size] || sizes.md} relative`}>
      <div className="absolute inset-0 rounded-full border-2 border-[var(--border-default)]" />
      <div className="absolute inset-0 rounded-full border-2 border-transparent border-t-[var(--accent)] animate-spin" />
    </div>
  );

  if (fullPage) {
    return (
      <div className="min-h-screen bg-[var(--bg-app)] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          {spinner}
          <p className="text-[var(--text-tertiary)] text-xs font-mono uppercase tracking-widest m-0">
            Loading
          </p>
        </div>
      </div>
    );
  }

  return spinner;
}
