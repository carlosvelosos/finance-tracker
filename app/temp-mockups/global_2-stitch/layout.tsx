"use client";

import { TableSelectionProvider } from "@/context/TableSelectionContext";

export default function Global2StitchLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <TableSelectionProvider storageKey="global2_stitch_selected_tables">
      {children}
    </TableSelectionProvider>
  );
}
