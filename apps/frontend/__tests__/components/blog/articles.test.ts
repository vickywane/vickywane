import {
  filterArticles,
  getBlogIndex,
  getPublisherOptions,
  getTopicOptions,
  groupByYear,
  NO_FILTERS,
  searchArticles,
} from "@/components/blog/articles"
import { findPublisher, getCompanyLinks } from "@/components/blog/publishers"
import { Company } from "@/data/schema"
import { blogCategories } from "../../../test-utils/blogFixtures"

const data = getBlogIndex(blogCategories)
const ids = (articles: { id: string }[]) => articles.map(({ id }) => id)

describe("getBlogIndex", () => {
  it("lists each article once, newest first", () => {
    expect(ids(data.articles)).toEqual(["hike", "eks", "ocr", "hooks", "old"])
  })

  it("counts each article once per category", () => {
    expect(data.categories.map(({ count }) => count)).toEqual([2, 3, 1])
    expect(data.articles[1].categories).toEqual(["cloud", "frontend"])
  })

  it("links external articles to their URL and the rest to the site", () => {
    const [hike, eks] = data.articles
    expect(eks).toMatchObject({
      href: "https://developer.okta.com/blog/eks",
      isExternal: true,
      publisherId: "okta",
      title: "Deploying to EKS with AWS",
      day: "Mar 19",
      fullDate: "Mar 19, 2023",
    })
    expect(hike.isExternal).toBe(false)
    expect(hike.href).toContain("hike")
  })

  it("treats an external article without a URL as one on the site", () => {
    const { articles } = getBlogIndex([
      {
        name: "A",
        slug: { current: "a" },
        articles: [
          {
            _id: "x",
            _createdAt: "2021-01-01T00:00:00Z",
            title: "X",
            slug: { current: "x" },
            is_external: true,
          },
        ],
      },
    ] as never)
    expect(articles[0].isExternal).toBe(false)
    expect(articles[0].year).toBe(2021)
  })

  it("features the newest article with a cover when the chosen one is missing", () => {
    expect(data.featured?.id).toBe("eks")
  })
})

describe("getCompanyLinks", () => {
  it("matches Sanity's companies by address, not name", () => {
    const companies = [
      { name: "Synk", company_link: "https://snyk.io/blog/pinning/" },
      { name: "Unknown", company_link: "https://example.com" },
      { name: "Okta" },
    ] as Company[]

    expect(getCompanyLinks(companies)).toEqual({
      snyk: "https://snyk.io/blog/pinning/",
    })
  })
})

describe("filters", () => {
  const filter = (filters: object) =>
    ids(
      filterArticles(
        data.articles,
        { ...NO_FILTERS, ...filters },
        data.categories,
      ),
    )

  it("combines categories, publishers and topics", () => {
    expect(filter({ categories: ["frontend"] })).toEqual([
      "eks",
      "hooks",
      "old",
    ])
    expect(filter({ categories: ["cloud", "travel"] })).toEqual([
      "hike",
      "eks",
      "ocr",
    ])
    expect(filter({ publishers: ["okta", "adam-the-automator"] })).toEqual([
      "eks",
      "ocr",
    ])
    expect(filter({ topics: ["aws"], categories: ["frontend"] })).toEqual([
      "eks",
    ])
    expect(filter({ topics: ["react"], publishers: ["okta"] })).toEqual([])
  })

  it("merges tags that differ in case and puts the leading topics first", () => {
    expect(getTopicOptions(data.articles)).toMatchObject([
      { name: "AWS", count: 2 },
      { name: "React", count: 1 },
      { name: "Kubernetes", count: 1 },
      { name: "Cloud", count: 1 },
    ])
  })

  it("only offers publishers that have articles", () => {
    expect(ids(getPublisherOptions(data.articles)).sort()).toEqual([
      "adam-the-automator",
      "okta",
    ])
  })
})

describe("searchArticles", () => {
  it("lists title matches and counts every match", () => {
    const result = searchArticles(data, " aws ")
    expect(ids(result.articles)).toEqual(["eks"])
    expect(result.total).toBe(2)
    expect(result.topics[0]).toMatchObject({ name: "AWS", count: 2 })
  })

  it("falls back to publisher and category matches", () => {
    expect(ids(searchArticles(data, "automator").articles)).toEqual(["ocr"])
    expect(ids(searchArticles(data, "travel").articles)).toEqual(["hike"])
  })
})

it("groups articles by year", () => {
  expect(groupByYear(data.articles).map(({ year }) => year)).toEqual([
    2024, 2023, 2022, 2021, 2020,
  ])
})

it("matches a publisher by whole host name and path", () => {
  expect(findPublisher("https://blog.logrocket.com/a")?.id).toBe("logrocket")
  expect(findPublisher("https://notokta.com/a")).toBeUndefined()
  expect(findPublisher("https://dev.to/vickywane/other")).toBeUndefined()
  expect(findPublisher("not a url")).toBeUndefined()
})
