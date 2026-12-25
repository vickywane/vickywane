/** Preview images rarely change, and a slow site shouldn't hold up the page. */
const options = () => ({
  next: { revalidate: 86400 },
  signal: AbortSignal.timeout(5000),
})

const YOUTUBE =
  /^https?:\/\/(?:(?:www\.|m\.)?youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{11})/i
const LOOM = /^https?:\/\/(?:www\.)?loom\.com\/(?:share|embed)\/(\w+)/i

/**
 * Server only: the address of the picture YouTube or Loom shows for a video
 * before it plays. Undefined for other videos, or when there is none.
 */
export const getVideoPreview = async (
  url?: string,
): Promise<string | undefined> => {
  const youtubeId = YOUTUBE.exec(url?.trim() ?? "")?.[1]
  const loomId = LOOM.exec(url?.trim() ?? "")?.[1]

  try {
    if (youtubeId) {
      const image = `https://i.ytimg.com/vi/${youtubeId}`
      // Only videos uploaded in HD have the large one.
      const large = await fetch(`${image}/maxresdefault.jpg`, {
        ...options(),
        method: "HEAD",
      })
      return `${image}/${large.ok ? "maxresdefault" : "hqdefault"}.jpg`
    }

    if (loomId) {
      const response = await fetch(
        `https://www.loom.com/v1/oembed?url=https://www.loom.com/share/${loomId}`,
        options(),
      )
      if (!response.ok) return undefined
      const { thumbnail_url: thumbnail } = await response.json()
      // The GIF is a moving preview. The same address has a still JPEG.
      return typeof thumbnail === "string" && /^https:/.test(thumbnail)
        ? thumbnail.replace(/\.gif$/, ".jpg")
        : undefined
    }
  } catch {
    // The video plays without one.
  }
  return undefined
}
