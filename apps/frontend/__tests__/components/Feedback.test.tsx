import { act, fireEvent, render, screen } from "@testing-library/react"
import Footer from "@/components/Footer"
import "../../test-utils/browserMocks"

const request = jest.fn()
beforeEach(() => {
  request.mockReset().mockResolvedValue({ ok: true })
  global.fetch = request
})

const open = () => {
  render(<Footer />)
  fireEvent.click(screen.getByRole("button", { name: "Share feedback" }))
}
const field = () => screen.getByRole("textbox", { name: "Thoughts" })
const type = (value: string) =>
  fireEvent.change(field(), { target: { value } })
const submit = () =>
  act(async () => {
    fireEvent.click(screen.getByRole("button", { name: "Submit feedback" }))
  })

describe("Share feedback", () => {
  it("opens the form from the footer", () => {
    render(<Footer />)
    expect(screen.queryByRole("dialog")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Share feedback" }))
    expect(screen.getByRole("dialog", { name: "Feedback" })).toBeVisible()
    expect(screen.getAllByRole("radio")).toHaveLength(5)
  })

  it("sends the message, the reaction and the page, then says thank you", async () => {
    open()
    type("Nice site")
    fireEvent.click(screen.getByRole("radio", { name: "Love it" }))
    await submit()

    expect(request).toHaveBeenCalledTimes(1)
    const [url, { body }] = request.mock.calls[0]
    expect(url).toBe("/api/feedback")
    expect(JSON.parse(body)).toEqual({
      message: "Nice site",
      reaction: "love_it",
      page: "/",
    })
    expect(screen.getByRole("dialog", { name: "Feedback sent" })).toBeVisible()
    expect(screen.getByRole("heading", { name: "Feedback sent" })).toHaveFocus()
    expect(screen.queryByRole("textbox")).toBeNull()
  })

  it("starts with an empty form after feedback was sent", async () => {
    open()
    type("Nice site")
    await submit()
    fireEvent.click(screen.getByRole("button", { name: "Close" }))
    expect(screen.queryByRole("dialog")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Share feedback" }))
    expect(field()).toHaveValue("")
  })

  it("asks for a message or a reaction", async () => {
    open()
    type("   ")
    await submit()

    expect(request).not.toHaveBeenCalled()
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Write your thoughts or pick an impression first.",
    )
  })

  it.each([
    ["the server refuses it", () => Promise.resolve({ ok: false })],
    ["the network fails", () => Promise.reject(new Error("offline"))],
  ])("keeps the message when %s", async (_name, answer) => {
    request.mockImplementation(answer)
    open()
    type("Nice site")
    await submit()

    expect(screen.getByRole("alert")).toHaveTextContent("wasn't sent")
    expect(field()).toHaveValue("Nice site")
  })

  it("sends once while a request is under way", async () => {
    request.mockReturnValue(new Promise(() => {}))
    open()
    type("Nice site")
    await submit()
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Sending…" }))
    })

    expect(request).toHaveBeenCalledTimes(1)
  })

  it("closes on the scrim, but not on a press that began in the form", () => {
    open()
    type("Draft")
    const dialog = screen.getByRole("dialog")

    fireEvent.pointerDown(field())
    fireEvent.click(dialog)
    expect(dialog).toBeVisible()

    fireEvent.pointerDown(dialog)
    fireEvent.click(dialog)
    expect(screen.queryByRole("dialog")).toBeNull()

    fireEvent.click(screen.getByRole("button", { name: "Share feedback" }))
    expect(field()).toHaveValue("Draft")
  })
})
