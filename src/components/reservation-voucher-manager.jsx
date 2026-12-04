"use client";

import React, { useState, useEffect } from "react";
import axios from "axios";
import { format } from "date-fns";
import { Plus, Search, FileDown, Pencil, Loader2, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";

const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

const emptyDestination = () => ({ hotel: "", hotelName: "", checkIn: "", checkOut: "" });
const emptyAccommodation = () => ({ hotel: "", roomType: "", units: 1, nights: 1, foodPlan: "", meals: "" });
const emptyForm = () => ({
  bookingNames: "",
  residency: "Non-Residents",
  numberOfAdults: 1,
  teenagers: "",
  numberOfChildren: "",
  childrenDetails: "",
  whoToCharge: "Maka Grace Travel",
  voucherDate: format(new Date(), "yyyy-MM-dd"),
  createdByName: "",
  createdByEmail: "",
  destinations: [emptyDestination()],
  accommodations: [emptyAccommodation()],
  extras: "",
  transfers: "",
  specialInstructions: "",
});

const toInputDate = (d) => (d ? format(new Date(d), "yyyy-MM-dd") : "");
const fmtDate = (d) => (d ? format(new Date(d), "EEE, dd MMM-yyyy") : "");
const esc = (s) =>
  String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const orNone = (s) => (s && String(s).trim() ? esc(s) : "--None--");

export function ReservationVoucherManager({ Layout = React.Fragment }) {
  const [vouchers, setVouchers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [downloadingId, setDownloadingId] = useState(null);
  const [formData, setFormData] = useState(emptyForm());

  const fetchVouchers = async () => {
    setIsLoading(true);
    try {
      const res = await axios.get(`${API}/api/reservation-vouchers`, { withCredentials: true });
      setVouchers(res.data);
    } catch (error) {
      toast.error("Failed to fetch reservation vouchers");
      console.error(error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchVouchers();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const updateRow = (key, index, field, value) =>
    setFormData((prev) => ({
      ...prev,
      [key]: prev[key].map((row, i) => (i === index ? { ...row, [field]: value } : row)),
    }));

  const addRow = (key, factory) =>
    setFormData((prev) => ({ ...prev, [key]: [...prev[key], factory()] }));

  const removeRow = (key, index) =>
    setFormData((prev) => ({
      ...prev,
      [key]: prev[key].length > 1 ? prev[key].filter((_, i) => i !== index) : prev[key],
    }));

  const openCreate = () => {
    setEditingId(null);
    setFormData(emptyForm());
    setIsFormOpen(true);
  };

  const openEdit = (v) => {
    setEditingId(v._id);
    setFormData({
      ...emptyForm(),
      ...v,
      voucherDate: toInputDate(v.voucherDate),
      destinations: v.destinations.map((d) => ({
        ...d,
        checkIn: toInputDate(d.checkIn),
        checkOut: toInputDate(d.checkOut),
      })),
      accommodations: v.accommodations.map((a) => ({ ...a })),
    });
    setIsFormOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      const payload = {
        ...formData,
        numberOfAdults: Number(formData.numberOfAdults),
        accommodations: formData.accommodations.map((a) => ({
          ...a,
          units: Number(a.units),
          nights: Number(a.nights),
        })),
      };
      if (editingId) {
        await axios.put(`${API}/api/reservation-vouchers/${editingId}`, payload, { withCredentials: true });
        toast.success("Reservation voucher updated");
      } else {
        await axios.post(`${API}/api/reservation-vouchers`, payload, { withCredentials: true });
        toast.success("Reservation voucher created");
      }
      setIsFormOpen(false);
      fetchVouchers();
    } catch (error) {
      toast.error(error.response?.data?.error || "Failed to save voucher");
      console.error(error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Are you sure you want to delete this reservation voucher?")) return;
    try {
      await axios.delete(`${API}/api/reservation-vouchers/${id}`, { withCredentials: true });
      toast.success("Voucher deleted");
      fetchVouchers();
    } catch (error) {
      toast.error("Failed to delete voucher");
    }
  };

  const buildVoucherHtml = (v) => {
    const GREEN = "#1A4731";
    const GREEN_DARK = "#123323";
    const GOLD = "#E8C547";
    const CREAM = "#F5F0E8";
    const INK = "#2D2D2D";
    const MUTED = "#6b6b6b";
    const font = "font-family:'Quicksand',Arial,Helvetica,sans-serif;";

    const th = `padding:10px 12px;background:${GREEN};color:#fff;text-align:left;font-size:12px;font-weight:700;letter-spacing:1px;`;
    const td = `padding:11px 12px;font-size:14px;border-bottom:1px solid #e8e2d6;color:${INK};`;
    const bg = (i) => (i % 2 === 0 ? CREAM : "#fff");

    const infoRows = [
      ["Booking Names", orNone(v.bookingNames)],
      ["Residency", orNone(v.residency)],
      ["Number of Adults", esc(v.numberOfAdults)],
      ["Teenagers between 12 and 17", orNone(v.teenagers)],
      ["Number of Children below 12", orNone(v.numberOfChildren)],
      ["Details of children below 12", orNone(v.childrenDetails)],
      ["Who to charge", orNone(v.whoToCharge)],
      ["Voucher Dated", esc(format(new Date(v.voucherDate), "EEE, dd MMM yyyy"))],
      ["Created by (Name)", orNone(v.createdByName)],
      ["Created by (Email)", orNone(v.createdByEmail)],
    ]
      .map(
        ([k, val], i) => `<tr style="background:${bg(i)};">
          <td style="${td}font-weight:700;width:42%;color:${GREEN};">${k}</td><td style="${td}">${val}</td></tr>`
      )
      .join("");

    const heading = (title) => `
      <div data-block style="margin:30px 0 12px;display:flex;align-items:center;gap:10px;">
        <div style="width:6px;height:22px;background:${GOLD};border-radius:3px;"></div>
        <div style="font-size:17px;font-weight:700;letter-spacing:1.5px;color:${GREEN};">${title}</div>
      </div>`;

    const destinations = `<table style="width:100%;border-collapse:collapse;border:1px solid #e8e2d6;">
      <tr><th style="${th}">HOTEL</th><th style="${th}">HOTEL NAME</th><th style="${th}">CHECK-IN</th><th style="${th}">CHECK-OUT</th></tr>
      ${v.destinations
        .map(
          (d, i) => `<tr style="background:${bg(i)};">
        <td style="${td}">${esc(d.hotel)}</td><td style="${td}font-weight:600;">${esc(d.hotelName)}</td>
        <td style="${td}">${esc(fmtDate(d.checkIn))}</td><td style="${td}">${esc(fmtDate(d.checkOut))}</td></tr>`
        )
        .join("")}
    </table>`;

    const accommodations = `<table style="width:100%;border-collapse:collapse;border:1px solid #e8e2d6;">
      <tr><th style="${th}">HOTEL</th><th style="${th}">ROOM TYPE</th><th style="${th}">UNITS</th><th style="${th}">NIGHTS</th><th style="${th}">FOOD PLAN</th><th style="${th}">MEALS</th></tr>
      ${v.accommodations
        .map(
          (a, i) => `<tr style="background:${bg(i)};">
        <td style="${td}">${esc(a.hotel)}</td><td style="${td}">${esc(a.roomType)}</td>
        <td style="${td}">${esc(a.units)}</td><td style="${td}">${esc(a.nights)}</td>
        <td style="${td}">${a.foodPlan ? esc(a.foodPlan) : "-"}</td><td style="${td}">${a.meals ? esc(a.meals) : "-"}</td></tr>`
        )
        .join("")}
    </table>`;

    const note = (label, val) => `
      <div data-block style="margin-bottom:10px;padding:12px 14px;background:${CREAM};border-left:4px solid ${GOLD};border-radius:4px;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1px;color:${GREEN};text-transform:uppercase;">${label}</div>
        <div style="font-size:14px;color:${INK};margin-top:3px;min-height:18px;white-space:pre-wrap;">${val && String(val).trim() ? esc(val) : "-"}</div>
      </div>`;

    return `
      <div id="v-capture" style="${font}width:794px;box-sizing:border-box;padding:36px 44px 24px;background:#fff;color:${INK};">
        <div data-block style="display:flex;align-items:center;gap:24px;padding-bottom:18px;border-bottom:3px solid ${GREEN};">
          <img src="/logo-maka.png" alt="Maka Grace Travel" style="height:120px;width:120px;object-fit:contain;" />
          <div style="flex:1;">
            <div style="font-size:26px;font-weight:700;color:${GREEN};line-height:1.15;">MAKA GRACE TOURS AND TRAVEL</div>
            <div style="font-family:'Grand Hotel',Georgia,serif;font-size:22px;color:#a8861a;margin:2px 0 8px;">Travel with Grace | Discover the Extra Ordinary</div>
            <div style="font-size:13px;color:${MUTED};line-height:1.6;">Nairobi, Kenya<br/>+254 705 794 254 &nbsp;·&nbsp; info@makagracetravel.co.ke</div>
          </div>
        </div>
        <div data-block style="display:flex;justify-content:space-between;align-items:flex-end;margin-top:26px;">
          <div>
            <div style="font-size:12px;font-weight:700;letter-spacing:3px;color:${MUTED};">RESERVATIONS DEPARTMENT</div>
            <div style="font-size:30px;font-weight:700;color:${GREEN_DARK};margin-top:2px;">Reservation Voucher</div>
          </div>
          <div style="text-align:right;">
            <div style="display:inline-block;padding:5px 16px;border:2px solid ${GREEN};border-radius:999px;color:${GREEN};font-size:12px;font-weight:700;letter-spacing:3px;">PLEASE RESERVE</div>
            <div style="font-size:13px;color:${MUTED};margin-top:8px;">Voucher No.</div>
            <div style="font-size:20px;font-weight:700;color:${GREEN_DARK};">#${esc(v.voucherNumber)}</div>
          </div>
        </div>
        ${heading("VOUCHER INFORMATION")}
        <table style="width:100%;border-collapse:collapse;border:1px solid #e8e2d6;border-top:3px solid ${GREEN};">${infoRows}</table>
        ${heading("DESTINATIONS")}
        ${destinations}
        ${heading("ACCOMMODATIONS")}
        ${accommodations}
        <div style="margin-top:30px;">
          ${note("Extras", v.extras)}
          ${note("Transfers", v.transfers)}
          ${note("Special Instructions", v.specialInstructions)}
        </div>
      </div>`;
  };

  const downloadPDF = async (v) => {
    setDownloadingId(v._id);
    let iframe;
    try {
      const html2canvas = (await import("html2canvas")).default;
      const jsPDF = (await import("jspdf")).default;

      iframe = document.createElement("iframe");
      iframe.style.cssText = "position:absolute;width:794px;height:1200px;top:-9999px;left:-9999px;";
      document.body.appendChild(iframe);

      const doc = iframe.contentWindow.document;
      doc.open();
      doc.write(`<!DOCTYPE html><html><head><base href="${window.location.origin}/" />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link href="https://fonts.googleapis.com/css2?family=Quicksand:wght@400;500;600;700&family=Grand+Hotel&display=swap" rel="stylesheet" />
        <style>body{margin:0;background:#fff;}</style></head><body>${buildVoucherHtml(v)}</body></html>`);
      doc.close();

      // Wait for the logo and website fonts (falls back gracefully if offline)
      const img = doc.querySelector("img");
      if (img && !img.complete) {
        await new Promise((resolve) => {
          img.onload = resolve;
          img.onerror = resolve;
        });
      }
      try {
        await Promise.race([
          Promise.all([
            doc.fonts.load("700 16px Quicksand"),
            doc.fonts.load("400 16px Quicksand"),
            doc.fonts.load("400 16px 'Grand Hotel'"),
          ]).then(() => doc.fonts.ready),
          new Promise((resolve) => setTimeout(resolve, 4000)),
        ]);
      } catch {}
      await new Promise((resolve) => setTimeout(resolve, 200));

      const root = doc.getElementById("v-capture");
      const SCALE = 2;
      // Draw onto a canvas owned by the iframe document so text is painted with the
      // same web fonts it was laid out with (a canvas from the main page resolves
      // font names against the app's fonts, which causes overlapping/missing spaces).
      const target = doc.createElement("canvas");
      target.width = Math.ceil(root.offsetWidth * SCALE);
      target.height = Math.ceil(root.offsetHeight * SCALE);
      const canvas = await html2canvas(root, { canvas: target, scale: SCALE, useCORS: true, logging: false });

      // Page geometry (CSS px, 794px wide = A4 width)
      const pdf = new jsPDF("p", "mm", "a4");
      const pageW = pdf.internal.pageSize.getWidth();
      const pageH = pdf.internal.pageSize.getHeight();
      const mmPerPx = pageW / 794;
      const topMargin = 14; // mm reserved above content on pages 2+ (running header)
      const bottomMargin = 16; // mm reserved for footer
      // px of content per page: page 1 starts at the top edge, later pages leave room for the running header
      const usableH = (page) => (pageH - (page === 0 ? 0 : topMargin) - bottomMargin) / mmPerPx;

      // Candidate break points: bottom of each block and each table row
      const rootTop = root.getBoundingClientRect().top;
      const bottoms = [...root.querySelectorAll("[data-block], tr")]
        .map((el) => el.getBoundingClientRect().bottom - rootTop)
        .sort((x, y) => x - y);
      const totalH = root.getBoundingClientRect().height;

      const slices = [];
      let start = 0;
      while (start < totalH - 1) {
        let end = start + usableH(slices.length);
        if (end >= totalH) {
          end = totalH;
        } else {
          const fit = bottoms.filter((b) => b > start + 40 && b <= end);
          if (fit.length) end = fit[fit.length - 1];
        }
        slices.push([start, end]);
        start = end;
      }

      const totalPages = slices.length;
      slices.forEach(([y0, y1], i) => {
        if (i > 0) pdf.addPage();
        const sliceCanvas = document.createElement("canvas");
        sliceCanvas.width = canvas.width;
        sliceCanvas.height = Math.round((y1 - y0) * SCALE);
        const ctx = sliceCanvas.getContext("2d");
        ctx.fillStyle = "#fff"; // JPEG has no alpha: keep background white
        ctx.fillRect(0, 0, sliceCanvas.width, sliceCanvas.height);
        ctx.drawImage(canvas, 0, Math.round(y0 * SCALE), canvas.width, sliceCanvas.height, 0, 0, canvas.width, sliceCanvas.height);
        pdf.addImage(
          sliceCanvas.toDataURL("image/jpeg", 0.92),
          "JPEG",
          0,
          i === 0 ? 0 : topMargin,
          pageW,
          (y1 - y0) * mmPerPx
        );

        if (i > 0) {
          pdf.setFontSize(8);
          pdf.setTextColor(26, 71, 49);
          pdf.text(`Maka Grace Tours and Travel  |  Reservation Voucher #${v.voucherNumber}`, 14, 9);
        }
        pdf.setDrawColor(232, 197, 71);
        pdf.setLineWidth(0.5);
        pdf.line(14, pageH - 13, pageW - 14, pageH - 13);
        pdf.setFontSize(8);
        pdf.setTextColor(107, 107, 107);
        pdf.text("Maka Grace Tours and Travel  |  Official Document  |  www.makagracetravel.co.ke  |  info@makagracetravel.co.ke", pageW / 2, pageH - 8, { align: "center" });
        pdf.text(`Page ${i + 1} of ${totalPages}`, pageW - 14, pageH - 8, { align: "right" });
      });

      pdf.save(`Reservation_Voucher_${v.voucherNumber}.pdf`);
      toast.success("PDF downloaded");
    } catch (error) {
      console.error("PDF generation failed:", error);
      toast.error("Failed to generate PDF");
    } finally {
      if (iframe) document.body.removeChild(iframe);
      setDownloadingId(null);
    }
  };

  const term = searchTerm.toLowerCase();
  const filtered = vouchers.filter(
    (v) =>
      v.voucherNumber?.toLowerCase().includes(term) ||
      v.bookingNames?.toLowerCase().includes(term) ||
      v.destinations?.some((d) => d.hotelName?.toLowerCase().includes(term))
  );

  return (
    <Layout>
      <div className="p-6 space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Reservation Vouchers</h1>
            <p className="text-muted-foreground">Create, edit and download reservation vouchers for hotels and lodges.</p>
          </div>
          <Button onClick={openCreate} className="gap-2">
            <Plus className="h-4 w-4" /> Create Reservation Voucher
          </Button>
        </div>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle>All Reservation Vouchers</CardTitle>
            <div className="relative w-64">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by number, guest, or hotel..."
                className="pl-8"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </CardHeader>
          <CardContent>
            <div className="rounded-md border">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Voucher No.</TableHead>
                    <TableHead>Booking Names</TableHead>
                    <TableHead>Hotel</TableHead>
                    <TableHead>Check-in</TableHead>
                    <TableHead>Voucher Date</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {isLoading ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10">
                        <Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" />
                      </TableCell>
                    </TableRow>
                  ) : filtered.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={6} className="text-center py-10 text-muted-foreground">
                        No reservation vouchers found.
                      </TableCell>
                    </TableRow>
                  ) : (
                    filtered.map((v) => (
                      <TableRow key={v._id}>
                        <TableCell className="font-medium">#{v.voucherNumber}</TableCell>
                        <TableCell>{v.bookingNames}</TableCell>
                        <TableCell>{v.destinations?.[0]?.hotelName}</TableCell>
                        <TableCell>{v.destinations?.[0] && fmtDate(v.destinations[0].checkIn)}</TableCell>
                        <TableCell>{format(new Date(v.voucherDate), "dd MMM yyyy")}</TableCell>
                        <TableCell className="text-right space-x-2">
                          <Button variant="outline" size="sm" onClick={() => openEdit(v)}>
                            <Pencil className="h-4 w-4 mr-1" /> Edit
                          </Button>
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700 text-white"
                            disabled={downloadingId === v._id}
                            onClick={() => downloadPDF(v)}
                          >
                            {downloadingId === v._id ? (
                              <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                            ) : (
                              <FileDown className="h-4 w-4 mr-1" />
                            )}
                            Download
                          </Button>
                          <Button variant="destructive" size="sm" onClick={() => handleDelete(v._id)}>
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </CardContent>
        </Card>

        <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
          <DialogContent className="sm:max-w-3xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingId ? "Edit Reservation Voucher" : "Create Reservation Voucher"}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-6 py-2">
              <section className="space-y-3">
                <h3 className="font-semibold text-emerald-700">Voucher Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <Field label="Booking Names *">
                    <Input required name="bookingNames" value={formData.bookingNames} onChange={handleChange} />
                  </Field>
                  <Field label="Residency">
                    <Input name="residency" placeholder="Non-Residents" value={formData.residency} onChange={handleChange} />
                  </Field>
                  <Field label="Number of Adults *">
                    <Input required type="number" min="0" name="numberOfAdults" value={formData.numberOfAdults} onChange={handleChange} />
                  </Field>
                  <Field label="Teenagers between 12 and 17">
                    <Input name="teenagers" value={formData.teenagers} onChange={handleChange} />
                  </Field>
                  <Field label="Number of Children below 12">
                    <Input name="numberOfChildren" value={formData.numberOfChildren} onChange={handleChange} />
                  </Field>
                  <Field label="Details of children below 12">
                    <Input name="childrenDetails" value={formData.childrenDetails} onChange={handleChange} />
                  </Field>
                  <Field label="Who to charge">
                    <Input name="whoToCharge" value={formData.whoToCharge} onChange={handleChange} />
                  </Field>
                  <Field label="Voucher Dated *">
                    <Input required type="date" name="voucherDate" value={formData.voucherDate} onChange={handleChange} />
                  </Field>
                  <Field label="Created by, Name">
                    <Input name="createdByName" value={formData.createdByName} onChange={handleChange} />
                  </Field>
                  <Field label="Created by, Email">
                    <Input type="email" name="createdByEmail" value={formData.createdByEmail} onChange={handleChange} />
                  </Field>
                </div>
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-emerald-700">Destinations</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => addRow("destinations", emptyDestination)}>
                    <Plus className="h-4 w-4 mr-1" /> Add destination
                  </Button>
                </div>
                {formData.destinations.map((d, i) => (
                  <div key={i} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Destination {i + 1}</span>
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={formData.destinations.length === 1} onClick={() => removeRow("destinations", i)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Hotel *">
                        <Input required value={d.hotel} onChange={(e) => updateRow("destinations", i, "hotel", e.target.value)} />
                      </Field>
                      <Field label="Hotel Name *">
                        <Input required value={d.hotelName} onChange={(e) => updateRow("destinations", i, "hotelName", e.target.value)} />
                      </Field>
                      <Field label="Check-in *">
                        <Input required type="date" value={d.checkIn} onChange={(e) => updateRow("destinations", i, "checkIn", e.target.value)} />
                      </Field>
                      <Field label="Check-out *">
                        <Input required type="date" value={d.checkOut} onChange={(e) => updateRow("destinations", i, "checkOut", e.target.value)} />
                      </Field>
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-emerald-700">Accommodations</h3>
                  <Button type="button" variant="outline" size="sm" onClick={() => addRow("accommodations", emptyAccommodation)}>
                    <Plus className="h-4 w-4 mr-1" /> Add accommodation
                  </Button>
                </div>
                {formData.accommodations.map((a, i) => (
                  <div key={i} className="rounded-lg border p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-muted-foreground">Accommodation {i + 1}</span>
                      <Button type="button" variant="ghost" size="icon" className="h-8 w-8" disabled={formData.accommodations.length === 1} onClick={() => removeRow("accommodations", i)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <Field label="Hotel *">
                        <Input required value={a.hotel} onChange={(e) => updateRow("accommodations", i, "hotel", e.target.value)} />
                      </Field>
                      <Field label="Room Type *">
                        <Input required placeholder="e.g. Double" value={a.roomType} onChange={(e) => updateRow("accommodations", i, "roomType", e.target.value)} />
                      </Field>
                      <Field label="Units *">
                        <Input required type="number" min="1" value={a.units} onChange={(e) => updateRow("accommodations", i, "units", e.target.value)} />
                      </Field>
                      <Field label="Nights *">
                        <Input required type="number" min="1" value={a.nights} onChange={(e) => updateRow("accommodations", i, "nights", e.target.value)} />
                      </Field>
                      <Field label="Food Plan">
                        <Input placeholder="e.g. FB" value={a.foodPlan} onChange={(e) => updateRow("accommodations", i, "foodPlan", e.target.value)} />
                      </Field>
                      <Field label="Meals">
                        <Input value={a.meals} onChange={(e) => updateRow("accommodations", i, "meals", e.target.value)} />
                      </Field>
                    </div>
                  </div>
                ))}
              </section>

              <section className="space-y-3">
                <Field label="Extras">
                  <Input name="extras" value={formData.extras} onChange={handleChange} />
                </Field>
                <Field label="Transfers">
                  <Input name="transfers" value={formData.transfers} onChange={handleChange} />
                </Field>
                <Field label="Special Instructions">
                  <Textarea name="specialInstructions" rows={3} value={formData.specialInstructions} onChange={handleChange} />
                </Field>
              </section>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={() => setIsFormOpen(false)}>Cancel</Button>
                <Button type="submit" disabled={isSaving}>
                  {isSaving && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                  {editingId ? "Save Changes" : "Save Voucher"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </Layout>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-2 min-w-0">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
