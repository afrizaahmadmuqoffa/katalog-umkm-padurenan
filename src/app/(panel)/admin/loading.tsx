export default function AdminLoading() {
  return (
    <div aria-busy="true" aria-live="polite">
      <div className="mb-3 h-3 w-44 rounded-[2px] bg-border" />
      <div className="mb-6 h-12 w-64 rounded-[3px] bg-surface" />
      <div className="mt-6 grid grid-cols-3 gap-3.5">
        <div className="h-[78px] rounded-[4px] border-[1.5px] border-border bg-surface" />
        <div className="h-[78px] rounded-[4px] border-[1.5px] border-border bg-surface" />
        <div className="h-[78px] rounded-[4px] border-[1.5px] border-border bg-surface" />
      </div>
      <div className="mt-5 h-[280px] rounded-[5px] border-[1.5px] border-border bg-paper" />
      <span className="sr-only">Memuat data admin...</span>
    </div>
  );
}
