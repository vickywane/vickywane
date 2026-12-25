import React from "react"
import SyntaxHighlighter from "react-syntax-highlighter"
import { ProjectCode } from "@/data/schema"
import CopyButton from "./CopyButton"

/** Sanity's code field and highlight.js name some languages differently. */
const LANGUAGES: Record<string, string> = {
  tsx: "typescript",
  jsx: "javascript",
  sh: "bash",
  html: "xml",
  groq: "javascript",
  text: "plaintext",
}

const MINT = { color: "var(--color-mint)" }
const DIM = { color: "rgba(255, 255, 255, 0.6)" }
const OLIVE = { color: "var(--color-soft-yellow-green)" }

const theme: Record<string, React.CSSProperties> = {
  hljs: { color: "#ffffff" },
  "hljs-string": MINT,
  "hljs-regexp": MINT,
  "hljs-symbol": MINT,
  "hljs-addition": MINT,
  "hljs-number": OLIVE,
  "hljs-literal": OLIVE,
  "hljs-keyword": OLIVE,
  "hljs-selector-tag": OLIVE,
  "hljs-comment": DIM,
  "hljs-quote": DIM,
  "hljs-deletion": DIM,
}

/** Coloured on the server, so no highlighter is sent to the reader. */
const CodeBlock = ({ code = "", language, filename }: Partial<ProjectCode>) => {
  const text = code.replace(/\s+$/, "")
  const name = filename?.trim() || language || "Code"

  return (
    <figure className="bg-ink shadow-[6px_6px_0_var(--color-dark-teal)] lg:shadow-[10px_10px_0_var(--color-dark-teal)]">
      <figcaption className="flex items-center justify-between gap-4 border-b border-white/15 px-4 py-3 font-code text-[12px] leading-[1.4] tracking-[0.72px] text-white/70 lg:px-5">
        <span className="min-w-0 wrap-anywhere">{name}</span>
        <CopyButton text={text} />
      </figcaption>
      {/* Focusable, so the keyboard can scroll it sideways. */}
      <div
        role="region"
        aria-label={`Code: ${name}`}
        tabIndex={0}
        className="overflow-x-auto px-4 pt-4 pb-[18px] font-code text-[14px] leading-[1.571] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-mint lg:px-5 lg:text-[15px] lg:leading-[1.6]"
      >
        <SyntaxHighlighter
          language={LANGUAGES[language ?? ""] ?? language ?? "plaintext"}
          style={theme}
          showLineNumbers
          lineNumberStyle={{
            color: "rgba(255, 255, 255, 0.45)",
            minWidth: "24px",
            paddingRight: "20px",
            boxSizing: "content-box",
            userSelect: "none",
          }}
          customStyle={{ margin: 0, width: "max-content", minWidth: "100%" }}
          codeTagProps={{ style: { fontFamily: "inherit" } }}
        >
          {text}
        </SyntaxHighlighter>
      </div>
    </figure>
  )
}

export default CodeBlock
