import React from "react"
import cn from "classnames"
import { PortableText, PortableTextComponents } from "@portabletext/react"
import {
  ProjectBody,
  ProjectCallout,
  ProjectCode,
  ProjectImage as SanityProjectImage,
  ProjectQuote,
} from "@/data/schema"
import CodeBlock from "./CodeBlock"
import Overview from "./Overview"
import { getHeadingIds, ProjectPageContent, toFigure } from "./project"
import ProjectImage from "./ProjectImage"
import { container } from "../blog/shared"
import { belowHeader, monoLabel, Section } from "./ui"
import { LinkedText, TextLink } from "./WriteUpText"

const prose =
  "font-body text-[16px] leading-[1.625] wrap-anywhere text-body lg:text-[19px] lg:leading-[1.684] lg:tracking-[-0.15px]"

const getComponents = (body: ProjectBody): PortableTextComponents => {
  const ids = getHeadingIds(body)
  const figures = new Map(
    body
      .filter(item => item._type === "projectImage" && toFigure(item, "Figure"))
      .map((item, index) => [item._key, index + 1]),
  )

  return {
    block: {
      normal: ({ children }) => (
        <p className={cn(prose, "whitespace-pre-line")}>{children}</p>
      ),
      lead: ({ children }) => (
        <p className="font-display text-[19px] leading-[1.526] wrap-anywhere whitespace-pre-line text-ink lg:text-[20px] lg:leading-[1.6]">
          {children}
        </p>
      ),
      h2: ({ children, value }) => (
        <h3
          id={ids.get(value._key ?? "")}
          className={cn(
            belowHeader,
            "pt-4 font-display text-[24px] leading-[1.333] font-normal wrap-anywhere text-ink lg:pt-8 lg:text-[38px] lg:leading-[1.158]",
          )}
        >
          {children}
        </h3>
      ),
      h3: ({ children, value }) => (
        <h4
          id={ids.get(value._key ?? "")}
          className={cn(
            belowHeader,
            "pt-1 font-display text-[20px] leading-[1.4] font-medium wrap-anywhere text-ink lg:pt-2 lg:text-[28px] lg:leading-[1.25] lg:tracking-[-0.14px]",
          )}
        >
          {children}
        </h4>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="flex flex-col gap-3 [li_&]:mt-3">{children}</ul>
      ),
      number: ({ children }) => (
        <ol className="flex flex-col gap-3 [counter-reset:step] [li_&]:mt-3">
          {children}
        </ol>
      ),
    },
    listItem: {
      bullet: ({ children }) => (
        <li className={cn(prose, "relative pl-[38px]")}>
          <span
            aria-hidden
            className="absolute top-[0.65em] left-[7px] size-[7px] bg-dark-teal"
          />
          {children}
        </li>
      ),
      number: ({ children }) => (
        <li
          className={cn(
            prose,
            "relative pl-[38px] [counter-increment:step] before:absolute before:top-[0.45em] before:left-0 before:font-code before:text-[12px] before:leading-[1.4] before:font-bold before:tracking-[0.72px] before:text-body before:content-[counter(step,decimal-leading-zero)] lg:before:top-[0.5em]",
          )}
        >
          {children}
        </li>
      ),
    },
    marks: {
      link: TextLink,
      strong: ({ children }) => (
        <strong className="font-bold">{children}</strong>
      ),
      code: ({ children }) => (
        <code className="font-code text-ink lg:tracking-normal">
          {children}
        </code>
      ),
    },
    types: {
      codeField: ({ value }: { value: ProjectCode }) => (
        <CodeBlock
          code={value.code}
          language={value.language}
          filename={value.filename}
        />
      ),
      projectImage: ({
        value,
      }: {
        value: SanityProjectImage & { _key: string }
      }) => {
        const number = figures.get(value._key)
        const figure = toFigure(value, `Figure ${number}`)
        if (!figure) return null
        const { image, alt, caption } = figure
        return (
          <figure className="flex flex-col gap-3 py-1 lg:py-2">
            <ProjectImage
              asset={image}
              alt={alt}
              width={image.width ?? 1600}
              height={image.height ?? 900}
              sizes="(min-width: 1024px) 760px, 100vw"
              className="h-auto w-full border border-ink bg-white"
            />
            <figcaption className="font-code text-[12px] leading-[1.4] tracking-[0.72px] wrap-anywhere text-body">
              <b>Fig. {number}</b>
              {caption && <span className="ml-3">{caption}</span>}
            </figcaption>
          </figure>
        )
      },
      projectQuote: ({ value }: { value: ProjectQuote }) => (
        <figure className="flex flex-col gap-3 border-l-3 border-dark-teal py-1 pl-5 lg:pl-7">
          <blockquote className="font-display text-[20px] leading-[1.4] wrap-anywhere whitespace-pre-line text-ink lg:text-[26px] lg:leading-[1.385]">
            {value.text}
          </blockquote>
          {value.source && (
            <figcaption className={cn(monoLabel, "wrap-anywhere text-body")}>
              — {value.source}
            </figcaption>
          )}
        </figure>
      ),
      projectCallout: ({ value }: { value: ProjectCallout }) => (
        <aside className="flex flex-col gap-2 border border-ink bg-white p-[18px] lg:px-6 lg:py-[22px]">
          {value.label && (
            <p className={cn(monoLabel, "font-bold wrap-anywhere text-body")}>
              {value.label}
            </p>
          )}
          <p className="font-body text-[16px] leading-[1.625] wrap-anywhere whitespace-pre-line text-ink lg:text-[17px] lg:leading-[1.588]">
            <LinkedText text={value.text} />
          </p>
        </aside>
      ),
    },
  }
}

/**
 * The rich text a project has in Sanity's "Write-up body" field, beside its
 * Overview, which stays in view on desktop. Without a write-up, the Overview.
 */
const WriteUp = ({ project }: { project: ProjectPageContent }) => {
  const { title, body, overview } = project

  if (!body) {
    if (!overview.facts.length && !overview.links.length) return null
    return (
      <div className="border-t border-hairline bg-cream">
        <div className={cn(container, "py-16 lg:py-[100px]")}>
          <Overview overview={overview} />
        </div>
      </div>
    )
  }

  return (
    <Section
      title={
        <>
          Behind The <span className="font-bold">Build</span>
        </>
      }
      intro={`How ${title} was built.`}
      className="bg-cream"
    >
      <div className="mt-7 flex flex-col gap-7 lg:mt-14 lg:flex-row lg:gap-14 xl:gap-24">
        {/* Sticky needs the column to be as tall as the text, not the rail. */}
        <div className="shrink-0 lg:w-[220px] xl:w-[260px]">
          {/* The padding leaves room for focus outlines, which it would cut. */}
          <div className="lg:sticky lg:top-[123px] lg:-m-1 lg:max-h-[calc(100dvh-147px)] lg:overflow-y-auto lg:p-1">
            <Overview overview={overview} />
          </div>
        </div>
        <article className="flex max-w-[760px] min-w-0 flex-1 flex-col gap-5 lg:gap-6">
          <PortableText value={body} components={getComponents(body)} />
        </article>
      </div>
    </Section>
  )
}

export default WriteUp
