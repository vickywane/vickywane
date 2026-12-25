import { getVideoPreview } from "../../src/data/videoPreview"

const fetchMock = jest.fn()
const original = global.fetch

beforeEach(() => {
  fetchMock.mockReset()
  global.fetch = fetchMock
})
afterAll(() => {
  global.fetch = original
})

describe("getVideoPreview", () => {
  it.each([
    "https://youtu.be/8tkbAD1wLN8",
    "https://www.youtube.com/watch?t=1&v=8tkbAD1wLN8",
    "https://www.youtube.com/embed/8tkbAD1wLN8?rel=0",
  ])("finds YouTube's large picture for %s", async url => {
    fetchMock.mockResolvedValue({ ok: true })
    expect(await getVideoPreview(url)).toBe(
      "https://i.ytimg.com/vi/8tkbAD1wLN8/maxresdefault.jpg",
    )
  })

  it("uses the smaller YouTube picture when there is no large one", async () => {
    fetchMock.mockResolvedValue({ ok: false })
    expect(await getVideoPreview("https://youtu.be/8tkbAD1wLN8")).toBe(
      "https://i.ytimg.com/vi/8tkbAD1wLN8/hqdefault.jpg",
    )
  })

  it("uses the still version of Loom's picture", async () => {
    fetchMock.mockResolvedValue({
      ok: true,
      json: async () => ({ thumbnail_url: "https://cdn.loom.com/a-b.gif" }),
    })
    expect(await getVideoPreview("https://www.loom.com/share/abc123")).toBe(
      "https://cdn.loom.com/a-b.jpg",
    )
  })

  it("goes without when the site can't be reached", async () => {
    fetchMock.mockRejectedValue(new Error("offline"))
    expect(await getVideoPreview("https://youtu.be/8tkbAD1wLN8")).toBe(
      undefined,
    )
  })

  it("asks no one about other videos", async () => {
    expect(await getVideoPreview("https://x.test/demo.mp4")).toBe(undefined)
    expect(await getVideoPreview(undefined)).toBe(undefined)
    expect(fetchMock).not.toHaveBeenCalled()
  })
})
