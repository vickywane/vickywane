import * as Sentry from "@sentry/nextjs"
import { parseFeedback, sendFeedback } from "@/data/feedback"

export async function POST(request: Request) {
  const feedback = parseFeedback(await request.json().catch(() => null))
  if (!feedback) {
    return Response.json({ message: "Invalid feedback" }, { status: 400 })
  }

  try {
    await sendFeedback(feedback)
    return Response.json({ message: "Feedback sent" })
  } catch (error) {
    Sentry.captureException(error)
    return Response.json({ message: "Feedback not sent" }, { status: 502 })
  }
}
