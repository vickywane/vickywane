import { useEffect, useState } from "react"

/** How far below the top of the screen a section counts as being read. */
const READING_LINE = 200

/**
 * The id of the section being read: the last one that starts above the reading
 * line, or the first one before any does.
 */
export const useActiveSection = (ids: string[]) => {
  const [activeId, setActiveId] = useState<string | undefined>(ids[0])
  const key = ids.join(" ")

  useEffect(() => {
    let frame = 0
    const update = () => {
      frame = 0
      const sections = key.split(" ").map(id => document.getElementById(id))
      const passed = sections.filter(
        section =>
          section && section.getBoundingClientRect().top <= READING_LINE,
      )
      setActiveId((passed.at(-1) ?? sections[0])?.id)
    }
    const onScroll = () => {
      frame ||= requestAnimationFrame(update)
    }

    onScroll()
    // Captured, as the page scrolls inside an element (see app/layout.tsx).
    document.addEventListener("scroll", onScroll, {
      capture: true,
      passive: true,
    })
    window.addEventListener("resize", onScroll)
    return () => {
      cancelAnimationFrame(frame)
      document.removeEventListener("scroll", onScroll, { capture: true })
      window.removeEventListener("resize", onScroll)
    }
  }, [key])

  return activeId
}
