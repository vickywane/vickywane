import { MAX_MESSAGE_LENGTH, parseFeedback, sendFeedback } from "@/data/feedback"

jest.mock("../../src/config/envApi", () => ({
  apiConfig: { posthog_key: "key", posthog_host: "https://posthog.test" },
}))

describe("parseFeedback", () => {
  it("keeps the known fields", () => {
    expect(
      parseFeedback({
        message: "  Hi  ",
        reaction: "okay",
        page: "/blog",
        other: 1,
      }),
    ).toEqual({ message: "Hi", reaction: "okay", page: "/blog" })
  })

  it("accepts a reaction alone", () => {
    expect(parseFeedback({ reaction: "love_it" })?.reaction).toBe("love_it")
  })

  it.each([
    [null],
    ["text"],
    [{}],
    [{ message: "  " }],
    [{ message: 3, reaction: "unknown" }],
    [{ message: "a".repeat(MAX_MESSAGE_LENGTH + 1) }],
  ])("refuses %#", body => {
    expect(parseFeedback(body)).toBeUndefined()
  })
})

describe("sendFeedback", () => {
  const request = jest.fn()
  beforeEach(() => {
    global.fetch = request
    Object.assign(global.crypto, { randomUUID: () => "random-id" })
    AbortSignal.timeout ??= () => new AbortController().signal
  })

  it("records an anonymous PostHog event", async () => {
    request.mockResolvedValue({ ok: true })
    await sendFeedback({ message: "Hi", reaction: "okay", page: "/blog" })

    const [url, { body }] = request.mock.calls[0]
    expect(String(url)).toBe("https://posthog.test/i/v0/e/")
    expect(JSON.parse(body)).toMatchObject({
      api_key: "key",
      event: "feedback_submitted",
      distinct_id: "random-id",
      properties: {
        message: "Hi",
        reaction: "okay",
        page: "/blog",
        $process_person_profile: false,
      },
    })
  })

  it("fails when PostHog refuses the event", async () => {
    request.mockResolvedValue({ ok: false, status: 401 })
    await expect(sendFeedback({ message: "Hi" })).rejects.toThrow("401")
  })
})
