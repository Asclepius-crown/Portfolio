export default function SceneFallback() {
  return (
    <div
      className="relative grid h-full w-full place-items-center"
      aria-hidden="true"
    >
      <div className="aspect-square w-[62%] rounded-full border border-[var(--line)]" />
      <div className="absolute aspect-square w-[46%] rotate-45 rounded-[38%] border border-[var(--muted)] opacity-45 motion-safe:animate-[spin_24s_linear_infinite]" />
      <div className="absolute aspect-square w-[24%] rounded-full border border-[var(--accent)] opacity-25" />
    </div>
  )
}
