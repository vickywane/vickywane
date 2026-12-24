import React from "react"
import { act, fireEvent, render, screen, within } from "@testing-library/react"
import BlogIndex from "@/components/blog"
import { getBlogIndex } from "@/components/blog/articles"
import { trackEvent } from "@/utils/analytics"
import { blogCategories } from "../../../test-utils/blogFixtures"
import { triggerIntersection } from "../../../test-utils/browserMocks"

jest.mock("../../../src/utils/analytics", () => ({ trackEvent: jest.fn() }))

beforeEach(() => {
  jest.mocked(trackEvent).mockClear()
  window.history.replaceState(null, "", "/blog")
})

const setup = () => {
  render(
    <BlogIndex
      {...getBlogIndex(blogCategories)}
      companyLinks={{ okta: "https://developer.okta.com/me" }}
    />,
  )
  const sidebar = within(
    screen.getByLabelText("Filter articles", { selector: "aside" }),
  )

  return { sidebar, field: screen.getByRole("combobox") }
}

const jumpTo = (year: string) =>
  fireEvent.click(
    within(screen.getByRole("navigation", { name: "Jump to year" })).getByRole(
      "button",
      { name: year },
    ),
  )
const heading = (year: string) =>
  within(screen.getByRole("heading", { name: year })).getByRole("button")

/** The articles in the years that are open. A closed list stays in the page. */
const rows = () =>
  screen
    .getAllByRole("heading", { level: 4 })
    .filter(row => !row.closest("[inert]"))
    .map(row => row.textContent)
const type = (field: HTMLElement, value: string) =>
  fireEvent.change(field, { target: { value } })

describe("BlogIndex list", () => {
  it("adds a year each time the end of the list comes near", () => {
    setup()
    expect(rows()).toHaveLength(3)

    act(() => triggerIntersection(screen.getByTestId("list-end"), true))
    expect(rows()).toHaveLength(4)
    act(() => triggerIntersection(screen.getByTestId("list-end"), true))
    expect(rows()).toHaveLength(5)
    expect(screen.queryByTestId("list-end")).not.toBeInTheDocument()
  })

  it("shows every year when an older one is picked", () => {
    setup()
    jumpTo("2021")
    expect(rows()).toHaveLength(5)
    expect(heading("2021")).toHaveFocus()
    expect(window.location.search).toBe("?year=2021")
  })

  it("puts the company first in the tags of an article published elsewhere", () => {
    setup()
    const tags = (title: string) =>
      within(
        screen
          .getByRole("heading", { level: 4, name: title })
          .closest("li") as HTMLElement,
      )
        .queryAllByRole("listitem")
        .map(tag => tag.textContent)

    expect(tags("Deploying to EKS with AWS")[0]).toBe("Okta")
    expect(tags("Climbing Box Hill")).toEqual([])
  })

  it("closes and opens a year from its heading", () => {
    setup()
    fireEvent.click(heading("2024"))
    expect(rows()).toHaveLength(2)
    expect(heading("2024")).toHaveAttribute("aria-expanded", "false")

    fireEvent.click(heading("2024"))
    expect(rows()).toHaveLength(3)
  })

  it("opens a closed year when it is picked or the results change", () => {
    const { sidebar } = setup()
    fireEvent.click(heading("2024"))
    jumpTo("2024")
    expect(rows()).toHaveLength(3)

    fireEvent.click(heading("2024"))
    fireEvent.click(sidebar.getByRole("button", { name: /^Travel/ }))
    expect(rows()).toEqual(["Climbing Box Hill"])
  })

  it("filters by category and publisher, and resets", () => {
    const { sidebar } = setup()
    fireEvent.click(sidebar.getByRole("button", { name: /^Frontend/ }))
    expect(rows()).toEqual([
      "Deploying to EKS with AWS",
      "React Hooks",
      "An Old Article",
    ])

    fireEvent.click(sidebar.getByRole("button", { name: /^Adam/ }))
    expect(screen.getByText("No articles found.")).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Show all articles" }))
    expect(rows()).toHaveLength(3)
  })
})

describe("company strip", () => {
  it("links a company once, in a new tab, and leaves the rest as text", () => {
    setup()
    const strip = within(
      screen.getByText("Written for:").parentElement as HTMLElement,
    )

    // The second copy that closes the loop is hidden from screen readers.
    const link = strip.getByRole("link")
    expect(link).toHaveAccessibleName("Okta")
    expect(link).toHaveAttribute("href", "https://developer.okta.com/me")
    expect(link).toHaveAttribute("target", "_blank")
    expect(strip.getAllByText("Snyk")[0].closest("a")).toBeNull()
  })
})

describe("sidebar", () => {
  const pressed = (sidebar: ReturnType<typeof setup>["sidebar"]) =>
    sidebar
      .getAllByRole("button", { pressed: true })
      .map(button => button.textContent)

  it("takes several categories and turns each one off again", () => {
    const { sidebar } = setup()
    expect(pressed(sidebar)).toEqual(["All articles5"])

    fireEvent.click(sidebar.getByRole("button", { name: /^Cloud Eng/ }))
    fireEvent.click(sidebar.getByRole("button", { name: /^Travel/ }))
    expect(pressed(sidebar)).toEqual(["Cloud Engineering2", "Travel Journals1"])
    expect(rows()).toHaveLength(3)
    expect(window.location.search).toBe("?category=cloud&category=travel")

    fireEvent.click(sidebar.getByRole("button", { name: /^Cloud Eng/ }))
    expect(rows()).toEqual(["Climbing Box Hill"])
    fireEvent.click(sidebar.getByRole("button", { name: /^Travel/ }))
    expect(pressed(sidebar)).toEqual(["All articles5"])
  })

  it("marks companies and topics the same way, instead of All articles", () => {
    const { sidebar } = setup()
    fireEvent.click(sidebar.getByRole("button", { name: /^Okta/ }))
    fireEvent.click(sidebar.getByRole("button", { name: /^AWS/ }))
    expect(pressed(sidebar)).toEqual(["Okta1", "AWS2"])
  })
})

describe("desktop search", () => {
  it("moves through the results with the arrow keys and opens one with Enter", () => {
    const { field } = setup()
    fireEvent.focus(field)
    type(field, "in")
    const options = screen.getAllByRole("option")
    expect(options[0]).toHaveAttribute("aria-selected", "true")

    const opened = jest.fn((event: Event) => event.preventDefault())
    options[1].addEventListener("click", opened)
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(field).toHaveAttribute("aria-activedescendant", options[1].id)
    fireEvent.keyDown(field, { key: "Enter" })
    expect(opened).toHaveBeenCalledTimes(1)
  })

  it("shows the same row as the list, with the full date", () => {
    const { field } = setup()
    type(field, "eks")
    const [option] = screen.getAllByRole("option")
    const row = screen
      .getByRole("heading", { level: 4, name: "Deploying to EKS with AWS" })
      .closest("li") as HTMLElement
    const tags = (item: HTMLElement) =>
      within(item)
        .getAllByRole("listitem")
        .map(tag => tag.textContent)

    expect(option).toHaveClass(row.className)
    expect(tags(option)).toEqual(tags(row))
    expect(within(option).getByText(/^\w{3} \d+, \d{4}$/)).toBeInTheDocument()
    expect(option.querySelector("mark")).toBeNull()
  })

  it("dims the page while the search is in use", () => {
    const { field } = setup()
    const overlay = screen.getByTestId("search-overlay")
    expect(overlay).toHaveClass("opacity-0", "pointer-events-none")

    act(() => field.focus())
    expect(overlay).not.toHaveClass("opacity-0")
    type(field, "aws")
    expect(overlay).not.toHaveClass("opacity-0")

    // The first Escape clears the text, the second leaves the search.
    fireEvent.keyDown(field, { key: "Escape" })
    expect(overlay).not.toHaveClass("opacity-0")
    fireEvent.keyDown(field, { key: "Escape" })
    expect(field).not.toHaveFocus()
    expect(overlay).toHaveClass("opacity-0", "pointer-events-none")
  })

  it("wraps from the first result to the last", () => {
    const { field } = setup()
    type(field, "in")
    fireEvent.keyDown(field, { key: "ArrowUp" })
    const options = screen.getAllByRole("option")
    expect(options[options.length - 1]).toHaveAttribute("aria-selected", "true")
  })

  it("opens the results from the second letter", () => {
    const { field } = setup()
    type(field, "a")
    expect(field).toHaveAttribute("aria-expanded", "false")
    expect(screen.queryAllByRole("option")).toHaveLength(0)
    type(field, "aw")
    expect(field).toHaveAttribute("aria-expanded", "true")
  })

  it("clears with Escape", () => {
    const { field } = setup()
    type(field, "aws")
    fireEvent.keyDown(field, { key: "Escape" })
    expect(field).toHaveValue("")
    expect(field).toHaveAttribute("aria-expanded", "false")
  })

  it("says when nothing matches, special characters included", () => {
    const { field } = setup()
    type(field, "zzz([")
    expect(screen.getByRole("status")).toBeInTheDocument()
    expect(screen.queryAllByRole("option")).toHaveLength(0)
  })
})

describe("mobile", () => {
  const openSearch = () => {
    setup()
    const field = screen.getByRole("textbox", { name: "Search articles" })
    act(() => field.focus())
    return field
  }
  const cancel = () => screen.queryByRole("button", { name: "Cancel search" })
  const hero = () =>
    screen.getByRole("article").closest("div[class*='max-w']") as HTMLElement

  it("filters the list while typing, from the second letter", () => {
    const field = openSearch()
    type(field, "a ")
    expect(screen.getByRole("heading", { name: "All articles" })).toBeVisible()

    type(field, "aw")
    expect(screen.getByRole("heading", { name: "“aw”" })).toBeVisible()
    expect(rows()).toHaveLength(2)
  })

  it("hides the featured article until the search is cancelled", () => {
    const field = openSearch()
    expect(hero()).toHaveClass("hidden", "lg:flex")
    type(field, "aws")
    act(() => field.blur())
    expect(hero()).toHaveClass("hidden", "lg:flex")

    fireEvent.click(cancel()!)
    expect(hero()).not.toHaveClass("hidden")
    expect(cancel()).toBeNull()
    expect(field).toHaveValue("")
    expect(screen.getByRole("heading", { name: "All articles" })).toBeVisible()
    expect(window.location.search).toBe("")
  })

  it("saves and counts a search when the typing is done", () => {
    const field = openSearch()
    type(field, "aw")
    type(field, "aws")
    expect(window.location.search).toBe("")
    expect(trackEvent).not.toHaveBeenCalled()

    fireEvent.submit(field)
    expect(field).not.toHaveFocus()
    expect(window.location.search).toBe("?q=aws")
    act(() => field.focus())
    act(() => field.blur())
    expect(trackEvent).toHaveBeenCalledTimes(1)
    expect(trackEvent).toHaveBeenCalledWith("blog_filter", {
      filter_type: "search",
      filter_value: "aws",
      filter_action: "add",
    })
  })

  it("says when nothing matches", () => {
    type(openSearch(), "zzz")
    expect(screen.getByRole("status")).toHaveTextContent("No articles found.")
  })

  it("counts the results in the filter sheet as they change", () => {
    setup()
    fireEvent.click(screen.getByRole("button", { name: /^Filter$/ }))
    const dialog = within(screen.getByRole("dialog"))
    fireEvent.click(dialog.getByRole("button", { name: /^AWS/ }))
    fireEvent.click(dialog.getByRole("button", { name: "Show 2 articles" }))

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(rows()).toHaveLength(2)
  })
})

describe("address", () => {
  it("opens a shared link with its filters", () => {
    window.history.replaceState(null, "", "/blog?category=frontend&topic=aws")
    const { sidebar } = setup()

    expect(rows()).toEqual(["Deploying to EKS with AWS"])
    expect(sidebar.getByRole("button", { name: /^AWS/ })).toHaveAttribute(
      "aria-pressed",
      "true",
    )
  })

  it("opens a shared search with the text in the field", () => {
    window.history.replaceState(null, "", "/blog?q=aws")
    expect(setup().field).toHaveValue("aws")
    expect(rows()).toHaveLength(2)
  })

  it("follows the filters, and forgets them with the search", () => {
    const { sidebar } = setup()
    fireEvent.click(sidebar.getByRole("button", { name: /^AWS/ }))
    fireEvent.click(sidebar.getByRole("button", { name: /^Okta/ }))
    expect(window.location.search).toBe("?company=okta&topic=aws")

    fireEvent.click(sidebar.getByRole("button", { name: /^All articles/ }))
    expect(window.location.search).toBe("")
  })
})

describe("analytics", () => {
  it("counts each filter click once", () => {
    const { sidebar } = setup()
    const aws = sidebar.getByRole("button", { name: /^AWS/ })
    fireEvent.click(aws)
    fireEvent.click(aws)
    fireEvent.click(sidebar.getByRole("button", { name: /^Frontend/ }))
    jumpTo("2021")

    const click = (type: string, value: string, action = "add") => [
      "blog_filter",
      { filter_type: type, filter_value: value, filter_action: action },
    ]
    expect(jest.mocked(trackEvent).mock.calls).toEqual([
      click("topic", "aws"),
      click("topic", "aws", "remove"),
      click("category", "frontend"),
      click("year", "2021"),
    ])
  })

  it("doesn't count the filters of a link that is opened", () => {
    window.history.replaceState(null, "", "/blog?topic=aws")
    setup()
    expect(trackEvent).not.toHaveBeenCalled()
  })

  it("counts article clicks, also with the middle button", () => {
    setup()
    const [featured, row] = screen.getAllByRole("link", {
      name: "Deploying to EKS with AWS",
    })
    fireEvent.click(featured)
    fireEvent(row, new MouseEvent("auxclick", { bubbles: true, button: 1 }))
    fireEvent(row, new MouseEvent("auxclick", { bubbles: true, button: 2 }))

    const event = (source: string) => [
      "blog_article_click",
      {
        article_title: "Deploying to EKS with AWS",
        article_url: "https://developer.okta.com/blog/eks",
        article_company: "okta",
        click_source: source,
      },
    ]
    expect(jest.mocked(trackEvent).mock.calls).toEqual([
      event("featured"),
      event("list"),
    ])
  })
})
