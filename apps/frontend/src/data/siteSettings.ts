import { SanityClient } from "@/utils/Sanity"
import { SITE_SETTINGS_QUERY } from "@/data/gqols"
import { SiteSettings } from "@/data/schema"
import { FooterContent, toFooterContent } from "@/data/footerContent"

/** Server only: reads the footer copy from Sanity's "Site settings" document. */
export const getFooterContent = async (): Promise<FooterContent> => {
  try {
    const settings = await SanityClient().fetch<SiteSettings | null>(
      SITE_SETTINGS_QUERY
    )
    return toFooterContent(settings)
  } catch {
    return toFooterContent(null)
  }
}
