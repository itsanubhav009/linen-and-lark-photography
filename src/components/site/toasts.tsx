"use client"

import { Toaster } from "sonner"

export function Toasts() {
  return (
    <Toaster
      position="bottom-center"
      toastOptions={{
        unstyled: true,
        classNames: {
          toast: "flex w-[min(92vw,26rem)] items-start gap-3 bg-ink px-5 py-4 text-sm text-paper shadow-lift",
          title: "font-medium",
          description: "text-paper/80",
        },
      }}
    />
  )
}
