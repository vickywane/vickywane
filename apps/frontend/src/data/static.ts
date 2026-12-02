export const navigation_links = [
  {
    id: "about",
    name: "About",
    to: "/#travel-insight",
  },
  {
    id: "work",
    name: "Work",
    to: "#work-reviews",
  },
  {
    id: "technical-articles",
    name: "Technical Articles",
    to: "/blog",
  },
  {
    id: "engagements",
    name: "Engagements",
    to: "#engagements",
  },
]

export const social_links = {
  github: "https://github.com/vickywane",
  linkedin: "https://www.linkedin.com/in/victory-nwani",
  // "Get in touch" button in the header
  contact: "https://www.linkedin.com/in/victory-nwani",
}

// Home hero navigation. About is the hero itself (`target` is its id on the
// home page); every other link opens its own page. Sections without a page
// (Experience, Talks) stay out of the list until they have one.
export const hero_section_links: HeroNavLink[] = [
  { label: "About", target: "about", href: "/#about" },
  { label: "Projects", href: "/projects" },
  { label: "Writing", href: "/blog" },
]

export interface HeroNavLink {
  label: string
  href: string
  /** Set for an in-page link: the id of the element to scroll to on Home. */
  target?: string
}
