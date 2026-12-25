import {
  SanityProject,
  toProjectItem,
} from "../../../src/components/projects/projects"

const block = (text: string) => ({
  _type: "block",
  _key: text,
  children: [{ text }],
})

const toItem = (project: object) =>
  toProjectItem({ _id: "1", ...project } as SanityProject)

const repository = "https://github.com/vickywane/figma-ai-tickets"

describe("toProjectItem", () => {
  it("survives a project with nothing filled in", () => {
    expect(toItem({})).toEqual({
      id: "1",
      title: "",
      summary: "",
      tools: [],
      facts: [],
      links: [],
    })
  })

  it("reads the repository, its facts and the dates", () => {
    const item = toItem({
      name: "Figma Tickets Plugin ",
      github_url: `${repository}.git`,
      publish_date: "2025-09-12T13:43:00.000Z",
      repo_stars: 4,
      repo_commits: 22,
      repo_language: "TypeScript",
      repo_updated_at: "2025-09-10",
    })

    expect(item).toMatchObject({
      title: "Figma Tickets Plugin",
      repository: "vickywane/figma-ai-tickets",
      year: "2025",
      date: "Sep 2025",
      stars: 4,
    })
    expect(item.facts).toEqual([
      { label: "Stars", value: "4" },
      { label: "Commits", value: "22" },
      { label: "Language", value: "TypeScript" },
      { label: "Updated", value: "Sep 2025" },
    ])
  })

  it("leaves out zero stars, and all facts without a repository", () => {
    expect(
      toItem({ github_url: repository, repo_stars: 0, repo_commits: 2 }),
    ).toMatchObject({
      stars: undefined,
      facts: [{ label: "Commits", value: "2" }],
    })
    expect(toItem({ repo_stars: 4, repo_commits: 2 })).toMatchObject({
      stars: undefined,
      facts: [],
    })
  })

  it("shows the summary, or else the first paragraph of the description", () => {
    const description = [block("First. Still first."), block("Second.")]

    expect(toItem({ description }).summary).toBe("First. Still first.")
    expect(toItem({ description, summary: "Short." }).summary).toBe("Short.")
  })

  describe("links", () => {
    const types = (project: object) =>
      toItem(project).links.map(({ type }) => type)

    it("doesn't call a GitHub url a live site", () => {
      expect(types({ url: repository, github_url: repository })).toEqual([
        "repository",
      ])
      expect(
        types({ url: "https://example.com", github_url: repository }),
      ).toEqual(["site", "repository"])
    })

    it("uses a video cover as the demo, unless there is a demo url", () => {
      const cover = {
        resource_type: "video",
        public_id: "demo",
        secure_url: "https://res.cloudinary.com/demo.mp4",
      }

      expect(toItem({ cover }).links[0].href).toBe(cover.secure_url)
      expect(
        toItem({ cover, demo_url: "https://youtu.be/1" }).links[0].href,
      ).toBe("https://youtu.be/1")
      expect(types({ cover: { ...cover, resource_type: "image" } })).toEqual([])
    })

    it("opens a write-up on the blog in the site", () => {
      const slug = { _type: "slug", current: "morphing-lab-3" }

      expect(toItem({ write_up: { slug } }).links).toEqual([
        { type: "write-up", href: "/blog/morphing-lab-3", isExternal: false },
      ])
      expect(
        toItem({
          write_up: { slug, is_external: true, url: "https://example.com/a" },
        }).links,
      ).toEqual([
        {
          type: "write-up",
          href: "https://example.com/a",
          isExternal: true,
        },
      ])
    })
  })
})
