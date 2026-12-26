import { ReactElement } from "react"
import { render, screen } from "@testing-library/react"
import { mockMatchMedia } from "../../test-utils/browserMocks"

const fetch = jest.fn()
jest.mock("next/navigation", () => ({
  ...jest.requireActual("next/navigation"),
  usePathname: () => "/blog/a-post",
  useSearchParams: () => new URLSearchParams(),
}))
// Published as ES modules only, which Jest can't load.
jest.mock("react-player", () => () => null)
jest.mock("../../src/utils/Sanity", () => ({ SanityClient: () => ({ fetch }) }))
jest.mock("../../src/data/siteSettings", () => ({
  getFooterContent: async () => ({ signOff: "Built for", years: 3 }),
}))

import ArticlePage from "../../app/blog/[...slug]/page"
import CategoryPage from "../../app/blog/category/[...slug]/page"
import BlogPage from "../../app/blog/page"
import NotFound from "../../app/not-found"

const params = Promise.resolve({ slug: ["a-post"] })
const article = {
  title: "A post",
  slug: { current: "a-post" },
  summary: [],
  body: [],
}

const pages: [string, unknown[], () => Promise<ReactElement>][] = [
  ["/blog", [], () => BlogPage()],
  ["an article", [article], () => ArticlePage({ params })],
  [
    "a category",
    [{ name: "Travel", articles: [] }],
    () => CategoryPage({ params }),
  ],
  ["the 404 page", [], () => NotFound()],
]

it.each(pages)(
  "shows the footer with the Sanity copy on %s",
  async (_name, data, page) => {
    mockMatchMedia([])
    fetch.mockResolvedValue(data)
    render(await page())

    expect(screen.getByRole("contentinfo")).toHaveTextContent(
      "Built for 3 years",
    )
  },
)
