import React from "react"
import Image, { ImageLoaderProps } from "next/image"
import Link from "next/link"
import cn from "classnames"
import {
  FiArrowRight,
  FiExternalLink,
  FiGithub,
  FiPlay,
  FiStar,
} from "react-icons/fi"
import { focusRing } from "../blog/shared"
import {
  ProjectCover,
  ProjectFact,
  ProjectItem,
  ProjectLink,
  ProjectLinkType,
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
  <div className="relative h-[220px] shrink-0 border-b-[0.5px] border-ink bg-white md:h-[316px] lg:h-[250px] lg:border-b @min-[480px]:lg:h-[316px]">
    <Image
      loader={cover.isVideo ? posterLoader : imageLoader}
      src={cover.publicId}
      alt={`${title} cover`}
      fill
      loading={isFirst ? "eager" : "lazy"}
      sizes="(min-width: 1024px) 504px, 100vw"
      className={cover.isPortrait ? "object-contain" : "object-cover"}
    />
  </div>
)

/** Two in a row, or all in one row where the card is wide enough. */
const Facts = ({ facts }: { facts: ProjectFact[] }) => (
  <dl
    style={{ "--facts": facts.length } as React.CSSProperties}
    className="grid grid-cols-2 border-b-[0.5px] border-ink lg:border-b @min-[440px]:grid-cols-[repeat(var(--facts),minmax(0,1fr))]"
  >
    {facts.map(({ label, value }, index) => (
      <div
        key={label}
        className={cn(
          "flex flex-col-reverse justify-end gap-0.5 border-hairline px-4 py-3 @min-[440px]:p-3.5 @min-[480px]:px-[18px]",
          index % 2 === 1 && "border-l-[0.5px] lg:border-l",
          index > 1 && "border-t-[0.5px] lg:border-t @min-[440px]:border-t-0",
          index > 1 && "@min-[440px]:border-l-[0.5px] @min-[440px]:lg:border-l",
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

const linkStyles: Record<
  ProjectLinkType,
  {
    icon: React.ComponentType<{ size: number; "aria-hidden": true }>
    label: string
  }
> = {
  site: { icon: FiExternalLink, label: "Visit live site" },
  repository: { icon: FiGithub, label: "View repository" },
  demo: { icon: FiPlay, label: "Watch demo" },
  "write-up": { icon: FiArrowRight, label: "Read the write-up" },
}

const ProjectButton = ({
  link: { type, href, isExternal },
  isMain,
  isShort,
}: {
  link: ProjectLink
  isMain: boolean
  isShort: boolean
}) => {
  const { icon: Icon, label } = linkStyles[type]
  const props = {
    href,
    className: cn(
      "flex h-12 flex-1 items-center justify-center gap-2.5 px-2 font-display text-[14px] leading-[1.35] font-medium whitespace-nowrap transition-colors max-[359px]:gap-2 lg:flex-none lg:px-4 @min-[480px]:lg:px-5",
      isMain
        ? "bg-ink text-white hover:bg-dark-teal"
        : "border-[0.5px] border-ink text-ink hover:bg-ink hover:text-white lg:border",
      focusRing,
    ),
    children: (
      <>
        <Icon aria-hidden size={18} />
        {type === "repository" && isShort ? "Repository" : label}
      </>
    ),
  }

  return isExternal ? (
    <a {...props} target="_blank" rel="noopener noreferrer" />
  ) : (
    <Link {...props} />
  )
}

/**
 * A project's image, repository facts, summary, tools and links. `withTitle`
 * is the desktop preview; on mobile the title is in the row above.
 */
const ProjectDetails = ({
  project,
  withTitle = false,
  isFirst = false,
}: {
  project: ProjectItem
  withTitle?: boolean
  /** Its image is on the screen when the page opens. */
  isFirst?: boolean
}) => {
  const { title, cover, facts, repository, date, type, summary, tools, links } =
    project
  const source = repository ?? [date, type].filter(Boolean).join(" · ")

  return (
    <div className="@container">
      {cover && <Cover cover={cover} title={title} isFirst={isFirst} />}
      {facts.length > 0 && <Facts facts={facts} />}

      <div className="flex flex-col gap-4 p-4 md:p-6 @min-[420px]:lg:p-8">
        <div className="flex flex-col gap-1.5">
          {withTitle && (
            <h3 className="wrap-anywhere font-display text-[22px] leading-[1.2] font-medium text-ink @min-[480px]:text-[28px]">
              {title}
            </h3>
          )}
          {source && (
            <p className="flex items-center gap-2 font-code text-[13px] leading-[1.35] text-body">
              {repository && (
                <FiGithub aria-hidden size={14} className="shrink-0" />
              )}
              <span className="min-w-0 wrap-anywhere">{source}</span>
            </p>
          )}
        </div>

        {summary && (
          <p className="font-body text-[15px] leading-[1.55] text-body @min-[480px]:lg:text-[16px]">
            {summary}
          </p>
        )}

        {tools.length > 0 && (
          <ul aria-label="Tools" className="flex flex-wrap gap-1.5 lg:gap-2">
            {tools.map(tool => (
              <li
                key={tool}
                className="border border-hairline px-1.5 py-[3px] font-display text-[12px] leading-[1.5] text-body lg:px-2"
              >
                {tool}
              </li>
            ))}
          </ul>
        )}

        {links.length > 0 && (
          <div className="flex flex-wrap gap-3 pt-2 max-[359px]:gap-2">
            {links.map((link, index) => (
              <ProjectButton
                key={link.type}
                link={link}
                isMain={index === 0}
                isShort={links.length > 1 && (!withTitle || index > 0)}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default ProjectDetails
