import { sendGAEvent } from "@next/third-parties/google"

/** Google Analytics cuts longer values off. */
const MAX_VALUE_LENGTH = 100

/** Sends an event to Google Analytics, where the site is set up with it. */
export const trackEvent = (
  name: string,
  params: Record<string, string | undefined>,
) => {
  // The same check as the script in app/layout.tsx.
  if (!process.env.NEXT_PUBLIC_GOOGLE_TAG_MANAGER) return

  sendGAEvent(
    "event",
    name,
    Object.fromEntries(
      Object.entries(params)
        .filter(([, value]) => value)
        .map(([key, value]) => [key, value?.slice(0, MAX_VALUE_LENGTH)]),
    ),
  )
}
