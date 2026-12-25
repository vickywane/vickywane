import React from "react"
import cn from "classnames"
import { focusRing } from "../blog/shared"

/** Small uppercase labels: status, dates, counts. */
export const monoLabel =
  "font-code text-[12px] leading-[1.4] tracking-[0.72px] uppercase"

/** Leaves room for the sticky header above a heading linked to. */
export const belowHeader = "scroll-mt-[69px] md:scroll-mt-[95px]"

type ExternalLinkProps = Omit<
  React.ComponentPropsWithoutRef<"a">,
  "target" | "rel"
> & { href: string }

export const ExternalLink = ({ className, ...rest }: ExternalLinkProps) => (
  <a
    {...rest}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(focusRing, className)}
  />
)

/** Outlined, 44px high on phones and 36px on desktop. */
export const OutlineLink = ({ className, ...rest }: ExternalLinkProps) => (
  <ExternalLink
    {...rest}
    className={cn(
      "inline-flex h-11 items-center justify-center border border-ink px-[13px] font-display text-[14px] leading-5 text-ink transition-colors hover:bg-ink hover:text-white lg:h-9",
      className,
    )}
  />
)
