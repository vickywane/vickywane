/*
  Companies the articles were written for. Sanity's `company` documents only
  hold wide logo lockups, so the square icons in the design live in
  public/images/publishers. The order is the order of the hero ticker.
*/

export interface Publisher {
  id: string
  name: string
  /** Square icon in /public. Publishers without one stay out of the ticker. */
  icon?: string
  /** `host` or `host/path` prefixes of the article URLs they published. */
  urls: string[]
}

const icon = (file: string) => `/images/publishers/${file}.png`

export const publishers: Publisher[] = [
  {
    id: "smashing-magazine",
    name: "Smashing Magazine",
    icon: icon("smashing-magazine"),
    urls: ["smashingmagazine.com"],
  },
  {
    id: "logrocket",
    name: "LogRocket",
    icon: icon("logrocket"),
    urls: ["logrocket.com"],
  },
  {
    id: "digitalocean",
    name: "DigitalOcean",
    icon: icon("digitalocean"),
    urls: ["digitalocean.com"],
  },
  { id: "okta", name: "Okta", icon: icon("okta"), urls: ["okta.com"] },
  { id: "snyk", name: "Snyk", icon: icon("snyk"), urls: ["snyk.io"] },
  {
    id: "egghead",
    name: "egghead",
    icon: icon("egghead"),
    urls: ["egghead.io"],
  },
  {
    id: "adam-the-automator",
    name: "Adam the Automator",
    icon: icon("adam-the-automator"),
    urls: ["adamtheautomator.com"],
  },
  {
    id: "aws-community",
    name: "AWS Community",
    icon: icon("aws"),
    urls: ["community.aws"],
  },
  {
    id: "medusa",
    name: "Medusa Commerce",
    icon: icon("medusa"),
    // Written for Medusa, published on dev.to (same link as in Sanity).
    urls: [
      "medusajs.com",
      "dev.to/vickywane/building-a-svelte-storefront-using-medusa-commerce",
    ],
  },
  { id: "okteto", name: "Okteto", icon: icon("okteto"), urls: ["okteto.com"] },
  { id: "adeva", name: "Adeva", icon: icon("adeva"), urls: ["adevait.com"] },
  {
    id: "contentlab",
    name: "Contentlab",
    icon: icon("contentlab"),
    urls: ["contentlab.com", "contentlab.io"],
  },
  { id: "buttercms", name: "ButterCMS", urls: ["buttercms.com"] },
  { id: "suse", name: "SUSE", urls: ["suse.com"] },
]

const byId = new Map(publishers.map(publisher => [publisher.id, publisher]))

export const getPublisher = (id?: string) => (id ? byId.get(id) : undefined)

/** The publisher an article URL belongs to, by host (or host and path). */
export const findPublisher = (url?: string): Publisher | undefined => {
  if (!url || !URL.canParse(url)) return undefined

  const { hostname, pathname } = new URL(url)

  return publishers.find(({ urls }) =>
    urls.some(prefix => {
      const slash = prefix.indexOf("/")
      const host = slash === -1 ? prefix : prefix.slice(0, slash)
      const path = slash === -1 ? "" : prefix.slice(slash)

      return (
        (hostname === host || hostname.endsWith(`.${host}`)) &&
        pathname.startsWith(path)
      )
    }),
  )
}
