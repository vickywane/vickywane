import React from "react"
import cn from "classnames"
import { ProjectOverview } from "./project"
import { ExternalLink, monoLabel } from "./ui"

const Fact = ({
  label,
  children,
}: {
  label: string
  children: React.ReactNode
}) => (
  <div className="flex min-w-0 flex-col gap-1.5">
    <dt className={cn(monoLabel, "text-body")}>{label}</dt>
    {children}
  </div>
)

/** The project's facts and links. The ones it doesn't have are left out. */
const Overview = ({ overview }: { overview: ProjectOverview }) => {
  const { facts, links, updated } = overview

  return (
    <div className="flex flex-col gap-5 lg:gap-6">
      <h3 className="font-display text-[22px] leading-[1.318] font-medium text-ink">
        Overview
      </h3>
      {(facts.length > 0 || links.length > 0) && (
        <dl className="grid grid-cols-2 gap-x-4 gap-y-5 lg:grid-cols-1">
          {facts.map(({ label, value }) => (
            <Fact key={label} label={label}>
              <dd className="font-display text-[15px] leading-[1.467] tracking-[0.15px] wrap-anywhere text-ink">
                {value}
              </dd>
            </Fact>
          ))}
          {links.length > 0 && (
            <Fact label="Links">
              {links.map(({ label, href }) => (
                <dd key={href} className="-my-1.5 flex lg:-my-0.5">
                  <ExternalLink
                    href={href}
                    className="group min-w-0 py-2 wrap-anywhere font-display text-[15px] leading-[1.467] tracking-[0.15px] text-ink lg:py-1.5"
                  >
                    <span className="font-medium underline decoration-1 underline-offset-4 group-hover:decoration-2">
                      {label}
                    </span>
                  </ExternalLink>
                </dd>
              ))}
            </Fact>
          )}
        </dl>
      )}
      {updated && (
        <p
          className={cn(
            monoLabel,
            "border-t border-hairline py-3.5 text-body max-lg:border-b lg:pt-5 lg:pb-0",
          )}
        >
          Updated {updated}
        </p>
      )}
    </div>
  )
}

export default Overview
