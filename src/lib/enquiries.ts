"use client"

import { createStore } from "./store"
import type { AddOnId, PackageId } from "./packages"

export type EnquiryStatus = "new" | "replied" | "booked" | "declined"
export type Enquiry = {
  id: string
  createdAt: string
  names: string
  email: string
  phone: string
  date: string
  dateState: string
  venue: string
  guests: string
  package: PackageId
  addons: AddOnId[]
  heardFrom: string
  message: string
  status: EnquiryStatus
  sample?: boolean
}

/** Sample enquiries so /admin is never empty. Clearly flagged as sample. */
export const sampleEnquiries: Enquiry[] = [
  { id: "LL-7Q2D", createdAt: "2026-11-28T09:12:00Z", names: "Ellie & Marcus", email: "ellie@example.com", phone: "07700 900127", date: "2027-08-14", dateState: "limited", venue: "Barn near Frome", guests: "90", package: "the-day", addons: ["album"], heardFrom: "A friend's wedding", message: "Ceremony at 1pm, we'd love some golden-hour portraits in the field behind the barn.", status: "replied", sample: true },
  { id: "LL-3KF8", createdAt: "2026-12-01T18:40:00Z", names: "Ruth & Ade", email: "ruth@example.com", phone: "", date: "2027-05-22", dateState: "available", venue: "Registry office, Bristol, then a pub", guests: "24", package: "elopement", addons: ["film"], heardFrom: "Instagram", message: "Small and relaxed. Is film possible on the shorter package?", status: "new", sample: true },
  { id: "LL-9WJ4", createdAt: "2026-12-03T11:05:00Z", names: "Sophie & Kit", email: "sophie@example.com", phone: "07700 900583", date: "2027-09-25", dateState: "available", venue: "Country house, Wiltshire", guests: "140", package: "whole-story", addons: ["extra-hour", "slideshow"], heardFrom: "Venue recommendation", message: "Two locations: church in the village, reception at the house.", status: "booked", sample: true },
]

export const enquiryStore = createStore<Enquiry[]>("ll.enquiries", [])
export const statusStore = createStore<Record<string, EnquiryStatus>>("ll.enquiry-status", {})

export function newRef() {
  const chars = "ABCDEFGHJKMNPQRSTUVWXYZ23456789"
  let s = "LL-"
  for (let i = 0; i < 4; i++) s += chars[Math.floor(Math.random() * chars.length)]
  return s
}
