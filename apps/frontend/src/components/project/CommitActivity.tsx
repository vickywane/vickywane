import React from "react"
import cn from "classnames"
import { CommitWeek } from "@/data/github"
import { monoLabel } from "./ui"

const LEVELS = [
  "bg-ink/6",
  "bg-dark-teal/25",
  "bg-dark-teal/50",
  "bg-dark-teal/75",
  "bg-dark-teal",
]
/** Phones show the last ones only. */
const PHONE_WEEKS = 20

const sum = (values: number[]) =>
  values.reduce((total, value) => total + value, 0)

export const countCommits = (weeks: CommitWeek[] = []) =>
  sum(weeks.flatMap(({ days }) => days))

/** None is 0; the rest are 1 to 4, by how close they are to the busiest day. */
const getLevel = (commits: number, busiest: number) =>
  commits && Math.ceil((commits / busiest) * 4)

const getMonth = ({ week }: CommitWeek) =>
  new Date(week * 1000).toLocaleDateString("en-US", {
    month: "short",
    timeZone: "UTC",
  })

/** The weeks a month starts in, unless its name would run into the next one. */
const getMonths = (weeks: CommitWeek[]) =>
  weeks
    .map((week, index) => ({ name: getMonth(week), index }))
    .filter(
      ({ name }, index, all) => index === 0 || name !== all[index - 1].name,
    )
    .filter(({ index }, position, all) => {
      const next = all[position + 1]?.index ?? weeks.length
      return next - index >= 3
    })

const Grid = ({
  weeks,
  busiest,
  className,
}: {
  weeks: CommitWeek[]
  busiest: number
  className: string
}) => {
  const columns = { gridTemplateColumns: `repeat(${weeks.length}, minmax(0, 1fr))` }

  return (
    <div className={className}>
      <div
        style={columns}
        className="mb-2 grid gap-[3px] font-code text-[11px] leading-[1.273] text-body"
      >
        {getMonths(weeks).map(({ name, index }) => (
          <span
            key={index}
            style={{ gridColumn: `${index + 1} / span 3` }}
            className="row-start-1 whitespace-nowrap"
          >
            {name}
          </span>
        ))}
      </div>
      <div style={columns} className="grid gap-[3px]">
        {weeks.map(({ week, days }) => (
          <div key={week} className="grid gap-[3px]">
            {days.map((commits, day) => (
              <span
                key={day}
                className={cn(
                  "aspect-square",
                  LEVELS[getLevel(commits, busiest)],
                )}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

/** A year of commits, a square a day. */
const CommitActivity = ({ weeks }: { weeks: CommitWeek[] }) => {
  const busiest = Math.max(...weeks.flatMap(({ days }) => days))
  const recent = weeks.slice(-PHONE_WEEKS)
  const describe = (count: number, period: string) =>
    `${count.toLocaleString("en-US")} ${count === 1 ? "commit" : "commits"} in the last ${period}`

  const year = describe(countCommits(weeks), "year")
  const recently = describe(countCommits(recent), `${recent.length} weeks`)

  return (
    <div className="px-4 py-4 lg:px-8 lg:py-7">
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1">
        <h3 className="font-display text-[16px] leading-5 font-medium text-ink">
          Commit activity
        </h3>
        <p className={cn(monoLabel, "text-body max-md:hidden")}>{year}</p>
        <p className={cn(monoLabel, "text-body md:hidden")}>{recently}</p>
      </div>
      {/* The totals above say it in words. */}
      <div aria-hidden className="mt-4">
        <Grid weeks={weeks} busiest={busiest} className="max-md:hidden" />
        <Grid weeks={recent} busiest={busiest} className="md:hidden" />
        <div className="mt-4 flex items-center gap-1 font-code text-[11px] leading-5 tracking-[0.66px] text-body uppercase">
          Less
          {LEVELS.map(level => (
            <span key={level} className={cn("size-3", level)} />
          ))}
          More
        </div>
      </div>
    </div>
  )
}

export default CommitActivity
