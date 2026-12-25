import React from "react"
import cn from "classnames"
import { PortableTextMarkComponentProps } from "@portabletext/react"
import { focusRing } from "../blog/shared"
import { toLabel } from "./project"

/** A link in running text. Other sites open in a new tab. */
export const TextLink = ({
  children,
  value,
}: Pick<
  PortableTextMarkComponentProps<{ _type: string; href?: string }>,
  "children" | "value"
>) => {
  const href = value?.href?.trim()
  if (!href) return <>{children}</>
  const isExternal = /^https?:/i.test(href)

  return (
    <a
      href={href}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
      className={cn(
        "text-ink underline underline-offset-4 hover:decoration-2",
        focusRing,
      )}
    >
      {children}
    </a>
  )
}

/** Plain text, with the web addresses in it as links. */
export const LinkedText = ({ text = "" }: { text?: string }) => (
  <>
    {/* A full stop or bracket after an address isn't part of it. */}
    {text
      .split(/(https?:\/\/[^\s<>]*[^\s<>.,;:!?)\]'"’”])/i)
      .map((part, index) =>
        index % 2 ? (
          <TextLink key={index} value={{ _type: "link", href: part }}>
            {toLabel(part)}
          </TextLink>
        ) : (
          part
        ),
      )}
  </>
)
