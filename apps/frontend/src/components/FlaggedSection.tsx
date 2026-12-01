"use client"

import React from "react"
import { useFeatureFlagEnabled } from "posthog-js/react"

/*
  PostHog feature flags for the home page sections. The hero and footer are
  always shown; every other section renders only when its flag is on.
*/
export const HOME_SECTION_FLAGS = {
  experience: "home-experience",
  projects: "home-engineering-projects",
  writing: "home-writing",
  talks: "home-talks",
} as const

export type HomeSectionFlag =
  (typeof HOME_SECTION_FLAGS)[keyof typeof HOME_SECTION_FLAGS]

/**
 * In production a section stays hidden until PostHog confirms its flag is on:
 * a flag that is off, missing or not loaded yet hides it, so a section never
 * flashes in and then disappears. Outside production every section shows.
 */
export const useSectionEnabled = (flag: HomeSectionFlag) => {
  // Called unconditionally to keep the hook order stable.
  const enabled = useFeatureFlagEnabled(flag)

  if (process.env.NODE_ENV !== "production") return true
  return enabled === true
}

const FlaggedSection = ({
  flag,
  children,
}: {
  flag: HomeSectionFlag
  children: React.ReactNode
}) => (useSectionEnabled(flag) ? <>{children}</> : null)

export default FlaggedSection
