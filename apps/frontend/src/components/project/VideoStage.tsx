"use client"

import React, { useCallback, useEffect, useRef, useState } from "react"
import dynamic from "next/dynamic"
import { FaPlay } from "react-icons/fa"
import { VideoSlide } from "./project"
import ProjectImage from "./ProjectImage"
import { ExternalLink } from "./ui"

// The player is large and only projects with a video need it.
const VideoPlayer = dynamic(() => import("./VideoPlayer"), { ssr: false })

/** Played by the browser itself, so reading its length costs next to nothing. */
const VIDEO_FILE = /\.(?:mp4|webm|mov|m4v|og[gv])(?:[?#]|$)/i

/** Loom has no player to control, only a page to embed. */
const getLoomEmbed = (src: string) => {
  const id = /^https?:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/(\w+)/i.exec(
    src,
  )?.[1]
  return id && `https://www.loom.com/embed/${id}?autoplay=1`
}

export const formatDuration = (seconds: number) => {
  const total = Math.round(seconds)
  const pad = (value: number) => String(value).padStart(2, "0")
  const hours = Math.floor(total / 3600)
  const minutes = Math.floor(total / 60) % 60
  return hours
    ? `${hours}:${pad(minutes)}:${pad(total % 60)}`
    : `${minutes}:${pad(total % 60)}`
}

interface VideoStageProps {
  slide: VideoSlide
  isShown: boolean
  duration?: number
  onDuration: (seconds: number) => void
}

/** The video behind its poster, until it plays. Hiding it pauses it. */
const VideoStage = ({
  slide,
  isShown,
  duration,
  onDuration,
}: VideoStageProps) => {
  const { src, poster } = slide
  const loomEmbed = getLoomEmbed(src)
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const playerRef = useRef<HTMLDivElement>(null)
  const [hasStarted, setHasStarted] = useState(false)
  const [hasFailed, setHasFailed] = useState(false)

  const onVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video
  }, [])
  const onPlay = useCallback(() => setHasStarted(true), [])
  const onError = useCallback(() => setHasFailed(true), [])

  useEffect(() => {
    if (isShown) return
    videoRef.current?.pause()
    // An embed can't be told to pause, so it goes back to its poster.
    if (loomEmbed) setHasStarted(false)
  }, [isShown, loomEmbed])

  // The play button has gone, and focus with it. Not in the click: the player
  // is inert until it has started, and can't take focus.
  useEffect(() => {
    if (hasStarted) playerRef.current?.focus({ preventScroll: true })
  }, [hasStarted])

  const start = () => {
    setHasStarted(true)
    videoRef.current?.play()?.catch(() => {})
  }

  if (hasFailed) {
    return (
      <div className="flex size-full flex-col items-center justify-center gap-4 p-6 text-center">
        <p className="font-body text-[16px] leading-6 text-white">
          The video can’t play here.
        </p>
        <ExternalLink
          href={src}
          className="font-display text-[15px] leading-[44px] text-white underline underline-offset-4 focus-visible:outline-mint!"
        >
          Open the video ↗
        </ExternalLink>
      </div>
    )
  }

  return (
    <>
      {/* Embedded players load the other site's code, so they wait for a click. */}
      {(hasStarted || VIDEO_FILE.test(src)) && (
        <div
          ref={playerRef}
          tabIndex={-1}
          inert={!hasStarted}
          className="absolute inset-0 outline-none"
        >
          {loomEmbed ? (
            <iframe
              src={loomEmbed}
              title={slide.caption}
              allow="autoplay; fullscreen; picture-in-picture"
              allowFullScreen
              className="size-full border-0"
            />
          ) : (
            <VideoPlayer
              src={src}
              playOnReady={hasStarted}
              onVideo={onVideo}
              onDuration={onDuration}
              onPlay={onPlay}
              onError={onError}
            />
          )}
        </div>
      )}

      {!hasStarted && (
        <button
          type="button"
          onClick={start}
          className="group absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-5 bg-ink focus-visible:outline-3 focus-visible:-outline-offset-6 focus-visible:outline-mint"
        >
          {poster && (
            <ProjectImage
              asset={poster}
              alt=""
              fill
              loading="eager"
              sizes="(min-width: 1440px) 1200px, 100vw"
              className="object-contain opacity-60"
            />
          )}
          <span className="relative flex size-14 items-center justify-center rounded-full border-2 border-white bg-dark-teal text-white transition-transform motion-safe:group-hover:scale-105 lg:size-[104px]">
            <FaPlay
              aria-hidden
              className="size-[18px] translate-x-0.5 lg:size-8 lg:translate-x-1"
            />
          </span>
          <span className="sr-only">
            Play walkthrough
            {duration !== undefined && ` · ${formatDuration(duration)}`}
          </span>
        </button>
      )}
    </>
  )
}

export default VideoStage
