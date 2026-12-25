import React from "react"
import { IconType } from "react-icons"
import { FaAws } from "react-icons/fa"
import {
  SiChromewebstore,
  SiCloudflareworkers,
  SiExpo,
  SiFastify,
  SiFigma,
  SiFirebase,
  SiGooglechrome,
  SiGooglegemini,
  SiJavascript,
  SiLeaflet,
  SiMaplibre,
  SiMedusa,
  SiNextdotjs,
  SiReact,
  SiRedis,
  SiSqlite,
  SiSupabase,
  SiSwift,
  SiTailwindcss,
  SiTypescript,
  SiVite,
  SiZod,
} from "react-icons/si"

/**
 * Logos by the tool's name in Sanity, in the brand's own colour. The first
 * match wins. A tool without one shows its name only.
 */
const LOGOS: Array<[RegExp, IconType, string]> = [
  [/typescript/i, SiTypescript, "#3178c6"],
  [/javascript/i, SiJavascript, "#b8a200"],
  [/next\.?js/i, SiNextdotjs, "#000000"],
  [/tailwind/i, SiTailwindcss, "#06b6d4"],
  [/^react\b/i, SiReact, "#149eca"],
  [/\bvite\b/i, SiVite, "#646cff"],
  [/chrome extension/i, SiChromewebstore, "#4285f4"],
  [/chrome/i, SiGooglechrome, "#4285f4"],
  [/gemini/i, SiGooglegemini, "#4285f4"],
  [/firebase/i, SiFirebase, "#dd2c00"],
  [/supabase/i, SiSupabase, "#3fcf8e"],
  [/cloudflare/i, SiCloudflareworkers, "#f38020"],
  [/figma/i, SiFigma, "#f24e1e"],
  [/fastify/i, SiFastify, "#000000"],
  [/leaflet/i, SiLeaflet, "#199900"],
  [/maplibre/i, SiMaplibre, "#396cb2"],
  [/sqlite/i, SiSqlite, "#003b57"],
  [/swift/i, SiSwift, "#f05138"],
  [/^expo\b/i, SiExpo, "#000020"],
  [/^zod\b/i, SiZod, "#408aff"],
  [/medusa/i, SiMedusa, "#000000"],
  [/redis/i, SiRedis, "#ff4438"],
  [/^(?:aws|amazon)\b/i, FaAws, "#131112"],
]

/** The project's tools. One line when they fit, two columns on phones. */
const BuiltWith = ({ tools }: { tools: string[] }) => (
  <div className="mt-6 flex flex-col gap-3.5 lg:mt-8 lg:flex-row lg:gap-8">
    <p
      id="built-with"
      className="shrink-0 font-display text-[14px] leading-5 font-medium text-body"
    >
      Built with:
    </p>
    <ul
      aria-labelledby="built-with"
      className="grid grid-cols-2 gap-x-4 gap-y-3.5 lg:flex lg:flex-wrap lg:gap-x-11"
    >
      {tools.map(tool => {
        const [, Logo, color] = LOGOS.find(([name]) => name.test(tool)) ?? []
        return (
          <li
            key={tool}
            className="flex min-w-0 items-start gap-2.5 font-display text-[15px] leading-5 font-medium text-ink"
          >
            {Logo && (
              <Logo aria-hidden color={color} className="size-5 shrink-0" />
            )}
            <span className="min-w-0 wrap-anywhere">{tool}</span>
          </li>
        )
      })}
    </ul>
  </div>
)

export default BuiltWith
