import { sendGAEvent } from "@next/third-parties/google"
import { trackEvent } from "@/utils/analytics"

jest.mock("@next/third-parties/google", () => ({ sendGAEvent: jest.fn() }))

const id = process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER

afterEach(() => {
  jest.mocked(sendGAEvent).mockClear()
  if (id === undefined) delete process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER
  else process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER = id
})

it("sends the event without empty values, cut to Google's limit", () => {
  process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER = "G-TEST"
  trackEvent("click", { title: "x".repeat(120), company: undefined })

  expect(sendGAEvent).toHaveBeenCalledWith("event", "click", {
    title: "x".repeat(100),
  })
})

it("does nothing where Google Analytics isn't set up", () => {
  delete process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER
  trackEvent("click", {})
  expect(sendGAEvent).not.toHaveBeenCalled()
})
