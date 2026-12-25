"use client"

import React, { memo, useCallback, useRef } from "react"
import ReactPlayer from "react-player"
import {
  MediaCaptionsButton,
  MediaControlBar,
  MediaController,
  MediaFullscreenButton,
  MediaMuteButton,
  MediaPlayButton,
  MediaTimeDisplay,
  MediaTimeRange,
} from "media-chrome/react"

export interface VideoPlayerProps {
  src: string
  /** Play as soon as it is ready: the reader already asked for it. */
  playOnReady: boolean
  onVideo: (video: HTMLVideoElement | null) => void
  onDuration: (seconds: number) => void
  onPlay: () => void
  onError: () => void
}

const theme = {
  "--media-primary-color": "#ffffff",
  "--media-control-background": "transparent",
  "--media-control-hover-background": "transparent",
  "--media-font-family": "var(--font-code)",
  "--media-font-size": "12px",
  "--media-range-bar-color": "var(--color-mint)",
  "--media-range-track-background": "rgba(255, 255, 255, 0.25)",
  "--media-range-track-height": "4px",
  "--media-range-thumb-background": "#ffffff",
  "--media-focus-box-shadow": "inset 0 0 0 2px var(--color-mint)",
} as React.CSSProperties

/**
 * A file, YouTube, Vimeo or Mux video with the site's own controls. Memoised:
 * the player puts the volume back to full each time it renders.
 */
const VideoPlayer = ({
  src,
  playOnReady,
  onVideo,
  onDuration,
  onPlay,
  onError,
}: VideoPlayerProps) => {
  // Read once, when the video turns up.
  const shouldPlay = useRef(playOnReady)

  const setVideo = useCallback(
    (video: HTMLVideoElement | null) => {
      onVideo(video)
      if (video && shouldPlay.current) {
        shouldPlay.current = false
        // Refused by the browser: the controls are there to start it.
        video.play()?.catch(() => {})
      }
    },
    [onVideo],
  )

  const reportDuration = (event: React.SyntheticEvent<HTMLVideoElement>) => {
    const { duration } = event.currentTarget
    if (Number.isFinite(duration) && duration > 0) onDuration(duration)
  }

  return (
    <MediaController className="absolute inset-0 size-full bg-ink" style={theme}>
      <ReactPlayer
        ref={setVideo}
        slot="media"
        src={src}
        width="100%"
        height="100%"
        preload="metadata"
        playsInline
        onLoadedMetadata={reportDuration}
        onDurationChange={reportDuration}
        onPlay={onPlay}
        onError={onError}
      />
      <MediaControlBar className="w-full items-center bg-ink/85 px-1 lg:px-4">
        <MediaPlayButton className="h-11 min-w-11" />
        <MediaTimeDisplay showDuration className="h-11 whitespace-nowrap" />
        <MediaTimeRange className="h-11 min-w-0 flex-1" />
        {/* Only for a video that has captions. */}
        <MediaCaptionsButton className="h-11 min-w-11 [&:not([mediasubtitleslist])]:hidden" />
        <MediaMuteButton className="h-11 min-w-11" />
        <MediaFullscreenButton className="h-11 min-w-11" />
      </MediaControlBar>
    </MediaController>
  )
}

export default memo(VideoPlayer)
