import { fireEvent, render, screen, within } from "@testing-library/react"
import { mockMatchMedia } from "../../test-utils/browserMocks"

const fetch = jest.fn()
jest.mock("../../src/utils/Sanity", () => ({ SanityClient: () => ({ fetch }) }))
jest.mock("../../src/data/siteSettings", () => ({
  getFooterContent: async () => ({ signOff: "Built for", years: 3 }),
}))

import ProjectsPage, { metadata } from "../../app/projects/page"

const projects = ["Alpha", "Beta", "Gamma"].map(name => ({
  _id: name.toLowerCase(),
  name,
  summary: `About ${name}`,
  github_url: `https://github.com/vickywane/${name.toLowerCase()}`,
}))

const renderPage = async (data: unknown = projects) => {
  fetch.mockResolvedValue(data)
  render(await ProjectsPage())
}

const tab = (name: string) => screen.getByRole("tab", { name })
const row = (name: string) =>
  within(screen.getByRole("main")).getByRole("button", { name })
const mouseMove = (movementX: number) =>
  Object.assign(new MouseEvent("mousemove", { bubbles: true }), {
    movementX,
    movementY: 0,
  })
/** The projects whose desktop preview isn't hidden. */
const shown = () =>
  screen
    .getAllByRole("tabpanel")
    .filter(panel => !panel.classList.contains("invisible"))
    .map(panel => within(panel).getByRole("heading").textContent)

beforeEach(() => {
  mockMatchMedia([])
  fetch.mockReset()
})

describe("Projects page", () => {
  it("lists the published projects under a page heading", async () => {
    await renderPage()

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "I build with code, wires, pixels and sound",
    )
    expect(screen.getAllByRole("tab").map(tab => tab.textContent)).toEqual([
      "Alpha",
      "Beta",
      "Gamma",
    ])
    expect(fetch.mock.calls[0][2]).toEqual({ perspective: "published" })
  })

  it.each([[null], [[]]])("renders with no projects (%p)", async data => {
    await renderPage(data)

    expect(screen.queryAllByRole("tab")).toHaveLength(0)
    expect(screen.getByRole("main")).toBeInTheDocument()
  })

  it("passes the Sanity footer copy to the footer", async () => {
    await renderPage([])

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Built for 3 years",
    )
  })

  it("has a title", () => {
    expect(metadata.title).toBe("Victory Nwani | Projects")
  })
})

describe("Desktop preview", () => {
  it("starts on the first project and follows the mouse", async () => {
    await renderPage()
    expect(shown()).toEqual(["Alpha"])

    fireEvent(tab("Beta"), mouseMove(1))
    expect(shown()).toEqual(["Beta"])

    // The mouse can now go to the links in the preview.
    fireEvent.mouseLeave(screen.getByRole("tablist"))
    expect(shown()).toEqual(["Beta"])
  })

  it("goes back to the clicked project after pointing at others", async () => {
    await renderPage()

    fireEvent.click(tab("Beta"))
    fireEvent(tab("Gamma"), mouseMove(1))
    expect(shown()).toEqual(["Gamma"])

    fireEvent.mouseLeave(screen.getByRole("tablist"))
    expect(shown()).toEqual(["Beta"])
  })

  it("ignores a page that scrolls under a still mouse", async () => {
    await renderPage()

    fireEvent(tab("Beta"), mouseMove(0))
    expect(shown()).toEqual(["Alpha"])
  })

  it("moves with the arrow keys and has one tab stop", async () => {
    await renderPage()

    tab("Alpha").focus()
    fireEvent.keyDown(tab("Alpha"), { key: "ArrowDown" })
    expect(tab("Beta")).toHaveFocus()
    expect(shown()).toEqual(["Beta"])
    expect(tab("Beta")).toHaveAttribute("tabindex", "0")
    expect(tab("Alpha")).toHaveAttribute("tabindex", "-1")

    fireEvent.keyDown(tab("Beta"), { key: "End" })
    expect(shown()).toEqual(["Gamma"])
    fireEvent.keyDown(tab("Gamma"), { key: "ArrowDown" })
    expect(shown()).toEqual(["Alpha"])
  })
})

describe("Mobile list", () => {
  it("keeps one project open at a time", async () => {
    await renderPage()
    expect(row("Alpha")).toHaveAttribute("aria-expanded", "true")

    fireEvent.click(row("Beta"))
    expect(row("Alpha")).toHaveAttribute("aria-expanded", "false")
    expect(row("Beta")).toHaveAttribute("aria-expanded", "true")

    fireEvent.click(row("Beta"))
    expect(row("Beta")).toHaveAttribute("aria-expanded", "false")
  })
})
