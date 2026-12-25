import React from "react"
import cn from "classnames"
import { PortableTextMarkComponentProps } from "@portabletext/react"
import { focusRing } from "../blog/shared"

/** A link in running text. Other sites open in a new tab. */
export const TextLink = ({
  children,
  value,
}: PortableTextMarkComponentProps<{ _type: string; href?: string }>) => {
  const href = value?.href?.trim()
  if (!href) return <>{children}</>
  const isExternal = /^https?:/i.test(href)

  return (
    <a
      href={href}
      {...(isExternal && { target: "_blank", rel: "noopener noreferrer" })}
      className={cn(
        "text-dark-teal underline underline-offset-4 hover:decoration-2",
        focusRing,
      )}
    >
      {children}
    </a>
  )
}
