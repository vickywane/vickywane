import { getGithubRepository, parseRepository } from "../../src/data/github"

const REPO = {
  description: " Mail ",
  topics: ["smtp"],
  stargazers_count: 4,
  forks_count: 1,
  open_issues_count: 5,
  has_issues: true,
  license: { spdx_id: "MIT", name: "MIT License" },
}
const WEEK = { week: 1, days: [0, 1, 0, 0, 0, 0, 0], total: 1 }

// jsdom has no Response.
const json =
  (
    body: unknown,
    { status = 200, headers = {} }: { status?: number; headers?: object } = {},
  ) =>
  () =>
    ({
      status,
      headers: new Map(Object.entries(headers)),
      json: async () => body,
    }) as unknown as Response

type Routes = Record<string, () => Response>

const routes: Routes = {
  "": json(REPO),
  "/pulls": json([{}], {
    headers: {
      link: '<https://api.github.com/x?state=open&per_page=1&page=2>; rel="next", <https://api.github.com/x?state=open&per_page=1&page=3>; rel="last"',
    },
  }),
  "/releases/latest": json({ tag_name: "v1" }),
  "/contributors": json([
    { login: "a", type: "User", avatar_url: "a.png", html_url: "a" },
    { login: "ci[bot]", type: "Bot", avatar_url: "b.png", html_url: "b" },
  ]),
  "/commits": json([
    { sha: "0123456789", html_url: "m", parents: [1, 2], commit: { message: "Merge", author: null } },
    { sha: "abcdef0123", html_url: "c", parents: [1], commit: { message: "fix: it\n\nbody", author: { date: "2026-01-01" } } },
  ]),
  "/stats/commit_activity": json([WEEK]),
}

const mockGithub = (overrides: Routes = {}) => {
  const all: Routes = { ...routes, ...overrides }
  const mock = jest.fn(async (url: string, _init?: RequestInit) => {
    const path = url
      .replace("https://api.github.com/repos/me/relay", "")
      .replace(/\?.*/, "")
    return all[path]()
  })
  global.fetch = mock as unknown as typeof fetch
  return mock
}

const get = () =>
  getGithubRepository({ owner: "me", name: "relay" }, { retryAfter: 0 })

const realFetch = global.fetch
afterEach(() => {
  global.fetch = realFetch
  delete process.env.GITHUB_TOKEN
})

describe("parseRepository", () => {
  it.each([
    ["https://github.com/me/relay", "relay"],
    ["https://www.github.com/me/relay/", "relay"],
    ["https://github.com/me/relay.git", "relay"],
    ["https://github.com/me/relay.js/tree/main?x=1", "relay.js"],
    ["github.com/me/relay#readme", "relay"],
  ])("reads %s", (url, name) => {
    expect(parseRepository(url)).toEqual({ owner: "me", name })
  })

  it.each([
    undefined,
    "",
    "https://github.com/me",
    "https://gitlab.com/me/relay",
    "https://notgithub.com/me/relay",
  ])("has nothing for %s", url => {
    expect(parseRepository(url)).toBeUndefined()
  })
})

describe("getGithubRepository", () => {
  it("collects the repository", async () => {
    mockGithub()
    expect(await get()).toMatchObject({
      description: "Mail",
      stars: 4,
      // GitHub's 5 open issues include the 3 pull requests.
      openIssues: 2,
      openPullRequests: 3,
      license: "MIT",
      release: "v1",
      contributors: [{ login: "a" }],
      commits: [{ sha: "abcdef0", message: "fix: it", date: "2026-01-01" }],
      activity: [WEEK],
    })
  })

  it("is null when the repository can't be read", async () => {
    mockGithub({ "": json({}, { status: 403 }) })
    expect(await get()).toBeNull()

    global.fetch = jest.fn().mockRejectedValue(new Error("offline"))
    expect(await get()).toBeNull()
  })

  it("keeps the rest when one part fails", async () => {
    const fail = json({}, { status: 500 })
    mockGithub({
      "/pulls": fail,
      "/releases/latest": json({}, { status: 404 }),
      "/contributors": fail,
      "/commits": fail,
      "/stats/commit_activity": fail,
    })
    expect(await get()).toMatchObject({
      stars: 4,
      openPullRequests: 0,
      release: undefined,
      contributors: [],
      commits: [],
      activity: undefined,
    })
  })

  it("asks again while GitHub works out the activity", async () => {
    let calls = 0
    mockGithub({
      "/stats/commit_activity": () =>
        ++calls < 3 ? json({}, { status: 202 })() : json([WEEK])(),
    })
    expect((await get())?.activity).toEqual([WEEK])
  })

  it("only sends a token when there is one", async () => {
    const header = (mock: jest.Mock) =>
      (mock.mock.calls[0][1].headers as Record<string, string>).Authorization

    const without = mockGithub()
    await get()
    expect(header(without)).toBeUndefined()

    process.env.GITHUB_TOKEN = "test-token"
    const withToken = mockGithub()
    await get()
    expect(header(withToken)).toBe("Bearer test-token")
  })
})
