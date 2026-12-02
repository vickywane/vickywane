import { fireEvent, render, screen } from "@testing-library/react"
import Footer from "@/components/Footer"
import { social_links } from "@/data/static"
import { mockMatchMedia } from "../../test-utils/browserMocks"

beforeEach(() => {
  mockMatchMedia([])
})

describe("Footer", () => {
  it("links the years in the tagline to the history page", () => {
    render(<Footer />)

    expect(screen.getByRole("link", { name: "6 years" })).toHaveAttribute(
      "href",
      "/history"
    )
  })

  it("groups the links under Pages and Socials", () => {
    render(<Footer />)

    expect(screen.getByRole("heading", { name: "Pages" })).toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "Socials" })).toBeInTheDocument()
    expect(screen.queryByRole("link", { name: "Get in touch" })).toBeNull()
  })

  it("opens the social links in a new tab", () => {
    render(<Footer />)

    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "target",
      "_blank"
    )
  })

  it("lists the site and external links", () => {
    render(<Footer />)

    expect(screen.getByRole("link", { name: "Writing" })).toHaveAttribute(
      "href",
      "/blog"
    )
    expect(screen.getByRole("link", { name: "Projects" })).toHaveAttribute(
      "href",
      "/#projects"
    )
    expect(screen.getByRole("link", { name: "GitHub" })).toHaveAttribute(
      "href",
      social_links.github
    )
    expect(screen.getByRole("link", { name: "LinkedIn" })).toHaveAttribute(
      "href",
      social_links.linkedin
    )
  })

  it("shows the current year", () => {
    render(<Footer />)

    expect(
      screen.getByText(`© ${new Date().getFullYear()}`)
    ).toBeInTheDocument()
  })

  it("scrolls the nearest scrolling ancestor back to the top", () => {
    const { container } = render(
      <div data-testid="scroller" style={{ overflowY: "auto" }}>
        <Footer />
      </div>
    )
    const scroller = container.firstElementChild as HTMLElement
    Object.defineProperty(scroller, "scrollHeight", { value: 2000 })
    Object.defineProperty(scroller, "clientHeight", { value: 800 })
    scroller.scrollTo = jest.fn()

    fireEvent.click(screen.getByRole("button", { name: /back to top/i }))

    expect(scroller.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    })
  })

  it("hides the decorative wordmark from assistive tech", () => {
    render(<Footer />)

    expect(screen.getByText("Victory Nwani")).toHaveAttribute(
      "aria-hidden",
      "true"
    )
  })
})
