import { PROJECT_LINKS_QUERY } from "../../src/data/gqols"

const fetch = jest.fn()
jest.mock("../../src/utils/Sanity", () => ({ SanityClient: () => ({ fetch }) }))

it("lists the project pages", async () => {
  process.env.NEXT_PUBLIC_DOMAIN = "https://site.test"
  fetch.mockImplementation(async (query: string) =>
    query === PROJECT_LINKS_QUERY
      ? [{ _id: "1", name: "Relay", _updatedAt: "2026-11-18T10:00:00Z" }]
      : [],
  )
  const { default: sitemap } = await import("../../app/sitemap")

  expect(await sitemap()).toContainEqual({
    url: "https://site.test/projects/relay",
    lastModified: new Date("2026-11-18T10:00:00Z"),
    priority: 1,
  })
})
