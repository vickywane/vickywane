import { render, screen } from "@testing-library/react"
import RepositoryCard from "../../../src/components/project/RepositoryCard"
import { timeAgo } from "../../../src/components/project/TimeAgo"
import { GithubRepository } from "../../../src/data/github"

const github: GithubRepository = {
  description: "From GitHub",
  topics: ["smtp"],
  stars: 1248,
  forks: 0,
  openIssues: 0,
  openPullRequests: 0,
  hasIssues: true,
  contributors: Array.from({ length: 8 }, (_, i) => ({
    login: `user-${i}`,
    avatar: `https://avatars.test/${i}?v=4`,
    href: `https://github.com/user-${i}`,
  })),
  commits: [
    { sha: "abcdef0", message: "fix: it", href: "https://github.com/c", date: "2026-01-01" },
  ],
  activity: [{ week: 1767225600, days: [0, 3, 0, 1, 0, 0, 0] }],
  fetchedAt: new Date().toISOString(),
}

const show = (value: GithubRepository | null) =>
  render(
    <RepositoryCard
      repository={{ owner: "me", name: "relay" }}
      href="https://github.com/me/relay"
      github={value}
      fallback={{ description: "From Sanity", tools: ["Go"] }}
    />,
  )

describe("RepositoryCard", () => {
  it("shows what GitHub has and leaves out counts of zero", () => {
    show(github)
    expect(screen.getByText("From GitHub")).toBeInTheDocument()
    expect(screen.getByText("1,248")).toBeInTheDocument()
    expect(screen.getByText(/· 1\.2k/)).toBeInTheDocument()
    expect(screen.queryByText("Forks")).toBeNull()
    expect(screen.queryByText("License")).toBeNull()
    expect(screen.getByText("Contributors · 8")).toBeInTheDocument()
    expect(screen.getByText("+2")).toBeInTheDocument()
    expect(screen.getByText("4 commits in the last year")).toBeInTheDocument()
    expect(screen.getByText("just now")).toBeInTheDocument()
  })

  it("has no chart for a year without commits", () => {
    show({ ...github, activity: [{ week: 1767225600, days: [0, 0, 0, 0, 0, 0, 0] }] })
    expect(screen.queryByText("Commit activity")).toBeNull()
  })

  it("falls back to Sanity and the links without GitHub", () => {
    show(null)
    expect(screen.getByText("From Sanity")).toBeInTheDocument()
    expect(screen.getByText("Go")).toBeInTheDocument()
    expect(screen.getByRole("link", { name: "View repository" })).toHaveAttribute(
      "href",
      "https://github.com/me/relay",
    )
    expect(screen.queryByText(/From the GitHub API/)).toBeNull()
  })
})

it("says how long ago something was", () => {
  const now = Date.parse("2026-12-25T12:00:00Z")
  expect(timeAgo("2026-12-25T11:59:40Z", now)).toBe("just now")
  expect(timeAgo("2026-12-25T11:48:00Z", now)).toBe("12 min ago")
  expect(timeAgo("2026-12-20T12:00:00Z", now)).toBe("5d ago")
  expect(timeAgo("2024-12-20T12:00:00Z", now)).toBe("2y ago")
  // A clock behind GitHub's.
  expect(timeAgo("2026-12-25T12:05:00Z", now)).toBe("just now")
})
