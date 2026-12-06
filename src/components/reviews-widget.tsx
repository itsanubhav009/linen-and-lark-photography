/**
 * Google reviews placeholder in its honest, not-connected state.
 * Real reviews load only once the studio connects its Google Business Profile.
 */
export function ReviewsWidget() {
  return (
    <div className="border border-dashed border-ink-2/50 p-6 md:p-8" data-testid="reviews-widget">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="font-medium">Google reviews</p>
        <span className="inline-flex items-center gap-2 bg-paper-3 px-2.5 py-1 text-xs font-semibold uppercase tracking-[0.12em] text-muted">
          <span className="size-1.5 rounded-full bg-muted" aria-hidden="true" /> Not connected
        </span>
      </div>
      <p className="mt-4 max-w-prose text-ink-2">
        Reviews appear here once the studio connects its Google Business Profile, each linking to the original. We don&rsquo;t show quotes or star ratings we can&rsquo;t link to.
      </p>
    </div>
  )
}
