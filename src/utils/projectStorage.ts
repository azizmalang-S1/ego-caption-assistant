import { loadData, saveData } from "./storage";
import type { Project } from "@/types/project";

const PROJECTS_KEY = "porman_projects";

export function getProjects(): Project[] {
  const data = loadData(PROJECTS_KEY);
  return Array.isArray(data) ? data : [];
}

export function getProjectById(id: string): Project | null {
  const projects = getProjects();
  return projects.find((p) => p.id === id) ?? null;
}

export function createProject(
  input: Omit<Project, "id" | "createdAt" | "itemCount" | "status">
): Project {
  const projects = getProjects();

  const newProject: Project = {
    ...input,
    id: `proj_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    status: "Planning",
    itemCount: 0,
    createdAt: new Date().toISOString(),
  };

  saveData(PROJECTS_KEY, [newProject, ...projects]);

  return newProject;
}

export function updateProject(id: string, changes: Partial<Project>): void {
  const projects = getProjects();

  const updated = projects.map((p) =>
    p.id === id ? { ...p, ...changes } : p
  );

  saveData(PROJECTS_KEY, updated);
}

export function deleteProject(id: string): void {
  const projects = getProjects();
  saveData(
    PROJECTS_KEY,
    projects.filter((p) => p.id !== id)
  );
}
