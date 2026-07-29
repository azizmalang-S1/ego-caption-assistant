"use client";

import { Film } from "@/utils/icons";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import ClipExportWorkspace from "@/components/clip-export/ClipExportWorkspace";

export default function ClipExportPage() {
  return (
    <PageShell
      maxWidth="full"
      className="!flex h-[calc(100vh-3.5rem)] !flex-col !overflow-hidden !p-3"
    >
      <PageHeader icon={Film} title="Clip Export Pro" />
      <div className="mt-2 min-h-0 flex-1">
        <ClipExportWorkspace />
      </div>
    </PageShell>
  );
}
