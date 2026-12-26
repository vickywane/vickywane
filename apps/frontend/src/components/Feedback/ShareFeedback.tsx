import React, { useCallback, useState } from "react"
import FeedbackDialog from "./FeedbackDialog"

/** "Share feedback" in the footer, with a handwritten nudge pointing at it. */
const ShareFeedback = () => {
  const [isOpen, setIsOpen] = useState(false)
  const close = useCallback(() => setIsOpen(false), [])

  return (
    <div className="relative mt-5 w-fit">
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => setIsOpen(true)}
        className="block cursor-pointer border-b border-white font-display text-[16px] leading-[1.5] font-medium hover:border-white/60 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
      >
        Share feedback
      </button>

      {/* Decoration. It hangs over the space below without adding height. */}
      <div
        aria-hidden="true"
        className="pointer-events-none text-soft-yellow-green"
      >
        <svg
          viewBox="0 0 26 18"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.75}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute top-1.5 left-[129px] h-[18px] w-[26px] md:hidden"
        >
          <path d="M24 15c-6 1-10-8-22-9m6-4.5l-6 4.5 5.5 5" />
        </svg>
        <svg
          viewBox="0 0 66 44"
          fill="none"
          stroke="currentColor"
          strokeWidth={2}
          strokeLinecap="round"
          strokeLinejoin="round"
          className="absolute top-0.5 left-[130px] hidden h-[44px] w-[66px] md:block"
        >
          <path d="M64 33c-14 12-35 9-33-5 2-11 17-6 9 4-8 9-16-19-36-20m10-8l-10 8 11 7" />
        </svg>
        <p className="absolute top-[11px] left-[162px] origin-top-left -rotate-4 font-hand text-[20px] leading-none font-medium whitespace-nowrap md:top-5 md:left-[204px] md:text-[26px]">
          Do these designs
          <br />
          appeal to you?!
        </p>
      </div>

      <FeedbackDialog isOpen={isOpen} onClose={close} />
    </div>
  )
}

export default ShareFeedback
