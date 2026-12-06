"use client"

import { createStore } from "./store"
import type { Status } from "./calendar"

/** Calendar changes made in /admin, kept in this browser. */
export const overrideStore = createStore<Record<string, Status>>("ll.calendar-overrides", {})
