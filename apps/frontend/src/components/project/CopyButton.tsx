"use client"

import React, { useEffect, useState } from "react"

const LABELS = { idle: "Copy", copied: "Copied", failed: "Can’t copy" }

const CopyButton = ({ text }: { text: string }) => {
  const [state, setState] = useState<keyof typeof LABELS>("idle")

  useEffect(() => {
    if (state === "idle") return
    const timer = setTimeout(() => setState("idle"), 2000)
    return () => clearTimeout(timer)
  }, [state])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setState("copied")
    } catch {
      setState("failed")
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="-my-3.5 -mr-3 flex min-h-11 min-w-11 cursor-pointer items-center justify-center px-3 text-white uppercase underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:-outline-offset-4 focus-visible:outline-mint"
    >
      <span aria-live="polite">{LABELS[state]}</span>
      {state === "idle" && <span className="sr-only"> code</span>}
    </button>
  )
}

export default CopyButton
