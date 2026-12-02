import { render, screen } from "@testing-library/react"
import { mockMatchMedia } from "../../test-utils/browserMocks"

const fetch = jest.fn()
jest.mock("../../src/utils/Sanity", () => ({ SanityClient: () => ({ fetch }) }))
jest.mock("../../src/data/siteSettings", () => ({
  getFooterContent: async () => ({ signOff: "Built for", years: 3 }),
}))
jest.mock("../../src/components/projects/Project", () => ({
  __esModule: true,
  default: ({ name }: { name: string }) => <article>{name}</article>,
}))

import ProjectsPage, { metadata } from "../../app/projects/page"

beforeEach(() => {
  mockMatchMedia([])
  fetch.mockReset()
})

describe("Projects page", () => {
  it("lists the projects from Sanity under a page heading", async () => {
    fetch.mockResolvedValue({
      projects: [{ name: "Alpha" }, { name: "Beta" }],
    })

    render(await ProjectsPage())

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      /indie hacker/i
    )
    expect(screen.getByText("Alpha")).toBeInTheDocument()
    expect(screen.getByText("Beta")).toBeInTheDocument()
  })

  it("renders with no projects instead of crashing", async () => {
    fetch.mockResolvedValue(null)

    render(await ProjectsPage())

    expect(screen.queryAllByRole("article")).toHaveLength(0)
    expect(screen.getByRole("main")).toBeInTheDocument()
  })

  it("passes the Sanity footer copy to the footer", async () => {
    fetch.mockResolvedValue({ projects: [] })

    render(await ProjectsPage())

    expect(screen.getByRole("contentinfo")).toHaveTextContent("Built for 3 years")
  })

  it("has a title", () => {
    expect(metadata.title).toBe("Victory Nwani | Projects")
  })
})
