import React from "react"
import cn from "classnames"
import { container, focusRing } from "../blog/shared"

/** Small uppercase labels: status, dates, counts. */
export const monoLabel =
  "font-code text-[12px] leading-[1.4] tracking-[0.72px] uppercase"

/** Leaves room for the sticky header above a heading linked to. */
export const belowHeader = "scroll-mt-[69px] md:scroll-mt-[95px]"

/** A part of the page, under its own heading. */
export const Section = ({
  title,
  intro,
  className,
  children,
}: {
  title: React.ReactNode
  intro?: string
  className: string
  children: React.ReactNode
}) => (
  <section className={className}>
    <div className={cn(container, "py-16 lg:py-[100px]")}>
      <h2 className="font-display text-[24px] leading-[1.333] font-normal text-ink lg:text-[38px] lg:leading-[1.158]">
        {title}
      </h2>
      {intro && (
        <p className="mt-2 font-body text-[15px] leading-[1.6] wrap-anywhere text-body lg:mt-3 lg:text-[20px] lg:tracking-[-0.17px]">
          {intro}
        </p>
      )}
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
