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
      href: "/projects/1",
      summary: "",
      tools: [],
      facts: [],
    })
  })

  it("links to the slug, or else to one made from the title", () => {
    const name = "Event-Driven Currency: Prédictor "

    expect(toItem({ name }).href).toBe(
      "/projects/event-driven-currency-predictor",
    )
    expect(toItem({ name, slug: { current: "currency" } }).href).toBe(
      "/projects/currency",
    )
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
      repository: {
        name: "vickywane/figma-ai-tickets",
        href: `${repository}.git`,
      },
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

  it("links to a repository whose name it can't read", () => {
    expect(
      toItem({ github_url: "https://github.com/vickywane" }).repository,
    ).toEqual({
      name: "github.com/vickywane",
      href: "https://github.com/vickywane",
    })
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
})
