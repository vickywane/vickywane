import React from "react"
import Link from "next/link"
import cn from "classnames"
import { PortableText, PortableTextComponents } from "@portabletext/react"
import GithubIcon from "@/assets/svg/icons/github-20.svg"
import { container, focusRing } from "../blog/shared"
import { ProjectPageContent } from "./project"
import { ExternalLink, OutlineLink } from "./ui"
import { TextLink } from "./WriteUpText"

const introComponents: PortableTextComponents = {
  // `pre-line`: descriptions often hold their paragraphs in one block.
  block: {
    normal: ({ children }) => <p className="whitespace-pre-line">{children}</p>,
  },
  marks: { link: TextLink },
}

const Breadcrumb = ({ title }: { title: string }) => (
  <nav aria-label="Breadcrumb">
    <ol className="flex flex-wrap items-center font-display text-[14px] leading-5 text-ink">
      {[
        { label: "Home", href: "/" },
        { label: "Projects", href: "/projects" },
      ].map(({ label, href }) => (
        <li key={href} className="flex items-center">
          <Link
            href={href}
            className={cn(
              "-my-3 py-3 underline-offset-4 hover:text-dark-teal hover:underline",
              focusRing,
            )}
          >
            {label}
          </Link>
          <span aria-hidden className="px-2">
            /
          </span>
        </li>
      ))}
      <li aria-current="page" className="min-w-0 wrap-anywhere">
        {title}
      </li>
    </ol>
  </nav>
)

/** The GitHub logo and the repository's name, from its address. */
const RepoLink = ({ href }: { href: string }) => {
  const name = /github\.com\/[^/?#]+\/([^/?#]+)/i
    .exec(href)?.[1]
    .replace(/\.git$/i, "")

  return (
    <ExternalLink
      href={href}
      className="-mt-3 inline-flex min-h-11 max-w-full items-center gap-2 font-display text-[14px] leading-5 text-dark-teal underline underline-offset-4 hover:decoration-2 lg:mt-0 lg:min-h-9"
    >
      <GithubIcon aria-hidden="true" className="shrink-0" />
      <span className="min-w-0 wrap-anywhere">
        {name && <span className="sr-only">GitHub repository: </span>}
        {name ?? "GitHub repository"}
      </span>
    </ExternalLink>
  )
}

const ProjectHero = ({ project }: { project: ProjectPageContent }) => {
  const { title, tagline, intro, status, liveUrl, githubUrl } = project

  return (
    <div className="bg-cream">
      <div className={cn(container, "pt-10 pb-8 lg:pt-20 lg:pb-14")}>
        <Breadcrumb title={title} />

        <div className="mt-5 flex flex-col gap-5 lg:mt-8">
          <div>
            {githubUrl && <RepoLink href={githubUrl} />}
            {(status || liveUrl) && (
              <div className="mb-4 flex flex-wrap items-center gap-2 lg:mb-5">
                {status && (
                  <span className="inline-flex items-center gap-1.5 border border-ink bg-mint px-2 py-1 font-code text-[10px] leading-[1.4] tracking-[0.6px] text-ink uppercase">
                    <span
                      aria-hidden
                      className="size-1.5 rounded-full bg-dark-teal"
                    />
                    {status}
                  </span>
                )}
                {liveUrl && <OutlineLink href={liveUrl}>Live site</OutlineLink>}
              </div>
            )}
            <h1 className="font-display text-[30px] leading-[1.2] font-bold wrap-anywhere text-ink lg:text-[44px] lg:leading-[1.136]">
              {title}
            </h1>
          </div>

          {tagline && (
            <p className="max-w-[860px] font-display text-[24px] leading-[1.333] wrap-anywhere text-dark-teal lg:text-[38px] lg:leading-[1.158]">
              {tagline}
            </p>
          )}

          {intro && (
            <div className="flex max-w-[760px] flex-col gap-4 font-body text-[15px] leading-[1.55] font-light wrap-anywhere text-body lg:text-[16px] lg:leading-6">
              {typeof intro === "string" ? (
                <p className="whitespace-pre-line">{intro}</p>
              ) : (
                <PortableText value={intro} components={introComponents} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProjectHero
