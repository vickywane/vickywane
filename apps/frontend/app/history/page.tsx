import React from "react"
import { Metadata } from "next"
import cn from "classnames"

import Header from "@/components/headers"
import Footer from "@/components/Footer"
import { getFooterContent } from "@/data/siteSettings"

/*
  /history: the site's version history. Not built yet, so for now the page
  only shows a skeleton of its planned layout (a title, an intro and a
  timeline of versions). The footer's "6 years" link points here.
  Design: design/portfolio.pen → "Live Site (History)".
*/

export const metadata: Metadata = {
  title: "Victory Nwani | History",
  // Placeholder page: keep it out of search results until it has content.
  robots: { index: false, follow: true },
}

const TIMELINE_ENTRIES = 4

const Bone = ({ className }: { className?: string }) => (
  <div
    className={cn("rounded-md bg-ink/10 motion-safe:animate-pulse", className)}
  />
)

const TimelineEntry = () => (
  <li
    data-testid="history-skeleton-entry"
    className="relative flex flex-col gap-3 pl-8 md:flex-row md:gap-12 md:pl-10"
  >
    {/* Dot on the timeline rail. */}
    <span className="absolute top-1.5 left-0 size-3 -translate-x-[5.5px] rounded-full bg-ink/20" />
    <Bone className="h-4 w-20 shrink-0" />
    <div className="flex w-full max-w-[560px] flex-col gap-3">
      <Bone className="h-6 w-2/3" />
      <Bone className="h-4 w-full" />
      <Bone className="h-4 w-5/6" />
    </div>
  </li>
)

export default async function HistoryPage() {
  const footerContent = await getFooterContent()

  return (
    <div className="min-h-screen bg-cream">
      <Header />

      <main
        aria-busy="true"
        className="mx-auto flex max-w-[1280px] flex-col gap-14 px-6 pt-32 pb-24 md:gap-20 md:px-20 md:pt-40 md:pb-32"
      >
        <span className="sr-only">Loading the site history…</span>

        <div aria-hidden="true" className="flex flex-col gap-5">
          <Bone className="h-3 w-24" />
          <Bone className="h-10 w-3/4 max-w-[480px] md:h-14" />
          <Bone className="mt-2 h-4 w-full max-w-[600px]" />
          <Bone className="h-4 w-5/6 max-w-[520px]" />
        </div>

        <ol
          aria-hidden="true"
          className="flex flex-col gap-12 border-l border-hairline md:gap-16"
        >
          {Array.from({ length: TIMELINE_ENTRIES }, (_, i) => (
            <TimelineEntry key={i} />
          ))}
        </ol>
      </main>

      <Footer content={footerContent} />
    </div>
  )
}
