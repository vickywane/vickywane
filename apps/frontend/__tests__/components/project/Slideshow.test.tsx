import { fireEvent, render, screen, within } from "@testing-library/react"
import "../../../test-utils/browserMocks"

jest.mock("next/dynamic", () => () => {
  const VideoPlayer = ({
    onDuration,
    onError,
    onVideo,
  }: import("../../../src/components/project/VideoPlayer").VideoPlayerProps) => (
    <>
      <video data-testid="video" ref={onVideo} />
      <button onClick={() => onDuration(151)}>report length</button>
      <button onClick={onError}>break</button>
    </>
  )
  return VideoPlayer
})

import Slideshow from "../../../src/components/project/Slideshow"
import { Slide } from "../../../src/components/project/project"
import { formatDuration } from "../../../src/components/project/VideoStage"

const image = (name: string): Slide => ({
  kind: "image",
  image: { publicId: name, type: "image" },
  alt: name,
  caption: `${name} caption`,
})
const video = (src = "https://x.test/demo.mp4"): Slide => ({
  kind: "video",
  src,
  caption: "The walkthrough",
})

const play = jest.fn()
const pause = jest.fn()
beforeEach(() => {
  play.mockResolvedValue(undefined)
  HTMLMediaElement.prototype.play = play
  HTMLMediaElement.prototype.pause = pause
})

const carousel = () => screen.getByRole("group")
const press = (name: RegExp | string) =>
  fireEvent.click(screen.getByRole("button", { name }))

describe("Slideshow", () => {
  it("moves with the arrows and wraps around", () => {
    render(<Slideshow slides={[video(), image("one"), image("two")]} />)
    expect(screen.getByText(/01 \/ 03 · Video/)).toBeInTheDocument()

    press("Next item")
    expect(screen.getByText("02 / 03 · Screenshot")).toBeInTheDocument()
    press("Previous item")
    press("Previous item")
    expect(screen.getByText("03 / 03 · Screenshot")).toBeInTheDocument()
  })

  it("moves with the arrow keys, thumbnails and a swipe", () => {
    render(<Slideshow slides={[image("one"), image("two"), image("three")]} />)

    fireEvent.keyDown(carousel(), { key: "ArrowRight" })
    expect(screen.getByText(/^02/)).toBeInTheDocument()

    press("Show three caption")
    expect(screen.getByText(/^03/)).toBeInTheDocument()

    const swipe = (from: number, to: number, y = 0) => {
      const stage = screen.getByRole("button", { name: /full screen/ })
      fireEvent.touchStart(stage, { touches: [{ clientX: from, clientY: 0 }] })
      fireEvent.touchEnd(stage, {
        changedTouches: [{ clientX: to, clientY: y }],
      })
    }
    swipe(0, 200)
    expect(screen.getByText(/^02/)).toBeInTheDocument()
    swipe(0, 20) // Too short.
    swipe(0, 100, 300) // A scroll.
    expect(screen.getByText(/^02/)).toBeInTheDocument()
  })

  it("has no arrows, thumbnails or count for a single item", () => {
    render(<Slideshow slides={[image("one")]} />)
    expect(screen.queryByRole("button", { name: "Next item" })).toBeNull()
    expect(screen.queryByRole("list")).toBeNull()
    expect(screen.getByText("Screenshot")).toBeInTheDocument()
  })

  it("opens a screenshot full screen, where the arrows skip the video", () => {
    render(<Slideshow slides={[video(), image("one"), image("two")]} />)
    press("Next item")
    press(/View full screen/)

    const dialog = screen.getByRole("dialog")
    expect(within(dialog).getByText("one caption")).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: "ArrowRight" })
    expect(within(dialog).getByText("two caption")).toBeInTheDocument()
    fireEvent.keyDown(dialog, { key: "ArrowRight" })
    expect(within(dialog).getByText("one caption")).toBeInTheDocument()

    fireEvent.click(within(dialog).getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog")).toBeNull()
  })

  it("plays on a click, keeps focus, and pauses when it is left", () => {
    render(<Slideshow slides={[video(), image("one")]} />)
    press(/Play walkthrough/)

    expect(play).toHaveBeenCalledTimes(1)
    expect(document.activeElement).toContainElement(screen.getByTestId("video"))

    pause.mockClear()
    press("Next item")
    expect(pause).toHaveBeenCalled()
  })

  it("shows the length once it is known", () => {
    render(<Slideshow slides={[video()]} />)
    fireEvent.click(screen.getByText("report length"))
    expect(screen.getByText("Video · 2:31")).toBeInTheDocument()
  })

  it("loads another site's player only after a click", () => {
    render(<Slideshow slides={[video("https://youtu.be/x")]} />)
    expect(screen.queryByTestId("video")).toBeNull()
    press(/Play walkthrough/)
    expect(screen.getByTestId("video")).toBeInTheDocument()
  })

  it("embeds a Loom video after a click, and drops it when it is left", () => {
    const src = "https://www.loom.com/share/abc123"
    render(<Slideshow slides={[video(src), image("one")]} />)
    expect(screen.queryByTitle("The walkthrough")).toBeNull()

    press(/Play walkthrough/)
    expect(screen.getByTitle("The walkthrough")).toHaveAttribute(
      "src",
      expect.stringContaining("loom.com/embed/abc123"),
    )
    press("Next item")
    expect(screen.queryByTitle("The walkthrough")).toBeNull()
  })

  it("links to a video that can't play", () => {
    render(<Slideshow slides={[video()]} />)
    fireEvent.click(screen.getByText("break"))
    expect(
      screen.getByRole("link", { name: /Open the video/ }),
    ).toHaveAttribute("href", "https://x.test/demo.mp4")
  })
})

it.each([
  [4.6, "0:05"],
  [151, "2:31"],
  [3661, "1:01:01"],
])("formats %s seconds as %s", (seconds, text) => {
  expect(formatDuration(seconds)).toBe(text)
})
