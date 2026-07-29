"use client";

import BuilderWorkspace from "@/components/builder/BuilderWorkspace";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { Pen } from "@/utils/icons";

export default function CaptionBuilderPage() {
  return (
    <PageShell
      maxWidth="full"
      className="!flex h-[calc(100vh-3.5rem)] !flex-col !overflow-hidden !p-3"
    >
      <PageHeader icon={Pen} title="Caption Builder" />
      <div className="mt-2 min-h-0 flex-1">
        <BuilderWorkspace />
      </div>
    </PageShell>
  );
}
