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
      githubUrl: undefined,
      body: undefined,
    })
  })

  it("leaves out a write-up of empty blocks", () => {
    expect(project({ body: [block(""), block("  ")] }).body).toBeUndefined()
  })

  it("doesn't call a repository the live site", () => {
    expect(project({ url: "https://github.com/a/b" }).liveUrl).toBeUndefined()
    expect(project({ url: "relay.app" }).liveUrl).toBe("https://relay.app")
    expect(project({ url: "javascript:alert(1)" }).liveUrl).toBeUndefined()
  })

  it("links the repository, from either field", () => {
    const github_url = "github.com/a/b"
    expect(project({ github_url }).githubUrl).toBe("https://github.com/a/b")
    expect(project({ url: "https://github.com/a/b" }).githubUrl).toBe(
      "https://github.com/a/b",
    )
    expect(project({ url: "relay.app" }).githubUrl).toBeUndefined()
  })

  describe("intro", () => {
    const description = [block("First."), block("Second.")]

    it("is the whole description when there is no write-up", () => {
      expect(project({ description, summary: "Short." }).intro).toBe(
        description,
      )
    })

    it("is the summary, or the first paragraph, with a write-up", () => {
      const body = [block("Hello")]
      expect(project({ description, body, summary: "Short." }).intro).toBe(
        "Short.",
      )
      expect(project({ description, body }).intro).toBe("First.")
    })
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
