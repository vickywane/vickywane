import React from "react"
import Header from "@/components/headers"
import BlogIndex from "@/components/blog"
import { getBlogIndex } from "@/components/blog/articles"
import { getCompanyLinks } from "@/components/blog/publishers"
import { SanityClient } from "@/utils/Sanity"
import { COMPANIES_QUERY, GET_CATEGORY_QUERY } from "@/data/gqols"
import { BlogCategory, Company } from "@/data/schema"

const getData = async () => {
  const client = SanityClient()
  const [blogCategories, companies]: [BlogCategory[], Company[]] =
    await Promise.all([
      client.fetch(GET_CATEGORY_QUERY({})),
      client.fetch(COMPANIES_QUERY),
    ])

  return {
    ...getBlogIndex([...blogCategories].reverse()),
    companyLinks: getCompanyLinks(companies),
  }
}

const Page = async () => {
  const data = await getData()

  return (
    <div>
      <Header />
      <BlogIndex {...data} />
    </div>
  )
}

export default Page
