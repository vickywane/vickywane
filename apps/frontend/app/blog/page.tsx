import React from "react"
import Header from "@/components/headers"
import BlogIndex from "@/components/blog"
import { getBlogIndex } from "@/components/blog/articles"
import { SanityClient } from "@/utils/Sanity"
import { GET_CATEGORY_QUERY } from "@/data/gqols"
import { BlogCategory } from "@/data/schema"

const getData = async () => {
  const blogCategories: BlogCategory[] = await SanityClient().fetch(
    GET_CATEGORY_QUERY({}),
  )

  return getBlogIndex([...blogCategories].reverse())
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
