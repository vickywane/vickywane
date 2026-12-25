"use client"

import React, { useEffect, useRef, useState } from "react"
import cn from "classnames"
import { FaPlay } from "react-icons/fa"
import { FiArrowLeft, FiArrowRight } from "react-icons/fi"
import { focusRing } from "../blog/shared"
import Lightbox from "./Lightbox"
import { ImageSlide, Slide } from "./project"
import ProjectImage from "./ProjectImage"
import { monoLabel } from "./ui"
import VideoStage, { formatDuration } from "./VideoStage"

const SWIPE_DISTANCE = 50

const arrowButton = cn(
  "flex h-[45px] w-14 cursor-pointer items-center justify-center border border-ink text-ink transition-colors hover:bg-ink hover:text-white lg:w-[66px]",
  focusRing,
)

const pad = (value: number) => String(value).padStart(2, "0")

/**
 * The video first, then the screenshots. Arrows, thumbnails, the arrow keys and
 * a swipe change the item; a click on a screenshot opens it full screen.
 */
const Slideshow = ({ slides }: { slides: Slide[] }) => {
  const [index, setIndex] = useState(0)
  const [duration, setDuration] = useState<number>()
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const thumbnailsRef = useRef<HTMLUListElement>(null)
  const touchRef = useRef<{ x: number; y: number } | null>(null)

  const slide = slides[index]
  const video = slides.find(item => item.kind === "video")
  const isMultiple = slides.length > 1
  const imageCount = slides.filter(({ kind }) => kind === "image").length

  const move = (step: 1 | -1) =>
    setIndex(current => (current + step + slides.length) % slides.length)

  /** To the next screenshot, past the video. */
  const moveInLightbox = (step: 1 | -1) =>
    setIndex(current => {
      let next = current
      do next = (next + step + slides.length) % slides.length
      while (slides[next].kind !== "image")
      return next
    })

  // Keeps the current thumbnail in view, without scrolling the page to it.
  useEffect(() => {
    const list = thumbnailsRef.current
    const item = list?.children[index] as HTMLElement | undefined
    if (!list || !item) return
    const left = item.offsetLeft - list.offsetLeft
    if (left < list.scrollLeft) list.scrollLeft = left
    else if (left + item.offsetWidth > list.scrollLeft + list.clientWidth)
      list.scrollLeft = left + item.offsetWidth - list.clientWidth
  }, [index])

  const inControls = (target: EventTarget) =>
    (target as Element).closest?.("media-control-bar") != null

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!isMultiple || event.altKey || event.ctrlKey || event.metaKey) return
    // The video's own controls use the arrow keys to seek.
    if ((event.target as Element).closest?.("media-controller")) return
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    move(event.key === "ArrowRight" ? 1 : -1)
  }

  const onTouchEnd = (event: React.TouchEvent) => {
    const start = touchRef.current
    touchRef.current = null
    if (!start || !isMultiple) return
    const { clientX, clientY } = event.changedTouches[0]
    const dx = clientX - start.x
    if (Math.abs(dx) < SWIPE_DISTANCE) return
    if (Math.abs(dx) < Math.abs(clientY - start.y) * 1.5) return
    move(dx < 0 ? 1 : -1)
  }

  const label = [
    isMultiple && `${pad(index + 1)} / ${pad(slides.length)}`,
    slide.kind === "video" ? "Video" : "Screenshot",
    slide.kind === "video" && duration && formatDuration(duration),
  ]
    .filter(Boolean)
    .join(" · ")

  return (
    <div
      role="group"
      aria-roledescription={isMultiple ? "carousel" : undefined}
      aria-label={video ? "Walkthrough and screenshots" : "Screenshots"}
      onKeyDown={onKeyDown}
      className="mt-6 lg:mt-[42px]"
    >
      <div
        onTouchStart={event => {
          const { clientX, clientY } = event.touches[0]
          touchRef.current =
            event.touches.length === 1 && !inControls(event.target)
              ? { x: clientX, y: clientY }
              : null
        }}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => (touchRef.current = null)}
        className={cn(
          "relative aspect-video touch-pan-y touch-pinch-zoom border border-ink shadow-[6px_6px_0_var(--color-dark-teal)] lg:shadow-[10px_10px_0_var(--color-dark-teal)]",
          slide.kind === "video" ? "bg-ink" : "bg-white",
        )}
      >
        {video && (
          <div hidden={slide.kind !== "video"} className="absolute inset-0">
            <VideoStage
              slide={video}
              isShown={slide.kind === "video"}
              duration={duration}
              onDuration={setDuration}
            />
          </div>
        )}
        {slide.kind === "image" && (
          <button
            type="button"
            aria-label={`View full screen: ${slide.alt}`}
            onClick={() => setIsLightboxOpen(true)}
            className="absolute inset-0 cursor-zoom-in focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-dark-teal"
          >
            <ProjectImage
              key={slide.image.publicId}
              asset={slide.image}
              alt=""
              fill
              loading={index === 0 ? "eager" : "lazy"}
              sizes="(min-width: 1440px) 1200px, 100vw"
              className="object-contain"
            />
          </button>
        )}
      </div>

      <div className="mt-5 flex items-center gap-6 lg:mt-7">
        <div aria-live="polite" className="flex min-w-0 flex-1 flex-col gap-1">
          <p className={cn(monoLabel, "text-dark-teal")}>{label}</p>
          {slide.caption && (
            <p className="font-body text-[15px] leading-[1.5] wrap-anywhere text-ink lg:text-[16px]">
              {slide.caption}
            </p>
          )}
        </div>
        {isMultiple && (
          <div className="flex shrink-0 gap-2 lg:gap-6">
            <button
              type="button"
              aria-label="Previous item"
              onClick={() => move(-1)}
              className={arrowButton}
            >
              <FiArrowLeft aria-hidden size={22} />
            </button>
            <button
              type="button"
              aria-label="Next item"
              onClick={() => move(1)}
              className={arrowButton}
            >
              <FiArrowRight aria-hidden size={22} />
            </button>
          </div>
        )}
      </div>

      {isMultiple && (
        <ul
          ref={thumbnailsRef}
          className="mt-4 flex gap-2 overflow-x-auto [scrollbar-width:thin] lg:mt-6 lg:gap-4"
        >
          {slides.map((item, position) => {
            const asset = item.kind === "video" ? item.poster : item.image
            const isCurrent = position === index
            return (
              <li
                key={position}
                className="w-24 shrink-0 lg:w-[calc((100%-80px)/6)]"
              >
                <button
                  type="button"
                  aria-label={`Show ${item.kind === "video" ? "the video" : (item.caption ?? item.alt)}`}
                  aria-current={isCurrent || undefined}
                  onClick={() => setIndex(position)}
                  className={cn(
                    "relative block aspect-video w-full cursor-pointer overflow-hidden focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-dark-teal",
                    item.kind === "video" ? "bg-ink" : "bg-white",
                  )}
                >
                  {asset && (
                    <ProjectImage
                      asset={asset}
                      alt=""
                      fill
                      sizes="(min-width: 1024px) 190px, 96px"
                      className={cn(
                        "object-cover transition-opacity",
                        !isCurrent && "opacity-60 hover:opacity-100",
                      )}
                    />
                  )}
                  {item.kind === "video" && (
                    <>
                      <span className="absolute inset-0 m-auto flex size-[22px] items-center justify-center rounded-full bg-dark-teal text-white lg:size-9">
                        <FaPlay
                          aria-hidden
                          className="size-2 translate-x-px lg:size-3"
                        />
                      </span>
                      <span
                        aria-hidden
                        className="absolute bottom-2 left-2 hidden bg-white px-1.5 py-0.5 font-code text-[10px] leading-[1.4] tracking-[0.6px] text-ink uppercase lg:block"
                      >
                        Video
                        {duration !== undefined &&
                          ` · ${formatDuration(duration)}`}
                      </span>
                    </>
                  )}
                  {/* Above the picture, which would cover a border. */}
                  <span
                    aria-hidden
                    className={cn(
                      "absolute inset-0",
                      isCurrent
                        ? "border-2 border-dark-teal lg:border-3"
                        : "border border-hairline",
                    )}
                  />
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <Lightbox
        slide={
          isLightboxOpen && slide.kind === "image"
            ? (slide as ImageSlide)
            : undefined
        }
        hasMore={imageCount > 1}
        onMove={moveInLightbox}
        onClose={() => setIsLightboxOpen(false)}
      />
    </div>
  )
}

export default Slideshow
