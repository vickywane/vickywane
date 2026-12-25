import React from "react"
import cn from "classnames"
import { FiArrowUpRight } from "react-icons/fi"
import { container, focusRing } from "../blog/shared"

/** Small uppercase labels: status, dates, counts. */
export const monoLabel =
  "font-code text-[12px] leading-[1.4] tracking-[0.72px] uppercase"

/** Leaves room for the sticky header above a section or heading linked to. */
export const belowHeader = "scroll-mt-[69px] md:scroll-mt-[95px]"

export const Section = ({
  id,
  title,
  intro,
  className,
  children,
}: {
  id: string
  title: React.ReactNode
  intro: string
  className: string
  children: React.ReactNode
}) => (
  <section
    id={id}
    aria-labelledby={`${id}-title`}
    className={cn(belowHeader, className)}
  >
    <div className={cn(container, "py-16 lg:py-[100px]")}>
      <h2
        id={`${id}-title`}
        className="font-display text-[24px] leading-[1.333] font-normal text-dark-teal lg:text-[38px] lg:leading-[1.158]"
      >
        {title}
      </h2>
      <p className="mt-2 font-body text-[15px] leading-[1.6] wrap-anywhere text-body lg:mt-3 lg:text-[20px] lg:tracking-[-0.17px]">
        {intro}
      </p>
      {children}
    </div>
  </section>
)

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

export const PrimaryLink = ({
  className,
  children,
  ...rest
}: ExternalLinkProps) => (
  <ExternalLink
    {...rest}
    className={cn(
      "inline-flex h-[52px] items-center justify-center gap-2.5 bg-ink px-[18px] font-display text-[16px] leading-5 font-medium text-white shadow-[6px_6px_0_var(--color-dark-teal)] transition-colors hover:bg-dark-teal lg:h-9 lg:shadow-none",
      className,
    )}
  >
    {children}
    <FiArrowUpRight aria-hidden size={20} className="shrink-0" />
  </ExternalLink>
)
