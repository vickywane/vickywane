import React from "react"
import Image from "next/image"
import cn from "classnames"
import { IoLogoGithub } from "react-icons/io"
import {
  GithubRepository,
  RepositoryCommit,
  RepositoryContributor,
  RepositoryRef,
} from "@/data/github"
import CommitActivity, { countCommits } from "./CommitActivity"
import TimeAgo from "./TimeAgo"
import {
  ExternalLink,
  monoLabel,
  OutlineLink,
  PrimaryLink,
  Section,
} from "./ui"

const AVATARS = 6

const format = (value: number) => value.toLocaleString("en-US")

/** "1.2k". */
const formatCompact = (value: number) =>
  new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  })
    .format(value)
    .toLowerCase()

/** Counts of zero are left out, as on /projects. */
const getStats = (github: GithubRepository) =>
  [
    { label: "Stars", value: github.stars },
    { label: "Forks", value: github.forks },
    { label: "Open issues", value: github.openIssues },
    { label: "Pull requests", value: github.openPullRequests },
    { label: "License", value: github.license },
    { label: "Latest release", value: github.release },
  ].flatMap(({ label, value }) =>
    value
      ? [{ label, value: typeof value === "number" ? format(value) : value }]
      : [],
  )

// The lines are 1px gaps over a grey background, so any number of them fits.
const Stats = ({ stats }: { stats: ReturnType<typeof getStats> }) => (
  <dl className="flex flex-wrap gap-px border-b border-hairline bg-[#dedede]">
    {stats.map(({ label, value }) => (
      <div
        key={label}
        className="flex min-w-[30%] flex-1 flex-col-reverse justify-end gap-0.5 bg-white px-4 py-3 lg:min-w-[150px] lg:gap-1 lg:px-8 lg:py-5"
      >
        <dt className={cn(monoLabel, "text-body")}>{label}</dt>
        <dd className="font-display text-[20px] leading-[1.4] font-medium wrap-anywhere text-ink lg:text-[28px] lg:leading-[1.25]">
          {value}
        </dd>
      </div>
    ))}
  </dl>
)

const Contributors = ({
  contributors,
}: {
  contributors: RepositoryContributor[]
}) => (
  <div>
    <h3 className="font-display text-[16px] leading-5 font-medium text-ink">
      Contributors · {contributors.length}
    </h3>
    <div className="mt-2 flex items-center">
      <ul className="flex">
        {contributors.slice(0, AVATARS).map(({ login, avatar, href }) => (
          <li key={login} className="-mr-2">
            <ExternalLink
              href={href}
              aria-label={login}
              title={login}
              className="relative block rounded-full border-2 border-white bg-mint hover:z-10 focus-visible:z-10"
            >
              <Image
                unoptimized
                src={`${avatar}${avatar.includes("?") ? "&" : "?"}s=80`}
                alt=""
                width={40}
                height={40}
                className="size-10 rounded-full"
              />
            </ExternalLink>
          </li>
        ))}
      </ul>
      {contributors.length > AVATARS && (
        <span className={cn(monoLabel, "ml-4 text-body")}>
          +{contributors.length - AVATARS}
        </span>
      )}
    </div>
  </div>
)

const Commits = ({ commits }: { commits: RepositoryCommit[] }) => (
  <div className="min-w-0">
    <h3 className="font-display text-[16px] leading-5 font-medium text-ink">
      Latest commits
    </h3>
    <ul className="mt-1">
      {commits.map(({ sha, message, href, date }) => (
        <li key={sha}>
          <ExternalLink
            href={href}
            className="group flex min-h-11 items-center gap-3 font-code text-[12px] leading-[1.333] lg:min-h-[30px]"
          >
            <span className="text-dark-teal">{sha}</span>
            <span className="min-w-0 flex-1 truncate font-display text-[14px] leading-5 text-ink underline-offset-4 group-hover:underline">
              {message}
            </span>
            {date && (
              <span className="shrink-0 text-body">
                <TimeAgo date={date} />
              </span>
            )}
          </ExternalLink>
        </li>
      ))}
    </ul>
  </div>
)

interface RepositoryCardProps {
  repository: RepositoryRef
  href: string
  /** Null when GitHub couldn't be reached: the card only has its links then. */
  github: GithubRepository | null
  /** Stand in for what the repository doesn't have on GitHub. */
  fallback: { description?: string; tools: string[] }
}

const RepositoryCard = ({
  repository,
  href,
  github,
  fallback,
}: RepositoryCardProps) => {
  const { owner, name } = repository
  const description = github?.description ?? fallback.description
  const topics = github?.topics.length ? github.topics : fallback.tools
  const stats = github ? getStats(github) : []
  const hasActivity = countCommits(github?.activity) > 0
  const contributors = github?.contributors ?? []
  const commits = github?.commits ?? []
  const hasDetails = contributors.length > 0 || commits.length > 0

  return (
    <Section
      id="repository"
      title="Repository"
      intro={
        github
          ? "Live from GitHub: activity, contributors and the latest commits."
          : "The code is on GitHub."
      }
      className="bg-white"
    >
      <div className="mt-6 border border-ink bg-white shadow-[6px_6px_0_var(--color-dark-teal)] lg:mt-10 lg:shadow-[10px_10px_0_var(--color-dark-teal)]">
        <div className="flex flex-col gap-5 px-4 py-5 lg:flex-row lg:items-start lg:px-8 lg:py-7">
          <div className="flex min-w-0 flex-1 flex-col gap-2.5">
            <p className="font-display text-[18px] leading-[1.45] wrap-anywhere text-body lg:text-[24px] lg:leading-[1.583]">
              {owner} / <span className="font-bold text-ink">{name}</span>
            </p>
            {description && (
              <p className="font-body text-[15px] leading-[1.5] wrap-anywhere text-body lg:text-[16px]">
                {description}
              </p>
            )}
            {topics.length > 0 && (
              <ul
                aria-label={github?.topics.length ? "Topics" : "Tools"}
                className="flex flex-wrap gap-1.5 lg:gap-2"
              >
                {topics.map(topic => (
                  <li
                    key={topic}
                    className="bg-mint px-2.5 py-1 font-code text-[12px] leading-[1.333] wrap-anywhere text-dark-teal"
                  >
                    {topic}
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div className="flex flex-col gap-4 sm:flex-row-reverse sm:justify-end lg:flex-row lg:items-center lg:gap-3">
            <IoLogoGithub
              aria-hidden
              size={36}
              className="hidden text-ink lg:mr-2 lg:block"
            />
            <OutlineLink href={href} className="max-sm:order-2">
              <span aria-hidden className="mr-2">
                ★
              </span>
              Star
              {github && github.stars > 0 && ` · ${formatCompact(github.stars)}`}
              <span className="sr-only"> on GitHub</span>
            </OutlineLink>
            <PrimaryLink href={href}>View repository</PrimaryLink>
          </div>
        </div>

        {github && (
          <div className="border-t border-hairline">
            {stats.length > 0 && <Stats stats={stats} />}

            {(hasActivity || hasDetails) && (
              <div className="flex flex-col border-b border-hairline xl:flex-row">
                {hasActivity && (
                  <div className="min-w-0 xl:flex-1">
                    <CommitActivity weeks={github.activity ?? []} />
                  </div>
                )}
                {hasDetails && (
                  <div
                    className={cn(
                      "grid gap-7 px-4 py-4 lg:px-8 lg:py-7",
                      hasActivity
                        ? "border-t border-hairline md:max-xl:grid-cols-[auto_minmax(0,1fr)] md:max-xl:gap-14 xl:w-[420px] xl:content-start xl:border-t-0 xl:border-l"
                        : "w-full md:grid-cols-[auto_minmax(0,1fr)] md:gap-14",
                    )}
                  >
                    {contributors.length > 0 && (
                      <Contributors contributors={contributors} />
                    )}
                    {commits.length > 0 && <Commits commits={commits} />}
                  </div>
                )}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-x-4 bg-off-white px-4 py-1 lg:px-8">
              <p className={cn(monoLabel, "py-2 text-body")}>
                From the GitHub API · updated{" "}
                <TimeAgo date={github.fetchedAt} />
              </p>
              {github.hasIssues && (
                <ExternalLink
                  href={`https://github.com/${owner}/${name}/issues`}
                  className="flex min-h-11 items-center font-display text-[15px] leading-5 text-dark-teal underline underline-offset-4 hover:decoration-2"
                >
                  Open issues on GitHub ↗
                </ExternalLink>
              )}
            </div>
          </div>
        )}
      </div>
    </Section>
  )
}

export default RepositoryCard
