import { render, screen } from "@testing-library/react"
import HistoryPage, { metadata } from "../../app/history/page"
import { mockMatchMedia } from "../../test-utils/browserMocks"

beforeEach(() => {
  mockMatchMedia([])
})

describe("History page", () => {
  it("shows a loading skeleton while the page is unbuilt", () => {
    render(<HistoryPage />)

    expect(screen.getByRole("main")).toHaveAttribute("aria-busy", "true")
    expect(screen.getByText(/loading the site history/i)).toBeInTheDocument()
    expect(screen.getAllByTestId("history-skeleton-entry")).toHaveLength(4)
  })

  it("keeps the header and footer", () => {
    render(<HistoryPage />)

    expect(screen.getByRole("link", { name: "Get in touch" })).toBeInTheDocument()
    expect(screen.getByRole("contentinfo")).toBeInTheDocument()
  })

  it("stays out of search results until it has content", () => {
    expect(metadata.title).toBe("Victory Nwani | History")
    expect(metadata.robots).toEqual({ index: false, follow: true })
  })
})
