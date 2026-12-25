import React from "react"
import Image, { ImageLoaderProps } from "next/image"
import Link from "next/link"
import cn from "classnames"
import { FiArrowRight, FiGithub, FiStar } from "react-icons/fi"
import { focusRing } from "../blog/shared"
import {
  ProjectCover,
  ProjectFact,
  ProjectItem,
  ProjectRepository,
} from "./projects"

const CLOUDINARY = "https://res.cloudinary.com/dkfptto8m"

const imageLoader = ({ src, width }: ImageLoaderProps) =>
  `${CLOUDINARY}/image/upload/c_limit,w_${width},f_auto,q_auto/${src}`

/** The first frame of a video. */
const posterLoader = ({ src, width }: ImageLoaderProps) =>
  `${CLOUDINARY}/video/upload/so_0,c_limit,w_${width},f_auto,q_auto/${src}.jpg`

const Cover = ({
  cover,
  title,
  isFirst,
}: {
  cover: ProjectCover
  title: string
  isFirst: boolean
}) => (
  <div className="relative h-[250px] border-b border-ink bg-white @min-[480px]:h-[316px]">
    <Image
      loader={cover.isVideo ? posterLoader : imageLoader}
      src={cover.publicId}
      alt={`${title} cover`}
      fill
      loading={isFirst ? "eager" : "lazy"}
      // Phones don't show it, but do load the eager one: give them the smallest.
      sizes="(min-width: 1024px) 504px, 1px"
      className={cover.isPortrait ? "object-contain" : "object-cover"}
    />
  </div>
)

/** Two in a row, or all in one row where the card is wide enough. */
const Facts = ({ facts }: { facts: ProjectFact[] }) => (
  <dl
    style={{ "--facts": facts.length } as React.CSSProperties}
    className="grid grid-cols-2 border-b border-ink @min-[440px]:grid-cols-[repeat(var(--facts),minmax(0,1fr))]"
  >
    {facts.map(({ label, value }, index) => (
      <div
        key={label}
        className={cn(
          "flex flex-col-reverse justify-end gap-0.5 border-hairline px-4 py-3 @min-[440px]:p-3.5 @min-[480px]:px-[18px]",
          index % 2 === 1 && "border-l",
          index > 1 && "border-t @min-[440px]:border-t-0 @min-[440px]:border-l",
          // Alone on the last row.
          index % 2 === 0 &&
            index === facts.length - 1 &&
            "col-span-2 @min-[440px]:col-span-1",
        )}
      >
        <dt className="font-body text-[12px] leading-[1.4] text-body">
          {label}
        </dt>
        <dd className="flex items-center gap-1.5 font-display text-[17px] leading-[1.4] font-medium text-ink @min-[440px]:text-[15px] @min-[480px]:text-[17px]">
          {label === "Stars" && (
            <FiStar aria-hidden size={16} className="shrink-0 text-dark-teal" />
          )}
          {value}
        </dd>
      </div>
    ))}
  </dl>
)

const RepositoryLink = ({ name, href }: ProjectRepository) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className={cn(
      "flex max-w-full items-center gap-2 self-start font-code text-[13px] leading-[1.35] text-body underline-offset-4 transition-colors hover:text-dark-teal hover:underline",
      focusRing,
    )}
  >
    <FiGithub aria-hidden size={14} className="shrink-0" />
    <span className="min-w-0 wrap-anywhere">{name}</span>
  </a>
)

export const Tools = ({
  tools,
  className,
}: {
  tools: string[]
  className: string
}) =>
  tools.length > 0 && (
    <ul aria-label="Tools" className={cn("flex flex-wrap", className)}>
      {tools.map(tool => (
        <li
          key={tool}
          className="border border-hairline px-2 py-[3px] font-display text-[12px] leading-[1.5] text-body"
        >
          {tool}
        </li>
      ))}
    </ul>
  )

/** The desktop preview: a project's image, repository, summary and tools. */
const ProjectPreview = ({
  project,
  isFirst,
}: {
  project: ProjectItem
  /** Its image is on the screen when the page opens. */
  isFirst: boolean
}) => {
  const {
    title,
    href,
    cover,
    facts,
    repository,
    date,
    type,
    summary,
    tools,
  } = project
  const details = [date, type].filter(Boolean).join(" · ")

  return (
    <div className="@container">
      {cover && <Cover cover={cover} title={title} isFirst={isFirst} />}
      {facts.length > 0 && <Facts facts={facts} />}

      <div className="flex flex-col gap-4 p-6 @min-[420px]:p-8">
        <div className="flex flex-col gap-1.5">
          <h3 className="wrap-anywhere font-display text-[20px] leading-[1.2] font-medium text-ink @min-[480px]:text-[22px]">
            {/* Not prefetched, as in ProjectTabs. */}
            <Link
              href={href}
              prefetch={false}
              className={cn(
                "flex items-center gap-4 transition-colors hover:text-dark-teal",
                focusRing,
              )}
            >
              <span className="min-w-0 flex-1">{title}</span>
              <FiArrowRight
                aria-hidden
                size={22}
                className="shrink-0 text-dark-teal"
              />
            </Link>
          </h3>
          {repository ? (
            <RepositoryLink {...repository} />
          ) : (
            details && (
              <p className="font-code text-[13px] leading-[1.35] text-body">
                {details}
              </p>
            )
          )}
        </div>

        {summary && (
          <p className="wrap-anywhere font-body text-[15px] leading-[1.55] text-body @min-[480px]:text-[16px]">
            {summary}
          </p>
        )}

        <Tools tools={tools} className="gap-2" />
      </div>
    </div>
  )
}

export default ProjectPreview
