import { act, fireEvent, render, screen } from "@testing-library/react"
import { usePathname } from "next/navigation"
import HeroSectionNav from "@/components/heros/home/HeroSectionNav"
import { mockMatchMedia } from "../../test-utils/browserMocks"

jest.mock("next/navigation", () => ({ usePathname: jest.fn(() => "/") }))

/*
  About scrolls to the hero (#about) on Home; every other link opens its own
  page. jsdom has no layout, so each test places the hero by stubbing its
  bounding box.
*/

const SCROLL_MARGIN = 90 // matches scroll-mt-[90px] on the hero
const TOLERANCE = 48 // ABOUT_SCROLL_TOLERANCE in HeroSectionNav

let heroTop = 0

const addSection = (id: string) => {
  const section = document.createElement("section")
  section.id = id
  document.body.appendChild(section)
  return section
}

const setup = ({ initialTop = 145, withHero = true } = {}) => {
  const hero = withHero ? addSection("about") : null
  if (hero) {
    hero.style.scrollMarginTop = `${SCROLL_MARGIN}px`
    heroTop = initialTop
    hero.getBoundingClientRect = () => ({ top: heroTop }) as DOMRect
  }

  render(<HeroSectionNav />)
  act(() => {
    jest.runOnlyPendingTimers() // flush the requestAnimationFrame measure
  })

  return { hero }
}

/** Moves the hero and fires the scroll event the nav listens for. */
const scrollHeroTo = (top: number) => {
  heroTop = top
  act(() => {
    fireEvent.scroll(window)
    jest.runOnlyPendingTimers()
  })
}

const activeLink = () =>
  screen
    .queryAllByRole("link")
    .find(link => link.hasAttribute("aria-current"))?.textContent ?? null

beforeEach(() => {
  jest.useFakeTimers()
  mockMatchMedia([])
  jest.mocked(usePathname).mockReturnValue("/")
})

afterEach(() => {
  jest.useRealTimers()
  document.body.innerHTML = ""
})

describe("HeroSectionNav", () => {
  it("links About to the hero and the rest to their pages", () => {
    setup()

    expect(
      screen
        .getAllByRole("link")
        .map(link => [link.textContent, link.getAttribute("href")])
    ).toEqual([
      ["About", "/#about"],
      ["Projects", "/projects"],
      ["Writing", "/blog"],
    ])
  })

  // Home sections are behind PostHog flags; the list must not depend on them.
  it("shows every link even when no Home section is rendered", () => {
    setup({ withHero: false })

    expect(screen.getAllByRole("link")).toHaveLength(3)
  })

  it("leaves out sections without a page", () => {
    setup()

    expect(screen.queryByRole("link", { name: "Experience" })).toBeNull()
    expect(screen.queryByRole("link", { name: "Talks" })).toBeNull()
  })

  describe("About state", () => {
    it("is active when the page opens with the hero below the header", () => {
      setup({ initialTop: 145 })

      expect(activeLink()).toBe("About")
    })

    it("stays active within the tolerance of the scroll margin", () => {
      setup()
      scrollHeroTo(SCROLL_MARGIN - TOLERANCE)

      expect(activeLink()).toBe("About")
    })

    it("switches off as soon as the hero scrolls past the tolerance", () => {
      setup()
      scrollHeroTo(SCROLL_MARGIN - TOLERANCE - 1)

      expect(activeLink()).toBeNull()
    })

    it("is off when the page loads already scrolled past the hero", () => {
      setup({ initialTop: -600 })

      expect(activeLink()).toBeNull()
    })

    it("comes back when the user scrolls back to the top", () => {
      setup()
      scrollHeroTo(-400)
      scrollHeroTo(145)

      expect(activeLink()).toBe("About")
    })

    it("is off on pages without the hero", () => {
      jest.mocked(usePathname).mockReturnValue("/history")
      setup({ withHero: false })

      expect(activeLink()).toBeNull()
    })
  })

  describe("page state", () => {
    it("marks the link for the current page", () => {
      jest.mocked(usePathname).mockReturnValue("/projects")
      setup({ withHero: false })

      expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
        "aria-current",
        "page"
      )
    })

    it("keeps Writing marked on an article under /blog", () => {
      jest.mocked(usePathname).mockReturnValue("/blog/some-article")
      setup({ withHero: false })

      expect(activeLink()).toBe("Writing")
    })
  })

  describe("clicking About", () => {
    it("smooth-scrolls to the hero and updates the hash without a jump", () => {
      const { hero } = setup()
      const scrollIntoView = jest.spyOn(hero!, "scrollIntoView")
      const replaceState = jest.spyOn(window.history, "replaceState")

      const notPrevented = fireEvent.click(
        screen.getByRole("link", { name: "About" })
      )

      expect(notPrevented).toBe(false) // the browser's own jump is cancelled
      expect(scrollIntoView).toHaveBeenCalledWith({
        behavior: "smooth",
        block: "start",
      })
      expect(replaceState).toHaveBeenCalledWith(null, "", "#about")
    })

    it("jumps instantly for users who prefer reduced motion", () => {
      mockMatchMedia(["(prefers-reduced-motion: reduce)"])
      const { hero } = setup()
      const scrollIntoView = jest.spyOn(hero!, "scrollIntoView")

      fireEvent.click(screen.getByRole("link", { name: "About" }))

      expect(scrollIntoView).toHaveBeenCalledWith({
        behavior: "auto",
        block: "start",
      })
    })

    it("navigates to /#about from pages without the hero", () => {
      setup({ withHero: false })

      const notPrevented = fireEvent.click(
        screen.getByRole("link", { name: "About" })
      )

      expect(notPrevented).toBe(true)
    })
  })
})
