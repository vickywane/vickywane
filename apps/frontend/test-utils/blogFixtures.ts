import { BlogCategory } from "@/data/schema"

const text = (value: string) => [
  { _type: "block", children: [{ _type: "span", text: value }] },
]

const article = (id: string, date: string, rest: object = {}) => ({
  _id: id,
  _createdAt: "2020-01-01T00:00:00Z",
  title: id,
  slug: { current: id },
  publish_date: date,
  summary: text(`About ${id}`),
  ...rest,
})

const eks = article("eks", "2023-03-19", {
  title: "Deploying to EKS with AWS.",
  is_external: true,
  url: "https://developer.okta.com/blog/eks",
  tags: ["Kubernetes", "AWS"],
  cover: { public_id: "eks-cover" },
})
const ocr = article("ocr", "2022-04-20", {
  title: "Extracting Content with OCR",
  is_external: true,
  url: "https://adamtheautomator.com/ocr",
  tags: ["aws", "Cloud"],
})
const hooks = article("hooks", "2021-06-01", {
  title: "React Hooks",
  tags: ["React"],
})
const old = article("old", "2020-02-02", { title: "An Old Article" })
const hike = article("hike", "2024-05-12", { title: "Climbing Box Hill" })

/** Five articles over five years; "eks" is in two categories. */
export const blogCategories = [
  {
    name: "Cloud Engineering",
    slug: { current: "cloud" },
    // Added twice, and a reference to a deleted article.
    articles: [eks, ocr, ocr, null],
  },
  {
    name: "Frontend Engineering",
    slug: { current: "frontend" },
    articles: [hooks, eks, old],
  },
  { name: "Travel Journals", slug: { current: "travel" }, articles: [hike] },
] as unknown as BlogCategory[]
