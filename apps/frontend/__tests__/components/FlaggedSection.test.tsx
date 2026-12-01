import { render, screen } from "@testing-library/react"
import { useFeatureFlagEnabled } from "posthog-js/react"
import FlaggedSection, { HOME_SECTION_FLAGS } from "@/components/FlaggedSection"

jest.mock("posthog-js/react", () => ({
  useFeatureFlagEnabled: jest.fn(),
}))

// The one-argument overload: `undefined` until flags have loaded.
const mockFlag = useFeatureFlagEnabled as unknown as jest.Mock<
  boolean | undefined,
  [string]
>

const renderSection = () =>
  render(
    <FlaggedSection flag={HOME_SECTION_FLAGS.writing}>
      <section>Writing section</section>
    </FlaggedSection>
  )

afterEach(() => {
  jest.restoreAllMocks()
  mockFlag.mockReset()
})

describe("FlaggedSection", () => {
  describe("in production", () => {
    beforeEach(() => {
      jest.replaceProperty(process, "env", {
        ...process.env,
        NODE_ENV: "production",
      })
    })

    it("shows the section when its flag is on", () => {
      mockFlag.mockReturnValue(true)
      renderSection()

      expect(screen.getByText("Writing section")).toBeInTheDocument()
      expect(mockFlag).toHaveBeenCalledWith("home-writing")
    })

    it("hides the section when its flag is off", () => {
      mockFlag.mockReturnValue(false)
      renderSection()

      expect(screen.queryByText("Writing section")).toBeNull()
    })

    it("hides the section while flags are loading or the flag doesn't exist", () => {
      mockFlag.mockReturnValue(undefined)
      renderSection()

      expect(screen.queryByText("Writing section")).toBeNull()
    })
  })

  it("always shows the section outside production", () => {
    mockFlag.mockReturnValue(false)
    renderSection()

    expect(screen.getByText("Writing section")).toBeInTheDocument()
  })

  it("has one flag per home section", () => {
    expect(HOME_SECTION_FLAGS).toEqual({
      experience: "home-experience",
      projects: "home-engineering-projects",
      writing: "home-writing",
      talks: "home-talks",
    })
  })
})
