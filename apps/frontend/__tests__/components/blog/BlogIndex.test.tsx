import React from "react"
import { fireEvent, render, screen, within } from "@testing-library/react"
import BlogIndex from "@/components/blog"
import { getBlogIndex } from "@/components/blog/articles"
import { blogCategories } from "../../../test-utils/blogFixtures"

const setup = () => {
  render(<BlogIndex {...getBlogIndex(blogCategories)} />)
  const sidebar = within(
    screen.getByLabelText("Filter articles", { selector: "aside" }),
  )

  return { sidebar, field: screen.getByRole("combobox") }
}

const rows = () =>
  screen.getAllByRole("heading", { level: 4 }).map(row => row.textContent)
const type = (field: HTMLElement, value: string) =>
  fireEvent.change(field, { target: { value } })

describe("BlogIndex list", () => {
  it("shows three years and opens the older ones on request", () => {
    setup()
    expect(rows()).toHaveLength(3)

    fireEvent.click(
      screen.getByRole("button", {
        name: "Show 2 older articles, 2021 to 2020",
      }),
    )
    expect(rows()).toHaveLength(5)
    expect(screen.getByRole("heading", { name: "2021" })).toHaveFocus()
  })

  it("filters by category and publisher, and resets", () => {
    const { sidebar } = setup()
    fireEvent.click(sidebar.getByRole("button", { name: /^Frontend/ }))
    expect(rows()).toEqual([
      "Deploying to EKS with AWS",
      "React Hooks",
      "An Old Article",
    ])

    fireEvent.click(sidebar.getByRole("checkbox", { name: /^Adam/ }))
    expect(screen.getByText("No articles match these filters.")).toBeVisible()

    fireEvent.click(screen.getByRole("button", { name: "Show all articles" }))
    expect(rows()).toHaveLength(3)
  })
})

describe("desktop search", () => {
  it("moves through the results with the arrow keys and opens one with Enter", () => {
    const { field } = setup()
    fireEvent.focus(field)
    type(field, "e")
    const options = screen.getAllByRole("option")
    expect(options[0]).toHaveAttribute("aria-selected", "true")

    const opened = jest.fn((event: Event) => event.preventDefault())
    options[1].addEventListener("click", opened)
    fireEvent.keyDown(field, { key: "ArrowDown" })
    expect(field).toHaveAttribute("aria-activedescendant", options[1].id)
    fireEvent.keyDown(field, { key: "Enter" })
    expect(opened).toHaveBeenCalledTimes(1)
  })

  it("wraps from the first result to the last", () => {
    const { field } = setup()
    type(field, "e")
    fireEvent.keyDown(field, { key: "ArrowUp" })
    const options = screen.getAllByRole("option")
    expect(options[options.length - 1]).toHaveAttribute("aria-selected", "true")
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
  const open = (name: RegExp) =>
    fireEvent.click(screen.getByRole("button", { name }))

  it("filters the list with every match from the search screen", () => {
    setup()
    open(/^Search 5 articles/)
    const dialog = within(screen.getByRole("dialog"))
    type(dialog.getByRole("textbox"), "aws")
    fireEvent.click(dialog.getByRole("button", { name: "See all 2 articles" }))

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(screen.getByRole("heading", { name: "“aws”" })).toBeVisible()
    expect(rows()).toHaveLength(2)
  })

  it("leaves the list alone when the search is cancelled", () => {
    setup()
    open(/^Search 5 articles/)
    const dialog = within(screen.getByRole("dialog"))
    type(dialog.getByRole("textbox"), "aws")
    fireEvent.click(dialog.getByRole("button", { name: "Cancel" }))

    expect(screen.getByRole("heading", { name: "All articles" })).toBeVisible()
    expect(screen.getByRole("combobox")).toHaveValue("")
  })

  it("counts the results in the filter sheet as they change", () => {
    setup()
    open(/^Filter$/)
    const dialog = within(screen.getByRole("dialog"))
    fireEvent.click(dialog.getByRole("checkbox", { name: /^AWS/ }))
    fireEvent.click(dialog.getByRole("button", { name: "Show 2 articles" }))

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument()
    expect(rows()).toHaveLength(2)
  })
})
