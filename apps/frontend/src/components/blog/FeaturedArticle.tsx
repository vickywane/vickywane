import React from "react"
import Image from "next/image"
import { FiArrowRight, FiArrowUpRight } from "react-icons/fi"
import { ImageLoader } from "@/utils/Cloudinary"
import { firstSentence } from "@/components/heros/home/recentItems"
import { BlogArticle } from "./articles"
import { getPublisher } from "./publishers"
import { ArticleLink, PublisherIcon, TagList } from "./shared"

/** Hero card, with the cover beside the text on desktop only. */
const FeaturedArticle = ({ article }: { article: BlogArticle }) => {
  const { title, fullDate, tags, excerpt, cover, isExternal } = article
  const publisher = getPublisher(article.publisherId)
  const Arrow = isExternal ? FiArrowUpRight : FiArrowRight

  return (
    <article className="group relative flex flex-col border-[0.5px] border-ink bg-white lg:border lg:min-h-[300px] lg:flex-row">
      {cover && (
        <div className="relative hidden w-1/2 border-r border-ink lg:block">
          <Image
            loader={ImageLoader}
            fill
            // Lazy, so phones don't download it while it is hidden.
            loading="lazy"
            fetchPriority="high"
            sizes="600px"
            alt=""
            src={cover}
            className="object-cover"
          />
        </div>
      )}

      <div className="flex flex-1 flex-col justify-between gap-5 p-[19px] lg:px-8 lg:py-[27px]">
        <div className="flex flex-col gap-3">
          <h2 className="font-display text-[18px] leading-[1.28] font-medium text-ink transition-colors group-hover:text-dark-teal lg:text-[22px]">
            <ArticleLink
              article={article}
              source="featured"
              className="outline-none after:absolute after:inset-0 focus-visible:after:outline-2 focus-visible:after:outline-offset-2 focus-visible:after:outline-dark-teal"
            >
              {title}
            </ArticleLink>
          </h2>
          <p className="font-code text-[12px] leading-[18px] text-body">
            {fullDate}
          </p>
          <TagList tags={tags} />
          <p className="font-body text-[14px] leading-[1.55] text-body line-clamp-3 lg:line-clamp-2">
            {firstSentence(excerpt)}
          </p>
        </div>

        <p className="flex items-center gap-2.5 font-display text-[14px] leading-5 font-medium text-dark-teal">
          <PublisherIcon id={publisher?.id} size={18} />
          {publisher ? `Read on ${publisher.name}` : "Read article"}
          <Arrow size={18} aria-hidden="true" />
        </p>
      </div>
    </article>
  )
}

export default FeaturedArticle
