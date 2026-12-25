import {
  getHeadings,
  SanityProject,
  toProjectPage,
} from "../../../src/components/project/project"
import { cloudinaryUrl } from "../../../src/components/project/cloudinary"

const asset = (public_id: string, resource_type = "image") => ({
  _type: "cloudinary.asset",
  public_id,
  resource_type,
  secure_url: `https://res.cloudinary.com/x/${public_id}`,
})

const block = (text: string, style = "normal", _key = text) => ({
  _type: "block",
  _key,
  style,
  children: [{ _type: "span", _key: "s", text }],
})

const project = (fields: Record<string, unknown> = {}) =>
  toProjectPage({ _id: "id", name: "Relay", ...fields } as SanityProject)

const ids = (fields: Record<string, unknown>) =>
  project(fields).sections.map(({ id }) => id)

describe("toProjectPage", () => {
  it("shows a project that only has a name", () => {
    expect(project()).toMatchObject({
      title: "Relay",
      slides: [],
      sections: [],
      tools: [],
      writeUp: undefined,
    })
  })

  it("only lists the sections there is something for", () => {
    const github_url = "https://github.com/vickywane/relay"
    const body = [block("Hello")]
    expect(ids({ github_url })).toEqual(["repository"])
    expect(ids({ body })).toEqual(["write-up"])
    expect(ids({ body, github_url, cover: asset("a") })).toEqual([
      "demo",
      "write-up",
      "repository",
    ])
  })

  it("leaves out a write-up of empty blocks", () => {
    expect(project({ body: [block(""), block("  ")] }).writeUp).toBeUndefined()
  })

  it.each([
    ["2026-03-01", "1st Mar 2026"],
    ["2026-03-22", "22nd Mar 2026"],
    ["2026-03-13", "13th Mar 2026"],
    ["2026-09-03", "3rd Sep 2026"],
    ["not a date", undefined],
    [undefined, undefined],
  ])("formats %s as %s", (publish_date, date) => {
    expect(project({ publish_date }).date).toBe(date)
  })

  it("doesn't call a repository the live site", () => {
    expect(project({ url: "https://github.com/a/b" }).liveUrl).toBeUndefined()
    expect(project({ url: "relay.app" }).liveUrl).toBe("https://relay.app")
    expect(project({ url: "javascript:alert(1)" }).liveUrl).toBeUndefined()
  })

  it("lists each tool once", () => {
    expect(project({ project_tools: ["AWS", "AWS ", "", "Go"] }).tools).toEqual(
      ["AWS", "Go"],
    )
  })

  describe("intro", () => {
    const description = [block("First."), block("Second.")]

    it("is the whole description when there is no write-up", () => {
      expect(project({ description, summary: "Short." }).intro).toBe(description)
    })

    it("is the summary, or the first paragraph, with a write-up", () => {
      const body = [block("Hello")]
      expect(project({ description, body, summary: "Short." }).intro).toBe(
        "Short.",
      )
      expect(project({ description, body }).intro).toBe("First.")
    })
  })

  describe("slides", () => {
    const shot = (id?: string) => ({ image: id && asset(id), alt: "Alt" })

    it("starts with the video, then the screenshots", () => {
      const { slides, sections } = project({
        cover: asset("cover"),
        demo_url: "https://youtu.be/x",
        screenshots: [shot("one"), shot("two")],
      })
      expect(slides.map(({ kind }) => kind)).toEqual(["video", "image", "image"])
      expect(slides[0]).toMatchObject({
        src: "https://youtu.be/x",
        poster: { publicId: "cover" },
        caption: "Walkthrough of Relay",
      })
      expect(sections[0].label).toBe("Walkthrough")
    })

    it("plays a video cover", () => {
      expect(project({ cover: asset("clip.mp4", "video") }).slides).toEqual([
        expect.objectContaining({
          kind: "video",
          src: "https://res.cloudinary.com/x/clip.mp4",
        }),
      ])
    })

    it("falls back to an image cover, unless there are screenshots", () => {
      const cover = asset("cover")
      expect(project({ cover }).slides).toMatchObject([
        { image: { publicId: "cover" }, alt: "Relay cover" },
      ])
      expect(
        project({ cover, screenshots: [shot("one")] }).slides,
      ).toMatchObject([{ image: { publicId: "one" }, alt: "Alt" }])
    })

    it("skips a screenshot without a picture", () => {
      expect(project({ screenshots: [shot(), {}] }).slides).toEqual([])
    })
  })
})

describe("getHeadings", () => {
  const getIds = (...texts: string[]) =>
    getHeadings(
      texts.map((text, i) => block(text, "h2", String(i))) as never,
    ).map(({ id }) => id)

  it("makes ids that are unique and never one of the page's sections", () => {
    expect(getIds("What’s next", "Repository", "Setup", "Setup", "!?")).toEqual([
      "whats-next",
      "repository-2",
      "setup",
      "setup-2",
      "section",
    ])
  })

  it("keeps letters of other languages", () => {
    expect(getIds("Où ça")).toEqual(["où-ça"])
  })

  it("only lists h2 blocks with text", () => {
    const body = [block("A", "h2"), block("B", "h3"), block(" ", "h2")]
    expect(getHeadings(body as never).map(({ text }) => text)).toEqual(["A"])
  })
})

describe("cloudinaryUrl", () => {
  it("uses a video's first frame as a picture", () => {
    expect(cloudinaryUrl({ publicId: "clip", type: "video" }, 640)).toMatch(
      /\/video\/upload\/so_0,.*w_640.*\/clip\.jpg$/,
    )
    expect(cloudinaryUrl({ publicId: "pic", type: "image" }, 640)).toMatch(
      /\/image\/upload\/.*w_640.*\/pic$/,
    )
  })
})
