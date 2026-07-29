"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createProject } from "@/utils/projectStorage";
import type { AnnotationType } from "@/types/project";
import PageHeader from "@/components/PageHeader";
import PageShell from "@/components/PageShell";
import { PlusCircle } from "@/utils/icons";

const ANNOTATION_TYPES: AnnotationType[] = [
  "Image Annotation",
  "Video Annotation",
  "3D LiDAR Annotation",
  "Text Annotation",
];

export default function CreateProjectPage() {
  const router = useRouter();

  const [projectName, setProjectName] = useState("");
  const [type, setType] = useState<AnnotationType>("Image Annotation");
  const [instructions, setInstructions] = useState("");
  const [classes, setClasses] = useState("");
  const [error, setError] = useState("");

  function handleCreateProject() {
    if (!projectName.trim()) {
      setError("Project name is required.");
      return;
    }

    createProject({
      name: projectName.trim(),
      type,
      instructions,
      classes: classes
        .split(",")
        .map((c) => c.trim())
        .filter(Boolean),
    });

    router.push("/projects");
  }

  return (
    <PageShell maxWidth="4xl">
      <PageHeader
        icon={PlusCircle}
        title="Create New Project"
        description="Create an AI training data annotation project."
      />

        <div className="mt-2 space-y-6">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <label className="text-sm text-zinc-300">Project Name</label>

            <input
              value={projectName}
              onChange={(e) => {
                setProjectName(e.target.value);
                if (error) setError("");
              }}
              placeholder="Example: Autonomous Vehicle Dataset"
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-white outline-none focus:border-emerald-500"
            />

            {error && (
              <p className="mt-2 text-sm text-red-400">{error}</p>
            )}
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <label className="text-sm text-zinc-300">Annotation Type</label>

            <select
              value={type}
              onChange={(e) => setType(e.target.value as AnnotationType)}
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-white"
            >
              {ANNOTATION_TYPES.map((t) => (
                <option key={t}>{t}</option>
              ))}
            </select>
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <label className="text-sm text-zinc-300">Instructions</label>

            <textarea
              value={instructions}
              onChange={(e) => setInstructions(e.target.value)}
              placeholder="Upload or paste project instructions..."
              className="mt-2 h-40 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <label className="text-sm text-zinc-300">Classes / Labels</label>

            <input
              value={classes}
              onChange={(e) => setClasses(e.target.value)}
              placeholder="Example: Car, Person, Truck"
              className="mt-2 w-full rounded-xl border border-zinc-700 bg-zinc-950 p-3 text-white outline-none focus:border-emerald-500"
            />
          </div>

          <button
            onClick={handleCreateProject}
            className="w-full rounded-xl bg-emerald-600 py-3 font-semibold text-white hover:bg-emerald-700"
          >
            Create Project
          </button>
        </div>
    </PageShell>
  );
}
