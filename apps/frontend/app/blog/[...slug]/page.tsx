import { ARTICLES_QUERY } from "@/data/gqols"
import { Article } from "@/data/schema"
import { SanityClient } from "@/utils/Sanity"
import { getFooterContent } from "@/data/siteSettings"
import { notFound } from "next/navigation"
import Header from "@/components/headers"
import Footer from "@/components/Footer"
import BlogPageWrapper from "./BlogPageWrapper"
import { ResolvingMetadata, Metadata } from "next"

const getData = async ({ slug }: { slug: string }) => {
  const article = await SanityClient().fetch(ARTICLES_QUERY({ slug }))

  if (!article[0]?.slug) {
    return notFound()
  }

  return {
    article: article[0],
  }
}

type Props = {
  params: Promise<{ slug: string[] }>
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>
}

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const { slug } = await params
  const data = await getData({ slug: slug[0] })

  if (data) {
    return {
      title: data?.article?.title,
      openGraph: {
        images: [data?.article?.cover?.secure_url],
        description: data?.article?.seo_summary,
      },
    }
  }

  return {
    title: "Victory Nwani | Not Found",
  }
}

const Page = async ({ params }: Pick<Props, "params">) => {
  const { slug } = await params
  const [article, footerContent] = await Promise.all([
    getData({ slug: slug[0] }),
    getFooterContent(),
  ])

  return (
    <div>
      <Header />

      <BlogPageWrapper article={article?.article} />
      <Footer content={footerContent} />
    </div>
  )
}

export const generateStaticParams = async () => {
  const allArticles: Article[] = await SanityClient().fetch(
    ARTICLES_QUERY({ type: "all" })
  )

  const filteredItems = allArticles.filter(item => !item.is_external)

  const paths = filteredItems.map(article => {
    return {
      slug: [article?.slug?.current],
    }
  })

  return paths
}

export default Page
