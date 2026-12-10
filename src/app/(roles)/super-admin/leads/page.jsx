"use client"

import { useEffect, useState, useCallback } from "react"
import { toast } from "sonner"
import { Loader2, Trash2, MessageCircle, Mail } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { api } from "@/lib/api"

const STEP_NAMES = { 1: "Trip & month", 2: "Travellers", 3: "Budget", 4: "Estimate", 5: "Details" }
const FILTERS = [
  { key: "contact", label: "Unfinished with contact", params: { completed: "false", withContact: "true" } },
  { key: "open", label: "All unfinished", params: { completed: "false" } },
  { key: "done", label: "Sent (became a booking)", params: { completed: "true" } },
]

const monthLabel = (v) => {
  if (!v) return "—"
  if (v === "flexible") return "Flexible"
  const [y, m] = v.split("-").map(Number)
  return new Date(y, m - 1, 1).toLocaleDateString("en-GB", { month: "short", year: "numeric" })
}

export default function LeadsPage() {
  const [filter, setFilter] = useState(FILTERS[0])
  const [leads, setLeads] = useState([])
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const data = await api.leads.getAll({ ...filter.params, limit: 100 })
      setLeads(data.leads || [])
    } catch (err) {
      toast.error(err.message || "Failed to load leads")
    } finally {
      setLoading(false)
    }
  }, [filter])

  useEffect(() => { load() }, [load])

  const remove = async (id) => {
    if (!window.confirm("Delete this lead?")) return
    try {
      await api.leads.delete(id)
      setLeads(l => l.filter(x => x._id !== id))
    } catch (err) {
      toast.error(err.message || "Failed to delete")
    }
  }

  return (
    <DashboardLayout>
      <div className="space-y-6 p-4">
        <div>
          <h1 className="text-3xl font-bold">Quote Leads</h1>
          <p className="text-muted-foreground">
            Quotes visitors started on the website. Contact details are saved even when they never pressed &quot;Send&quot; — follow them up.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {FILTERS.map(f => (
            <Button key={f.key} variant={f.key === filter.key ? "default" : "outline"} onClick={() => setFilter(f)}>{f.label}</Button>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>{filter.label}</CardTitle>
            <CardDescription>{leads.length} lead{leads.length === 1 ? "" : "s"}, newest first</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p className="flex items-center gap-2 text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>
            ) : leads.length === 0 ? (
              <p className="text-muted-foreground">No leads here yet.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b text-left text-muted-foreground">
                      <th className="p-2">Updated</th>
                      <th className="p-2">Contact</th>
                      <th className="p-2">Trip</th>
                      <th className="p-2">When</th>
                      <th className="p-2">Group</th>
                      <th className="p-2">Estimate shown</th>
                      <th className="p-2">Reached</th>
                      <th className="p-2"><span className="sr-only">Actions</span></th>
                    </tr>
                  </thead>
                  <tbody>
                    {leads.map(l => {
                      const digits = (l.phone || "").replace(/[^0-9]/g, "")
                      return (
                        <tr key={l._id} className="border-b align-top">
                          <td className="p-2 whitespace-nowrap">{new Date(l.updatedAt).toLocaleString("en-GB", { dateStyle: "medium", timeStyle: "short" })}</td>
                          <td className="p-2">
                            <div className="font-medium">{l.fullName || "—"}</div>
                            {l.email && <a className="flex items-center gap-1 text-primary hover:underline" href={`mailto:${l.email}`}><Mail className="h-3 w-3" />{l.email}</a>}
                            {digits && <a className="flex items-center gap-1 text-green-700 hover:underline" href={`https://wa.me/${digits}`} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-3 w-3" />{l.phone}</a>}
                          </td>
                          <td className="p-2">{l.packageName || "—"}</td>
                          <td className="p-2 whitespace-nowrap">{monthLabel(l.travelMonth)}</td>
                          <td className="p-2 whitespace-nowrap">
                            {l.adults || 0} ad.{l.children ? `, ${l.children} ch.` : ""}
                            <div className="text-xs text-muted-foreground">{l.residency || ""} {l.accommodationPref ? `· ${l.accommodationPref}` : ""}</div>
                          </td>
                          <td className="p-2">{l.estimateText || "—"}</td>
                          <td className="p-2">
                            {l.completed ? <Badge>Sent</Badge> : <Badge variant="outline">Step {l.lastStep}: {STEP_NAMES[l.lastStep] || ""}</Badge>}
                          </td>
                          <td className="p-2">
                            <Button variant="ghost" size="icon" aria-label="Delete lead" onClick={() => remove(l._id)}><Trash2 className="h-4 w-4" /></Button>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
