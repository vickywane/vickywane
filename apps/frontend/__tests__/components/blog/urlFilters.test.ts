import {
  getBlogIndex,
  getPublisherOptions,
  getTopicOptions,
  NO_FILTERS,
} from "@/components/blog/articles"
import { readFilters, writeFilters } from "@/components/blog/urlFilters"
import { blogCategories } from "../../../test-utils/blogFixtures"

const { articles, categories } = getBlogIndex(blogCategories)
const options = {
  categories,
  publishers: getPublisherOptions(articles),
  topics: getTopicOptions(articles),
}

it("reads back what it writes", () => {
  const address = {
    filters: {
      categories: ["cloud", "travel"],
      publishers: ["okta", "adam-the-automator"],
      topics: ["aws", "kubernetes"],
      query: "c++ & more",
    },
    year: 2022,
  }
  const read = readFilters(writeFilters("", address), options)

  expect(read.year).toBe(2022)
  expect(read.filters).toMatchObject({
    categories: ["cloud", "travel"],
    query: "c++ & more",
  })
  expect(read.filters.publishers.sort()).toEqual(["adam-the-automator", "okta"])
  expect(read.filters.topics.sort()).toEqual(["aws", "kubernetes"])
})

it("leaves other parameters alone", () => {
  const search = "?utm_source=x&topic=react"

  expect(
    writeFilters(search, {
      filters: { ...NO_FILTERS, topics: ["aws"] },
      year: null,
    }),
  ).toBe("?utm_source=x&topic=aws")
  expect(writeFilters("?topic=aws", { filters: NO_FILTERS, year: null })).toBe(
    "",
  )
})

it("ignores values that don't exist", () => {
  expect(
    readFilters("?category=gone&topic=nope&company=&year=soon", options),
  ).toEqual({ filters: NO_FILTERS, year: null })
})
