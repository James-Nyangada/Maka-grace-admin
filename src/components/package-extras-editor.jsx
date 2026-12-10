"use client"

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Plus, X, Table2, HelpCircle, Star } from "lucide-react"

export const emptyRate = () => ({ season: "mid", tier: "midrange", minPax: "2", maxPax: "2", priceUSD: "", priceKES: "" })
export const emptyFaq = () => ({ question: "", answer: "" })

/** Turn API data into form state */
export const extrasFromPackage = (data = {}) => ({
  rates: (data.rates || []).map(r => ({
    season: r.season || "all",
    tier: r.tier || "midrange",
    minPax: String(r.minPax ?? 1),
    maxPax: String(r.maxPax ?? r.minPax ?? 1),
    priceUSD: r.priceUSD ? String(r.priceUSD) : "",
    priceKES: r.priceKES ? String(r.priceKES) : "",
  })),
  faqs: (data.faqs || []).map(f => ({ question: f.question || "", answer: f.answer || "" })),
  isBestSeller: !!data.isBestSeller,
})

/** Turn form state into the API payload (drops empty rows) */
export const extrasToPayload = (extras) => ({
  rates: extras.rates
    .filter(r => Number(r.priceUSD) > 0 || Number(r.priceKES) > 0)
    .map(r => {
      const minPax = Math.max(1, Number(r.minPax) || 1)
      return {
        season: r.season,
        tier: r.tier,
        minPax,
        maxPax: Math.max(minPax, Number(r.maxPax) || minPax),
        priceUSD: Number(r.priceUSD) || undefined,
        priceKES: Number(r.priceKES) || undefined,
      }
    }),
  faqs: extras.faqs
    .filter(f => f.question.trim() && f.answer.trim())
    .map(f => ({ question: f.question.trim(), answer: f.answer.trim() })),
  isBestSeller: extras.isBestSeller,
})

const selectCls = "h-9 w-full rounded-md border-2 border-input bg-transparent px-2 text-sm focus:border-primary"

export function PackageExtrasEditor({ value, onChange }) {
  const setRate = (i, field, v) => onChange({ ...value, rates: value.rates.map((r, idx) => (idx === i ? { ...r, [field]: v } : r)) })
  const setFaq = (i, field, v) => onChange({ ...value, faqs: value.faqs.map((f, idx) => (idx === i ? { ...f, [field]: v } : f)) })

  return (
    <>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Table2 className="h-5 w-5 mr-2" />Rate Table (season × group size)</CardTitle>
          <CardDescription>
            Prices per person. These fill the price table on the package page and the instant estimate in the booking form.
            Seasons: Low = April–May, Mid = Jan–Mar, Jun, Nov–Dec, Peak = July–October. Use 99 as &quot;max people&quot; for &quot;and more&quot;.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.rates.length === 0 && <p className="text-sm text-muted-foreground">No rates yet. Without rates the website shows the lowest price from the Pricing card above.</p>}
          {value.rates.map((r, i) => (
            <div key={i} className="grid grid-cols-2 gap-2 rounded-lg border p-3 md:grid-cols-[1fr_1fr_80px_80px_1fr_1fr_auto] md:items-end">
              <div className="space-y-1">
                <Label htmlFor={`rate-season-${i}`}>Season</Label>
                <select id={`rate-season-${i}`} className={selectCls} value={r.season} onChange={e => setRate(i, "season", e.target.value)}>
                  <option value="low">Low</option><option value="mid">Mid</option><option value="peak">Peak</option><option value="all">All year</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor={`rate-tier-${i}`}>Budget</Label>
                <select id={`rate-tier-${i}`} className={selectCls} value={r.tier} onChange={e => setRate(i, "tier", e.target.value)}>
                  <option value="budget">Budget</option><option value="midrange">Mid-range</option><option value="luxury">Luxury</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor={`rate-min-${i}`}>Min people</Label>
                <Input id={`rate-min-${i}`} type="number" min="1" value={r.minPax} onChange={e => setRate(i, "minPax", e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`rate-max-${i}`}>Max people</Label>
                <Input id={`rate-max-${i}`} type="number" min="1" value={r.maxPax} onChange={e => setRate(i, "maxPax", e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`rate-usd-${i}`}>Non-resident (USD)</Label>
                <Input id={`rate-usd-${i}`} type="number" min="0" value={r.priceUSD} onChange={e => setRate(i, "priceUSD", e.target.value)} />
              </div>
              <div className="space-y-1">
                <Label htmlFor={`rate-kes-${i}`}>Resident (KES)</Label>
                <Input id={`rate-kes-${i}`} type="number" min="0" value={r.priceKES} onChange={e => setRate(i, "priceKES", e.target.value)} />
              </div>
              <Button type="button" variant="outline" size="icon" aria-label="Remove rate"
                onClick={() => onChange({ ...value, rates: value.rates.filter((_, idx) => idx !== i) })}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => onChange({ ...value, rates: [...value.rates, emptyRate()] })}>
            <Plus className="h-4 w-4 mr-2" />Add rate
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><HelpCircle className="h-5 w-5 mr-2" />Package FAQ</CardTitle>
          <CardDescription>2–5 short questions about this trip. Shown on the package page and sent to Google as FAQ data. Standard questions (what&apos;s included, payment, changes) are added automatically.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {value.faqs.map((f, i) => (
            <div key={i} className="space-y-2 rounded-lg border p-3">
              <div className="flex items-center gap-2">
                <Input aria-label={`Question ${i + 1}`} placeholder="Question" value={f.question} onChange={e => setFaq(i, "question", e.target.value)} />
                <Button type="button" variant="outline" size="icon" aria-label="Remove question"
                  onClick={() => onChange({ ...value, faqs: value.faqs.filter((_, idx) => idx !== i) })}>
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <Textarea aria-label={`Answer ${i + 1}`} placeholder="Answer" value={f.answer} onChange={e => setFaq(i, "answer", e.target.value)} />
            </div>
          ))}
          <Button type="button" variant="outline" onClick={() => onChange({ ...value, faqs: [...value.faqs, emptyFaq()] })}>
            <Plus className="h-4 w-4 mr-2" />Add question
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center"><Star className="h-5 w-5 mr-2" />Best seller</CardTitle>
          <CardDescription>Best sellers are listed first and suggested as related trips.</CardDescription>
        </CardHeader>
        <CardContent>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={value.isBestSeller} onChange={e => onChange({ ...value, isBestSeller: e.target.checked })} />
            Mark this package as a best seller
          </label>
        </CardContent>
      </Card>
    </>
  )
}
