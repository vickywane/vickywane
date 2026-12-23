import React from "react"
import { publishers } from "./publishers"
import { PublisherIcon } from "./shared"

const companies = publishers.filter(({ icon }) => icon)

/** "Written for:" and the company names sliding left; still on hover. */
const CompaniesTicker = () => (
  <div className="hidden h-8 items-center gap-8 lg:flex">
    <p className="shrink-0 font-display text-[16px] leading-[22px] font-medium text-dark-teal">
      Written for:
    </p>

    <div className="relative min-w-0 flex-1 overflow-hidden before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-5 before:bg-linear-to-r before:from-cream before:to-cream/0 after:absolute after:inset-y-0 after:right-0 after:z-10 after:w-12 after:bg-linear-to-l after:from-cream after:to-cream/0">
      <div className="flex w-max animate-ticker bg-cream hover:[animation-play-state:paused] motion-reduce:animate-none">
        {/* Two copies, so the loop has no gap. */}
        {[false, true].map(isCopy => (
          <ul
            key={String(isCopy)}
            aria-hidden={isCopy || undefined}
            className="flex h-8 shrink-0 items-center gap-11 px-[22px]"
          >
            {companies.map(({ id, name }) => (
              <li
                key={id}
                className="flex items-center gap-2.5 font-display text-[17px] leading-[23px] font-medium whitespace-nowrap text-ink"
              >
                {/* Multiplied with the strip's cream, which hides the white box
                    around some icons. */}
                <PublisherIcon
                  id={id}
                  size={24}
                  className="mix-blend-multiply"
                />
                {name}
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  </div>
)

export default CompaniesTicker
