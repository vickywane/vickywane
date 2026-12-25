"use client"

import React, { useEffect, useRef } from "react"
import cn from "classnames"
import { FiArrowLeft, FiArrowRight, FiX } from "react-icons/fi"
import { ImageSlide } from "./project"
import ProjectImage from "./ProjectImage"

const button =
  "flex size-11 shrink-0 cursor-pointer items-center justify-center border border-white text-white transition-colors hover:bg-white hover:text-ink focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-mint"

interface LightboxProps {
  /** The screenshot shown, or undefined while closed. */
  slide?: ImageSlide
  hasMore: boolean
  onMove: (step: 1 | -1) => void
  onClose: () => void
}

/**
 * A screenshot over the whole screen. A native modal <dialog>: it sits above
 * the sticky header, keeps focus inside and gives it back when it closes.
 */
const Lightbox = ({ slide, hasMore, onMove, onClose }: LightboxProps) => {
  const ref = useRef<HTMLDialogElement>(null)
  const isOpen = slide !== undefined

  useEffect(() => {
    const dialog = ref.current
    if (!dialog || dialog.open === isOpen) return
    if (isOpen) dialog.showModal()
    else dialog.close()
  }, [isOpen])

  return (
    <dialog
      ref={ref}
      aria-label="Screenshot"
      // Escape. Also when the browser closes it by itself.
      onClose={onClose}
      onKeyDown={event => {
        // Not also the slideshow's: it would move twice.
        event.stopPropagation()
        if (!hasMore) return
        if (event.key === "ArrowRight") onMove(1)
        if (event.key === "ArrowLeft") onMove(-1)
      }}
      className="m-0 h-dvh max-h-none w-full max-w-none flex-col bg-ink p-4 open:flex lg:p-8"
    >
      {slide && (
        <>
          <div className="flex items-center gap-3">
            <p
              aria-live="polite"
              className="min-w-0 flex-1 font-body text-[15px] leading-[1.5] wrap-anywhere text-white"
            >
              {slide.caption ?? slide.alt}
            </p>
            {hasMore && (
              <>
                <button
                  type="button"
                  aria-label="Previous screenshot"
                  onClick={() => onMove(-1)}
                  className={button}
                >
                  <FiArrowLeft aria-hidden size={20} />
                </button>
                <button
                  type="button"
                  aria-label="Next screenshot"
                  onClick={() => onMove(1)}
                  className={button}
                >
                  <FiArrowRight aria-hidden size={20} />
                </button>
              </>
            )}
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className={cn(button, "ml-2")}
            >
              <FiX aria-hidden size={20} />
            </button>
          </div>
          <div className="relative mt-4 min-h-0 flex-1">
            <ProjectImage
              key={slide.image.publicId}
              asset={slide.image}
              alt={slide.alt}
              fill
              sizes="100vw"
              className="object-contain"
            />
          </div>
        </>
      )}
    </dialog>
  )
}

export default Lightbox
