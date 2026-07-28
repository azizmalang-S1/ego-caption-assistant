"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { getProjectById, deleteProject } from "@/utils/projectStorage";
import type { Project } from "@/types/project";

export default function ProjectDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const [project, setProject] = useState<Project | null | undefined>(
    undefined
  );

  useEffect(() => {
    setProject(getProjectById(params.id));
  }, [params.id]);

  function handleDelete() {
    if (!project) return;
    deleteProject(project.id);
    router.push("/projects");
  }

  if (project === undefined) {
    return null;
  }

  if (project === null) {
    return (
      <main className="min-h-screen bg-zinc-950 p-8">
        <div className="mx-auto max-w-4xl text-center">
          <p className="text-4xl">🔍</p>
          <p className="mt-4 text-lg font-semibold text-white">
            Project not found
          </p>
          <Link
            href="/projects"
            className="mt-6 inline-block rounded-xl border border-zinc-700 px-4 py-2 text-white hover:bg-zinc-800"
          >
            Back to Projects
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-zinc-950 p-8">
      <div className="mx-auto max-w-4xl">
        <Link href="/projects" className="text-sm text-zinc-400 hover:text-white">
          ← Back to Projects
        </Link>

        <div className="mt-4 flex items-start justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white">{project.name}</h1>
            <p className="mt-2 text-emerald-400">{project.type}</p>
          </div>

          <button
            onClick={handleDelete}
            className="rounded-xl border border-red-900 px-4 py-2 text-red-400 hover:bg-red-950/40"
          >
            Delete Project
          </button>
        </div>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <p className="text-sm text-zinc-400">Status</p>
            <p className="mt-2 text-xl font-bold text-white">
              {project.status}
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <p className="text-sm text-zinc-400">Dataset</p>
            <p className="mt-2 text-xl font-bold text-white">
              {project.itemCount} items
            </p>
          </div>
          <div className="rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
            <p className="text-sm text-zinc-400">Created</p>
            <p className="mt-2 text-xl font-bold text-white">
              {new Date(project.createdAt).toLocaleDateString()}
            </p>
          </div>
        </div>

        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
          <p className="text-sm text-zinc-400">Classes / Labels</p>
          <p className="mt-2 text-white">
            {project.classes.length > 0
              ? project.classes.join(", ")
              : "No classes defined yet."}
          </p>
        </div>

        <div className="mt-6 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-6">
          <p className="text-sm text-zinc-400">Instructions</p>
          <p className="mt-2 whitespace-pre-wrap text-white">
            {project.instructions || "No instructions provided yet."}
          </p>
        </div>
      </div>
    </main>
  );
}
