import type { Metadata } from "next"
import { Suspense } from "react"
import { PageIntro } from "@/components/page-intro"
import { EnquiryForm } from "@/components/enquiry-form"
import { studio } from "@/lib/site"

export const metadata: Metadata = {
  title: "Enquire",
  description: "Tell us about your wedding: date, venue, package and add-ons. We reply within one working day.",
  alternates: { canonical: "/enquire" },
}

export default function EnquirePage() {
  return (
    <>
      <PageIntro label="Enquire" title={<>Tell us about <em className="italic text-olive-ink">the day.</em></>} lede={<>Two minutes, no commitment. Prefer to talk? Call <a href={studio.phoneHref} className="ll-link">{studio.phoneDisplay}</a> or email <a href={`mailto:${studio.email}`} className="ll-link">{studio.email}</a>.</>} />
      <section className="ll-container" aria-label="Enquiry form">
        <Suspense fallback={<div className="min-h-[60rem]" aria-busy="true" />}>
          <EnquiryForm />
        </Suspense>
      </section>
    </>
  )
}
