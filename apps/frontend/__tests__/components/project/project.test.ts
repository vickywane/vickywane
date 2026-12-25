import {
  getHeadingIds,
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

describe("toProjectPage", () => {
  it("shows a project that only has a name", () => {
    expect(project()).toMatchObject({
      title: "Relay",
      tools: [],
      slides: [],
      overview: { facts: [], links: [], updated: undefined },
      body: undefined,
    })
  })

  it("leaves out a write-up of empty blocks", () => {
    expect(project({ body: [block(""), block("  ")] }).body).toBeUndefined()
  })

  describe("overview", () => {
    const links = (fields: Record<string, unknown>) =>
      project(fields).overview.links

    it("doesn't call a repository the live site", () => {
      const github = { label: "GitHub", href: "https://github.com/a/b" }
      expect(links({ url: "https://github.com/a/b" })).toEqual([github])
      expect(links({ github_url: "github.com/a/b" })).toEqual([github])
      expect(links({ url: "javascript:alert(1)" })).toEqual([])
    })

    it("names links by their address, and npm", () => {
      expect(
        links({
          url: "https://www.relay.app/",
          package_url: "https://www.npmjs.com/package/relay",
        }),
      ).toEqual([
        { label: "relay.app", href: "https://www.relay.app/" },
        { label: "npm", href: "https://www.npmjs.com/package/relay" },
      ])
    })

    it("leaves out empty facts", () => {
      const { overview } = project({
        role: " Design ",
        platforms: " ",
        status: "Completed",
        _updatedAt: "2026-09-18T10:00:00Z",
      })
      expect(overview.facts).toEqual([
        { label: "Role", value: "Design" },
        { label: "Status", value: "Completed" },
      ])
      expect(overview.updated).toBe("18 Sep 2026")
    })
  })

  describe("slides", () => {
    const kinds = (fields: Record<string, unknown>) =>
      project(fields).slides.map(slide =>
        slide.kind === "video" ? slide.src : slide.image.publicId,
      )
    const screenshots = [{ image: asset("one") }, {}, { image: asset("two") }]

    it("are the video, then the screenshots", () => {
      const demo_url = "https://youtu.be/x"
      expect(kinds({ demo_url, screenshots, cover: asset("cover") })).toEqual([
        demo_url,
        "one",
        "two",
      ])
    })

    it("fall back to the cover, a picture or a video", () => {
      expect(kinds({ cover: asset("cover") })).toEqual(["cover"])
      expect(kinds({ cover: asset("clip", "video") })).toEqual([
        "https://res.cloudinary.com/x/clip",
      ])
    })
  })

  it("shows the description when there is no write-up", () => {
    const description = [block("First."), block("Second.")]
    const body = [block("Hello")]
    expect(project({ description }).body).toEqual(description)
    expect(project({ description, body }).body).toEqual(body)
  })
})

describe("getHeadingIds", () => {
  const getIds = (...texts: string[]) => [
    ...getHeadingIds(
      texts.map((text, i) => block(text, "h2", String(i))) as never,
    ).values(),
  ]

  it("makes ids that are unique", () => {
    expect(getIds("What’s next", "Setup", "Setup", "!?")).toEqual([
      "whats-next",
      "setup",
      "setup-2",
      "section",
    ])
  })

  it("keeps letters of other languages", () => {
    expect(getIds("Où ça")).toEqual(["où-ça"])
  })

  it("only gives them to headings", () => {
    const body = [block("A", "h2"), block("B", "h3"), block("C")]
    expect([...getHeadingIds(body as never).keys()]).toEqual(["A", "B"])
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
