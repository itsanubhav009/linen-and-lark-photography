export function Wordmark({ className = "" }: { className?: string }) {
  return (
    <span className={`font-display text-[1.375rem] leading-none tracking-[-0.01em] ${className}`}>
      Linen <span className="italic text-olive-ink">&amp;</span> Lark
    </span>
  )
}
