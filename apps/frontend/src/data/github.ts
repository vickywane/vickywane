/*
  The repository card on /projects/<slug>. Server only: it may use GITHUB_TOKEN.
*/

export interface RepositoryRef {
  owner: string
  name: string
}

export interface RepositoryCommit {
  sha: string
  message: string
  href: string
  date?: string
}

export interface RepositoryContributor {
  login: string
  avatar: string
  href: string
}

export interface GithubRepository {
  description?: string
  topics: string[]
  stars: number
  forks: number
  openIssues: number
  openPullRequests: number
  license?: string
  release?: string
  /** False when the repository has its issues turned off. */
  hasIssues: boolean
  contributors: RepositoryContributor[]
  commits: RepositoryCommit[]
  /** The last 52 weeks, oldest first. Undefined when GitHub didn't have it. */
  activity?: CommitWeek[]
  fetchedAt: string
}

export interface CommitWeek {
  /** The Sunday it starts on, in seconds. */
  week: number
  /** Sunday to Saturday. */
  days: number[]
}

/** How long GitHub's answers are kept, in seconds. The page's own is the same. */
const REVALIDATE = 3600
const TIMEOUT = 8000
const MAX_CONTRIBUTORS = 100

const GITHUB_URL =
  /^(?:https?:\/\/)?(?:www\.)?github\.com\/([\w.-]+)\/([\w.-]+?)(?:\.git)?(?:[/?#]|$)/i

export const parseRepository = (url?: string): RepositoryRef | undefined => {
  const match = url?.trim().match(GITHUB_URL)
  return match ? { owner: match[1], name: match[2] } : undefined
}

const request = (path: string) => {
  const token = process.env.GITHUB_TOKEN
  return fetch(`https://api.github.com/repos/${path}`, {
    headers: {
      Accept: "application/vnd.github+json",
      ...(token && { Authorization: `Bearer ${token}` }),
    },
    next: { revalidate: REVALIDATE },
    signal: AbortSignal.timeout(TIMEOUT),
  })
}

/** Undefined for anything but a 200, so one failed part never costs the rest. */
const getJson = async <T>(path: string): Promise<T | undefined> => {
  try {
    const response = await request(path)
    return response.status === 200 ? await response.json() : undefined
  } catch {
    return undefined
  }
}

/** With one per page, the last page's number is the count. */
const countOpenPullRequests = async (repository: string) => {
  try {
    const response = await request(
      `${repository}/pulls?state=open&per_page=1`,
    )
    if (response.status !== 200) return 0
    const last = response.headers
      .get("link")
      ?.match(/[?&]page=(\d+)[^>]*>;\s*rel="last"/)
    return last ? Number(last[1]) : (await response.json()).length
  } catch {
    return 0
  }
}

/** GitHub answers 202 while it works these numbers out, so ask again. */
const getActivity = async (
  repository: string,
  wait: number,
): Promise<CommitWeek[] | undefined> => {
  const path = `${repository}/stats/commit_activity`
  for (let attempt = 0; attempt < 3; attempt++) {
    if (attempt) await new Promise(resolve => setTimeout(resolve, wait))
    const weeks = await getJson<CommitWeek[]>(path)
    if (weeks) return Array.isArray(weeks) && weeks.length ? weeks : undefined
  }
}

interface ApiRepository {
  description: string | null
  topics?: string[]
  stargazers_count: number
  forks_count: number
  open_issues_count: number
  has_issues: boolean
  license: { spdx_id: string | null; name: string } | null
}

interface ApiContributor {
  login: string
  type: string
  avatar_url: string
  html_url: string
}

interface ApiCommit {
  sha: string
  html_url: string
  parents: unknown[]
  commit: { message: string; author: { date?: string } | null }
}

/** "NOASSERTION" is a license file GitHub doesn't recognise. */
const getLicense = (license: ApiRepository["license"]) =>
  license
    ? license.spdx_id && license.spdx_id !== "NOASSERTION"
      ? license.spdx_id
      : "Custom"
    : undefined

/** Null when GitHub can't be reached or has no such public repository. */
export const getGithubRepository = async (
  { owner, name }: RepositoryRef,
  { retryAfter = 2000 } = {},
): Promise<GithubRepository | null> => {
  const path = `${owner}/${name}`
  const repository = await getJson<ApiRepository>(path)
  if (!repository) return null

  const [openPullRequests, release, contributors, commits, activity] =
    await Promise.all([
      countOpenPullRequests(path),
      getJson<{ tag_name: string }>(`${path}/releases/latest`),
      getJson<ApiContributor[]>(
        `${path}/contributors?per_page=${MAX_CONTRIBUTORS}`,
      ),
      getJson<ApiCommit[]>(`${path}/commits?per_page=20`),
      getActivity(path, retryAfter),
    ])

  return {
    description: repository.description?.trim() || undefined,
    topics: repository.topics ?? [],
    stars: repository.stargazers_count,
    forks: repository.forks_count,
    // GitHub counts pull requests as issues.
    openIssues: Math.max(0, repository.open_issues_count - openPullRequests),
    openPullRequests,
    license: getLicense(repository.license),
    release: release?.tag_name,
    hasIssues: repository.has_issues,
    contributors: (contributors ?? [])
      .filter(({ type }) => type !== "Bot")
      .map(({ login, avatar_url, html_url }) => ({
        login,
        avatar: avatar_url,
        href: html_url,
      })),
    commits: (commits ?? [])
      // Merges only repeat the commits they bring in.
      .filter(({ parents }) => parents.length < 2)
      .slice(0, 3)
      .map(({ sha, html_url, commit }) => ({
        sha: sha.slice(0, 7),
        message: commit.message.split("\n")[0],
        href: html_url,
        date: commit.author?.date,
      })),
    activity,
    fetchedAt: new Date().toISOString(),
  }
}
