import Image from "next/image"
import Link from "next/link"
import type { Story } from "@/lib/stories"
import { photo } from "@/lib/photos"

export function StoryCard({ story, index, sizes = "(min-width: 768px) 22rem, 78vw" }: { story: Story; index: number; sizes?: string }) {
  const p = photo(story.cover)
  return (
    <Link href={`/stories/${story.slug}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-paper-3">
        <Image src={p.src} alt={p.alt} fill sizes={sizes} quality={70} className="object-cover transition-transform duration-[1200ms] ease-film group-hover:scale-[1.03]" />
      </div>
      <p className="ll-frame-code mt-3 text-muted">Story {String(index + 1).padStart(2, "0")} · {story.place} · {story.month}</p>
      <h3 className="mt-1 text-h3">
        <span className="group-hover:underline group-hover:decoration-1 group-hover:underline-offset-4">{story.couple}</span>
      </h3>
      <p className="mt-1 text-sm text-ink-2">{story.title}</p>
    </Link>
  )
}
