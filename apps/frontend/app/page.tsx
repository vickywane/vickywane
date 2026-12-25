import React from "react"
import { PiBugDroid } from "react-icons/pi"

import Header from "@/components/headers"
import HomeHeroNotification, {
  pickNotification,
} from "@/notifications/HomeHeroNotification"
import HomeHero from "@/components/heros/home"
import PersonalBio from "@/components/bio/PersonalBio"
import FeaturedTravelInsight from "@/components/Insights/FeaturedTravelInsight"
import JobSummary from "@/components/Summaries/JobSummary"
import TechnicalArticleSummary from "@/components/Summaries/TechnicalArticleSummary"
import ProjectsSummary from "@/components/Summaries/ProjectsSummary"
import TalkSummary from "@/components/Summaries/EngagementSummary"
import Footer from "@/components/Footer"
import FlaggedSection, { HOME_SECTION_FLAGS } from "@/components/FlaggedSection"
import { SanityClient } from "@/utils/Sanity"
import { getFooterContent } from "@/data/siteSettings"
import { HOME_QUERY, VACATION_PREVIEW_QUERY } from "@/data/gqols"
import {
  Article,
  Engagement,
  WorkExperience,
  Projects,
} from "@/data/schema"
import ChatBot from "@/components/ChatBot/"

const getData = async () => {
  const [pageData, vacationPreviews, footerContent] = await Promise.all([
    SanityClient().fetch(HOME_QUERY),
    SanityClient().fetch(VACATION_PREVIEW_QUERY),
    getFooterContent(),
  ])

  return {
    pageData,
    vacationPreviews,
    footerContent,
  }
}

export default async function Page() {
  const { pageData, vacationPreviews, footerContent } = await getData()
  // Same check the banner uses, so the hero only trims its padding when the
  // banner really renders.
  const notification = pickNotification(pageData.notifications)

  return (
    <div style={{ position: "relative", height: "100vh" }}>
      <Header hideName />
      {/* <ChatBot /> */}

      <HomeHeroNotification notification={notification} />

      <HomeHero
        banner_description={pageData.banner_description}
        hero_pitch={pageData.hero_pitch}
        banner_image={pageData.banner_image}
        banner_image_alt={pageData.banner_image_alt}
        projects={(pageData.projects as unknown) as Projects[]}
        articles={(pageData.articles as unknown) as Article[]}
        engagements={(pageData.engagements as unknown) as Engagement[]}
        compactTop={notification !== null}
      />

      {/* Every section between the hero and the footer is behind a PostHog
          flag; see HOME_SECTION_FLAGS. */}
      <FlaggedSection flag={HOME_SECTION_FLAGS.experience}>
        <JobSummary
          experiences={(pageData.experiences as unknown) as WorkExperience[]}
        />
      </FlaggedSection>

      {/* <PersonalBio human_text={pageData.human_description} /> */}

      {/* <FeaturedTravelInsight previews={vacationPreviews} /> */}

      {/* <JobSummary
        experiences={(pageData.experiences as unknown) as WorkExperience[]}
      /> */}

      <FlaggedSection flag={HOME_SECTION_FLAGS.projects}>
        <ProjectsSummary
          projects={(pageData.projects as unknown) as Projects[]}
        />
      </FlaggedSection>

      <FlaggedSection flag={HOME_SECTION_FLAGS.writing}>
        <TechnicalArticleSummary
          articles={(pageData.articles as unknown) as Article[]}
        />
      </FlaggedSection>

      <FlaggedSection flag={HOME_SECTION_FLAGS.talks}>
        <TalkSummary
          engagements={(pageData.engagements as unknown) as Engagement[]}
        />
      </FlaggedSection>

      <Footer content={footerContent} />
    </div>
  )
}
