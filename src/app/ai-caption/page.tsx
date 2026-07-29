"use client";

import { Bot } from "@/utils/icons";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import AICaptionWorkspace from "@/components/ai-caption/AICaptionWorkspace";

export default function AICaptionPage() {
  return (
    <PageShell maxWidth="7xl">
      <PageHeader
        icon={Bot}
        title="AI Caption Generator"
        description="Upload a frame, detect objects, and generate EGO captions."
      />
      <AICaptionWorkspace />
    </PageShell>
  );
}
