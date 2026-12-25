import {
  createEvent,
  fireEvent,
  render,
  screen,
  within,
} from "@testing-library/react"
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
/** Moves the mouse over a project, or scrolls it under a still mouse. */
const point = (name: string, movementY = 1) => {
  const event = createEvent.mouseMove(tab(name))
  // jsdom doesn't have these.
  Object.assign(event, { movementX: 0, movementY })
  fireEvent(tab(name), event)
}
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
  it("starts on the first project and keeps the last one pointed at", async () => {
    await renderPage()
    expect(shown()).toEqual(["Alpha"])
    expect(tab("Alpha")).toHaveAttribute("aria-selected", "true")

    point("Beta")
    fireEvent.mouseLeave(screen.getByRole("tablist"))
    expect(shown()).toEqual(["Beta"])
    expect(tab("Beta")).toHaveAttribute("aria-selected", "true")
    expect(tab("Alpha")).toHaveAttribute("aria-selected", "false")
  })

  it("doesn't change when the page scrolls under a still mouse", async () => {
    await renderPage()

    point("Beta", 0)
    expect(shown()).toEqual(["Alpha"])
  })

  it("links the repository name to GitHub in a new tab", async () => {
    await renderPage()

    const link = within(
      screen.getByRole("tabpanel", { name: "Alpha" }),
    ).getByRole("link", { name: "vickywane/alpha" })
    expect(link).toHaveAttribute("href", "https://github.com/vickywane/alpha")
    expect(link).toHaveAttribute("target", "_blank")
  })

  it("has no buttons for the live site, demo or write-up", async () => {
    await renderPage([
      {
        ...projects[0],
        url: "https://example.com",
        demo_url: "https://res.cloudinary.com/demo.mp4",
        write_up: { slug: { current: "alpha" } },
        cover: { public_id: "demo", resource_type: "video" },
      },
    ])

    const main = within(screen.getByRole("main"))
    // The mobile row, the preview's title and its repository.
    expect(
      main.getAllByRole("link").map(link => link.getAttribute("href")),
    ).toEqual([
      "/projects/alpha",
      "/projects/alpha",
      "https://github.com/vickywane/alpha",
    ])
    expect(main.queryAllByRole("button")).toHaveLength(0)
  })

  it("links the list and the preview to the project's page", async () => {
    await renderPage()

    expect(tab("Alpha")).toHaveAttribute("href", "/projects/alpha")
    expect(tab("Beta")).toHaveAttribute("href", "/projects/beta")
    expect(
      within(screen.getByRole("tabpanel", { name: "Alpha" })).getByRole(
        "link",
        { name: "Alpha" },
      ),
    ).toHaveAttribute("href", "/projects/alpha")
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
  it("links every project to its page", async () => {
    await renderPage()

    const titles = screen
      .getAllByRole("listitem")
      .flatMap(item => within(item).queryAllByRole("heading", { level: 3 }))
    expect(
      titles.map(title =>
        within(title).getByRole("link").getAttribute("href"),
      ),
    ).toEqual(["/projects/alpha", "/projects/beta", "/projects/gamma"])
  })

  it("describes every project", async () => {
    await renderPage([
      {
        ...projects[0],
        project_type: "Software",
        publish_date: "2025-09-12T13:43:00.000Z",
        repo_stars: 1,
        project_tools: ["React", "Vite"],
      },
      projects[1],
    ])

    const [alpha, beta] = screen
      .getAllByRole("listitem")
      .filter(item => within(item).queryByRole("heading", { level: 3 }))
    expect(alpha).toHaveTextContent(
      "AlphaSoftware · 20251 starAbout AlphaReactVite",
    )
    expect(beta).toHaveTextContent("BetaAbout Beta")
  })
})
