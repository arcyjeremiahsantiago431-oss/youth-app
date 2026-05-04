import type { ReactNode } from "react";
import { MinistryEventsProvider } from "@/context/ministry-events-context";

export default function DashboardLayout({ children }: { children: ReactNode }) {
  return <MinistryEventsProvider>{children}</MinistryEventsProvider>;
}
