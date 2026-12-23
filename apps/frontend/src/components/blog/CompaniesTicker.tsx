import React from "react"
import cn from "classnames"
import { CompanyLinks, publishers } from "./publishers"
import { focusRing, PublisherIcon } from "./shared"

const companies = publishers.filter(({ icon }) => icon)

/** Brings a link reached with the keyboard into the strip's visible part. */
const showFocused = ({ target }: React.FocusEvent) => {
  if (target.matches(":focus-visible")) {
    target.scrollIntoView({ block: "nearest", inline: "center" })
  }
}

/**
 * "Written for:" and the company names sliding left. It stops on hover, and
 * returns to its start while a link has keyboard focus, so that every link can
 * be scrolled to. A company without a link is plain text.
 */
const CompaniesTicker = ({ links }: { links: CompanyLinks }) => (
  <div className="hidden h-8 items-center gap-8 lg:flex">
    <p className="shrink-0 font-display text-[14px] leading-5 font-medium text-dark-teal">
      Written for:
    </p>

    <div
      onFocus={showFocused}
      onBlur={event => {
        event.currentTarget.scrollLeft = 0
      }}
      className="relative min-w-0 flex-1 overflow-hidden before:absolute before:inset-y-0 before:left-0 before:z-10 before:w-5 before:bg-linear-to-r before:from-cream before:to-cream/0 after:absolute after:inset-y-0 after:right-0 after:z-10 after:w-12 after:bg-linear-to-l after:from-cream after:to-cream/0"
    >
      <div className="flex w-max animate-ticker bg-cream hover:[animation-play-state:paused] has-focus-visible:animate-none motion-reduce:animate-none">
        {/* Two copies, so the loop has no gap. */}
        {[false, true].map(isCopy => (
          <ul
            key={String(isCopy)}
            aria-hidden={isCopy || undefined}
            className="flex h-8 shrink-0 items-center gap-11 px-[22px]"
          >
            {companies.map(({ id, name }) => {
              const content = (
                <>
                  {/* Multiplied with the strip's cream, which hides the white
                      box around some icons. */}
                  <PublisherIcon
                    id={id}
                    size={20}
                    className="mix-blend-multiply"
                  />
                  {name}
                </>
              )

              return (
                <li
                  key={id}
                  className="font-display text-[15px] leading-5 font-medium whitespace-nowrap text-ink"
                >
                  {links[id] ? (
                    <a
                      href={links[id]}
                      target="_blank"
                      rel="noopener noreferrer"
                      tabIndex={isCopy ? -1 : undefined}
                      className={cn(
                        "flex items-center gap-2.5 transition-colors hover:text-dark-teal",
                        focusRing,
                      )}
                    >
                      {content}
                    </a>
                  ) : (
                    <span className="flex items-center gap-2.5">{content}</span>
                  )}
                </li>
              )
            })}
          </ul>
        ))}
      </div>
    </div>
  </div>
)

export default CompaniesTicker
