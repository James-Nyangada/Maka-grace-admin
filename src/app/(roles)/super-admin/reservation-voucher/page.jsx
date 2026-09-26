"use client";

import { DashboardLayout } from "@/components/dashboard-layout";
import { ReservationVoucherManager } from "@/components/reservation-voucher-manager";

export default function ReservationVoucherPage() {
  return <ReservationVoucherManager Layout={DashboardLayout} />;
}
