import React from "react"
import cn from "classnames"
import { PortableText, PortableTextComponents } from "@portabletext/react"
import {
  ProjectCallout,
  ProjectCode,
  ProjectImage as SanityProjectImage,
  ProjectQuote,
} from "@/data/schema"
import CodeBlock from "./CodeBlock"
import Contents from "./Contents"
import { toImageSlide, WriteUpContent } from "./project"
import ProjectImage from "./ProjectImage"
import { belowHeader, monoLabel, Section } from "./ui"
import { TextLink } from "./WriteUpText"

const prose =
  "font-body text-[16px] leading-[1.625] wrap-anywhere text-body lg:text-[19px] lg:leading-[1.684] lg:tracking-[-0.15px]"

const getComponents = ({
  body,
  headings,
}: WriteUpContent): PortableTextComponents => {
  const ids = new Map(headings.map(({ key, id }) => [key, id]))
  const figures = new Map(
    body
      .filter(
        item => item._type === "projectImage" && toImageSlide(item, "Figure"),
      )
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
      h3: ({ children }) => (
        <h4 className="pt-1 font-display text-[20px] leading-[1.4] font-medium wrap-anywhere text-ink lg:pt-2 lg:text-[28px] lg:leading-[1.25] lg:tracking-[-0.14px]">
          {children}
        </h4>
      ),
    },
    list: {
      bullet: ({ children }) => (
        <ul className="flex flex-col gap-3">{children}</ul>
      ),
      number: ({ children }) => (
        <ol className="flex flex-col gap-3 [counter-reset:step]">{children}</ol>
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
            "relative pl-[38px] [counter-increment:step] before:absolute before:top-[0.45em] before:left-0 before:font-code before:text-[12px] before:leading-[1.4] before:font-bold before:tracking-[0.72px] before:text-dark-teal before:content-[counter(step,decimal-leading-zero)] lg:before:top-[0.5em]",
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
        <code className="font-code text-dark-teal lg:tracking-normal">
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
        const figure = toImageSlide(value, `Figure ${number}`)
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
        <aside className="flex flex-col gap-2 border border-ink bg-white p-[18px] shadow-[6px_6px_0_var(--color-dark-teal)] lg:px-6 lg:py-[22px] lg:shadow-[10px_10px_0_var(--color-dark-teal)]">
          {value.label && (
            <p className={cn(monoLabel, "font-bold wrap-anywhere text-dark-teal")}>
              <span aria-hidden>▪ </span>
              {value.label}
            </p>
          )}
          <p className="font-body text-[16px] leading-[1.625] wrap-anywhere whitespace-pre-line text-ink lg:text-[17px] lg:leading-[1.588]">
            {value.text}
          </p>
        </aside>
      ),
    },
  }
}

const WriteUp = ({
  title,
  content,
}: {
  title: string
  content: WriteUpContent
}) => {
  const { body, headings, minutes, updated } = content

  return (
    <Section
      id="write-up"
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
          <div className="lg:sticky lg:top-[127px] lg:max-h-[calc(100dvh-151px)] lg:overflow-y-auto">
            {headings.length > 0 && <Contents headings={headings} />}
            <div
              className={cn(
                monoLabel,
                "flex flex-wrap gap-x-2 gap-y-1.5 text-body lg:flex-col",
                headings.length > 0 &&
                  "mt-2.5 lg:mt-6 lg:border-t lg:border-hairline lg:pt-5",
              )}
            >
              <span>{minutes} min read</span>
              {updated && (
                <>
                  <span aria-hidden className="lg:hidden">
                    ·
                  </span>
                  <span>Updated {updated}</span>
                </>
              )}
            </div>
          </div>
        </div>
        <div className="flex max-w-[760px] min-w-0 flex-1 flex-col gap-5 lg:gap-6">
          <PortableText value={body} components={getComponents(content)} />
        </div>
      </div>
    </Section>
  )
}

export default WriteUp
