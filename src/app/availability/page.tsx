import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { AvailabilityChecker, CheckerSkeleton } from "@/components/availability-checker"

export const metadata: Metadata = {
  title: "Check your date",
  description: "Pick your wedding date and see instantly whether it's available, has one slot left or is booked.",
  alternates: { canonical: "/availability" },
}

export default function AvailabilityPage() {
  return (
    <>
      <PageIntro label="Availability" title={<>Is your date <em className="italic text-olive-ink">free?</em></>} lede="The diary below is live. Pick a date for an instant answer, then send an enquiry with the date already filled in." />
      <section className="ll-container" aria-label="Availability checker">
        <Suspense fallback={<CheckerSkeleton />}>
          <AvailabilityChecker />
        </Suspense>
      </section>
    </>
  )
}
