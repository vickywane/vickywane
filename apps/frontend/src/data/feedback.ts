import { apiConfig } from "@/config/envApi"

/** Feedback on the site, sent from the footer (src/components/Feedback). */

export const REACTIONS = [
  { id: "hate_it", emoji: "😡", label: "Hate it" },
  { id: "not_great", emoji: "😕", label: "Not great" },
  { id: "okay", emoji: "😐", label: "It's okay" },
  { id: "like_it", emoji: "🙂", label: "Like it" },
  { id: "love_it", emoji: "😍", label: "Love it" },
] as const

export type ReactionId = (typeof REACTIONS)[number]["id"]

export const MAX_MESSAGE_LENGTH = 5000

export interface Feedback {
  message: string
  reaction?: ReactionId
  /** The path of the page it was sent from. */
  page?: string
}

/** Checks what a visitor sent. Undefined without a message or a reaction. */
export const parseFeedback = (body: unknown): Feedback | undefined => {
  const { message, reaction, page } = (body ?? {}) as Record<string, unknown>
  const text = typeof message === "string" ? message.trim() : ""
  const reactionId = REACTIONS.find(({ id }) => id === reaction)?.id

  if (text.length > MAX_MESSAGE_LENGTH || (!text && !reactionId)) return

  return {
    message: text,
    reaction: reactionId,
    page: typeof page === "string" ? page.slice(0, 300) : undefined,
  }
}

/**
 * Server only: records the feedback in PostHog as a "feedback_submitted"
 * event. It is anonymous: nothing ties it to the visitor.
 */
export const sendFeedback = async (feedback: Feedback) => {
  const { posthog_host, posthog_key } = apiConfig
  if (!posthog_host || !posthog_key) throw new Error("PostHog is not set up")

  const response = await fetch(new URL("/i/v0/e/", posthog_host), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      api_key: posthog_key,
      event: "feedback_submitted",
      distinct_id: crypto.randomUUID(),
      properties: {
        ...feedback,
        $process_person_profile: false,
        // The request comes from the server, so its address says nothing.
        $geoip_disable: true,
      },
    }),
    signal: AbortSignal.timeout(8000),
  })
  if (!response.ok) throw new Error(`PostHog answered ${response.status}`)
}
