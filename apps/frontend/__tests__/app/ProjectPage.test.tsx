import { render, screen, within } from "@testing-library/react"
import "../../test-utils/browserMocks"
import { PROJECT_LINKS_QUERY, PROJECT_QUERY } from "../../src/data/gqols"

const fetch = jest.fn()
jest.mock("../../src/utils/Sanity", () => ({ SanityClient: () => ({ fetch }) }))
jest.mock("../../src/data/siteSettings", () => ({
  getFooterContent: async () => ({ signOff: "Built for", years: 3 }),
}))
// Its entry point also loads Prism, which only ships ES modules.
jest.mock("react-syntax-highlighter", () => ({
  __esModule: true,
  default: ({ children }: { children: string }) => <pre>{children}</pre>,
}))
const getGithubRepository = jest.fn()
jest.mock("../../src/data/github", () => ({
  ...jest.requireActual("../../src/data/github"),
  getGithubRepository: (...args: unknown[]) => getGithubRepository(...args),
}))
jest.mock("next/navigation", () => ({
  ...jest.requireActual("next/navigation"),
  notFound: () => {
    throw new Error("not found")
  },
  usePathname: () => "/projects/relay",
}))

import Page, {
  generateMetadata,
  generateStaticParams,
} from "../../app/projects/[slug]/page"

const block = (text: string, style = "normal", _key = text) => ({
  _type: "block",
  _key,
  style,
  markDefs: [],
  children: [{ _type: "span", _key: "s", text, marks: [] }],
})

const relay = {
  _id: "1",
  name: "Relay",
  teaser: "Order emails",
  summary: "A mail service.",
  github_url: "https://github.com/me/relay",
  cover: { public_id: "cover", resource_type: "image", secure_url: "x" },
  body: [
    block("Setup", "h2"),
    block("How to start."),
    { _type: "codeField", _key: "code", code: "npm i", language: "sh" },
    { _type: "projectQuote", _key: "quote", text: "It works", source: "A user" },
    { _type: "projectCallout", _key: "note", label: "Heads up", text: "Careful" },
    { _type: "projectImage", _key: "empty" },
  ],
}

const props = (slug: string) => ({ params: Promise.resolve({ slug }) })

beforeEach(() => {
  getGithubRepository.mockResolvedValue(null)
  fetch.mockImplementation(async (query: string) => {
    if (query === PROJECT_LINKS_QUERY)
      return [
        { _id: "1", name: "Relay", slug: { current: "relay" }, _updatedAt: "x" },
        { _id: "2", name: "No Slug Yet", _updatedAt: "x" },
      ]
    if (query === PROJECT_QUERY) return relay
    return null
  })
})

describe("Project page", () => {
  it("shows the project's sections, with links to them", async () => {
    render(await Page(props("relay")))

    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Relay")
    const nav = screen.getByRole("navigation", { name: "On this page" })
    const links = within(nav).getAllByRole("link")
    expect(links.map(link => link.getAttribute("href"))).toEqual([
      "#demo",
      "#write-up",
      "#repository",
    ])
    links.forEach(link =>
      expect(
        document.getElementById(link.getAttribute("href")!.slice(1)),
      ).toBeInTheDocument(),
    )
  })

  it("renders every kind of block, and links the contents to the headings", async () => {
    render(await Page(props("relay")))

    expect(screen.getByRole("heading", { name: "Setup" })).toHaveAttribute(
      "id",
      "setup",
    )
    // One list for phones and one for desktop: jsdom doesn't hide either.
    screen
      .getAllByRole("link", { name: "Setup" })
      .forEach(link => expect(link).toHaveAttribute("href", "#setup"))
    expect(screen.getByRole("region", { name: /Code/ })).toHaveTextContent("npm i")
    expect(screen.getByText("It works")).toBeInTheDocument()
    expect(screen.getByText("Careful")).toBeInTheDocument()
  })

  it("finds a project without a slug by its title", async () => {
    await Page(props("no-slug-yet"))
    expect(fetch).toHaveBeenCalledWith(
      PROJECT_QUERY,
      { id: "2" },
      expect.anything(),
    )
  })

  it("is a 404 for an unknown project or a malformed address", async () => {
    await expect(Page(props("nope"))).rejects.toThrow("not found")
    await expect(Page(props("%E0%A4%A"))).rejects.toThrow("not found")
    await expect(generateMetadata(props("nope"))).rejects.toThrow("not found")
  })

  it("has a title, description and picture for link previews", async () => {
    const metadata = await generateMetadata(props("relay"))
    expect(metadata).toMatchObject({
      title: "Victory Nwani | Relay",
      description: "A mail service.",
      openGraph: { images: [expect.stringContaining("f_jpg")] },
    })
  })

  it("builds a page for every project", async () => {
    expect(await generateStaticParams()).toEqual([
      { slug: "relay" },
      { slug: "no-slug-yet" },
    ])
  })
})
