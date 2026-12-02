import { SiteSettings } from "@/data/schema"

/*
  Footer copy from the "Site settings" document in Sanity. Until that
  document is filled in (or if Sanity can't be reached), the footer keeps
  the copy it shipped with, so no page breaks over a missing field.
*/
export const FOOTER_FALLBACK = {
  signOff: "Crafted with love and optimism for over",
  careerStartDate: "2020-01-01",
}

export interface FooterContent {
  signOff: string
  years: number
}

/** Full years between `start` (YYYY-MM-DD) and `now`; never below 0. */
export const fullYearsSince = (start: string, now = new Date()) => {
  const [year, month, day] = start.split("-").map(Number)
  if (!year || !month || !day) return null

  let years = now.getUTCFullYear() - year
  const beforeAnniversary =
    now.getUTCMonth() + 1 < month ||
    (now.getUTCMonth() + 1 === month && now.getUTCDate() < day)
  if (beforeAnniversary) years -= 1

  return Math.max(0, years)
}

export const toFooterContent = (
  settings: Partial<SiteSettings> | null | undefined,
  now = new Date()
): FooterContent => {
  const start = settings?.career_start_date
  const years =
    (start ? fullYearsSince(start, now) : null) ??
    fullYearsSince(FOOTER_FALLBACK.careerStartDate, now) ??
    0

  return {
    signOff: settings?.footer_sign_off?.trim() || FOOTER_FALLBACK.signOff,
    years,
  }
}
