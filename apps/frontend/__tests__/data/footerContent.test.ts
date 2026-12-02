import {
  FOOTER_FALLBACK,
  fullYearsSince,
  toFooterContent,
} from "@/data/footerContent"

const at = (iso: string) => new Date(`${iso}T12:00:00Z`)

describe("fullYearsSince", () => {
  it("counts full years only", () => {
    expect(fullYearsSince("2020-06-15", at("2026-06-14"))).toBe(5)
    expect(fullYearsSince("2020-06-15", at("2026-06-15"))).toBe(6)
    expect(fullYearsSince("2020-06-15", at("2026-12-02"))).toBe(6)
  })

  it("never goes below zero for a future date", () => {
    expect(fullYearsSince("2030-01-01", at("2026-12-02"))).toBe(0)
  })

  it("rejects a malformed date", () => {
    expect(fullYearsSince("not-a-date", at("2026-12-02"))).toBeNull()
  })
})

describe("toFooterContent", () => {
  const now = at("2026-12-02")

  it("uses the Sanity fields", () => {
    expect(
      toFooterContent(
        { footer_sign_off: "  Built with care for ", career_start_date: "2018-03-01" },
        now
      )
    ).toEqual({ signOff: "Built with care for", years: 8 })
  })

  it("falls back field by field when the document is missing or partly filled", () => {
    const fallbackYears = fullYearsSince(FOOTER_FALLBACK.careerStartDate, now)

    expect(toFooterContent(null, now)).toEqual({
      signOff: FOOTER_FALLBACK.signOff,
      years: fallbackYears,
    })
    expect(toFooterContent({ footer_sign_off: "   " }, now).signOff).toBe(
      FOOTER_FALLBACK.signOff
    )
    expect(
      toFooterContent({ career_start_date: "bad" }, now).years
    ).toBe(fallbackYears)
  })

  it("keeps the shipped copy until Sanity is filled in", () => {
    expect(toFooterContent(null, now)).toEqual({
      signOff: "Crafted with love and optimism for over",
      years: 6,
    })
  })
})
