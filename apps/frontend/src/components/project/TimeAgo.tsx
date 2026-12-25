"use client"

import React, { useSyncExternalStore } from "react"

const UNITS: Array<[string, number]> = [
  ["y", 365 * 24 * 60],
  ["mo", 30 * 24 * 60],
  ["w", 7 * 24 * 60],
  ["d", 24 * 60],
  ["h", 60],
  ["min", 1],
]

/** "5d ago", "just now". */
export const timeAgo = (date: string, now: number) => {
  const minutes = (now - new Date(date).getTime()) / 60000
  const unit = UNITS.find(([, size]) => minutes >= size)
  if (!unit) return "just now"
  const [name, size] = unit
  const count = Math.floor(minutes / size)
  return name === "min" ? `${count} min ago` : `${count}${name} ago`
}

const subscribe = () => () => {}

/**
 * How long ago something was, for the reader. The page may have been made hours
 * before, so the server only gives the date.
 */
const TimeAgo = ({ date }: { date: string }) => {
  const text = useSyncExternalStore(
    subscribe,
    // Steps of a minute, so it reads the same between renders.
    () => timeAgo(date, Math.floor(Date.now() / 60000) * 60000),
    () => date.slice(0, 10),
  )
  return <time dateTime={date}>{text}</time>
}

export default TimeAgo
