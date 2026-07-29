import type { LucideIcon } from "lucide-react";
import {
  Bot,
  BookOpen,
  CheckCheck,
  Film,
  Folder,
  Pen,
  PlusCircle,
  Settings,
  Star,
} from "@/utils/icons";

export interface NavItem {
  name: string;
  path: string;
  icon: LucideIcon;
  badge?: string;
}

export interface RouteMeta {
  title: string;
  description?: string;
  section: string;
}

export const annotationItems: NavItem[] = [
  { name: "Clip Export Pro", icon: Film, path: "/clip-export" },
  { name: "Caption Builder", icon: Pen, path: "/caption-builder" },
  { name: "AI Caption Generator", icon: Bot, path: "/ai-caption", badge: "AI" },
  { name: "Caption Checker", icon: CheckCheck, path: "/caption-checker" },
  { name: "Rules Library", icon: BookOpen, path: "/rules" },
  { name: "Caption Library", icon: Star, path: "/favorites" },
];

export const projectItems: NavItem[] = [
  { name: "My Projects", icon: Folder, path: "/projects" },
  { name: "New Project", icon: PlusCircle, path: "/projects/create" },
];

export const settingsItem: NavItem = {
  name: "Settings",
  icon: Settings,
  path: "/settings",
};

const ROUTE_META: Record<string, RouteMeta> = {
  "/": { title: "Workspace", section: "PORMAN AI" },
  "/clip-export": {
    title: "Clip Export Pro",
    description: "Annotation timeline workspace for clip exports and subgoals",
    section: "Annotation Tools",
  },
  "/caption-builder": {
    title: "Caption Builder",
    description: "Smart Library — Search, A-Z, Categories, Favorites, Color Picker",
    section: "Annotation Tools",
  },
  "/ai-caption": {
    title: "AI Caption Generator",
    description: "Upload an image, detect objects with AI, and generate EGO-compliant captions",
    section: "Annotation Tools",
  },
  "/caption-checker": {
    title: "Caption Checker",
    description: "Validate captions using EGO annotation rules with detailed suggestions",
    section: "Annotation Tools",
  },
  "/rules": {
    title: "Rules Library",
    description: "Browse EGO verb rules and annotation examples",
    section: "Annotation Tools",
  },
  "/favorites": {
    title: "Caption Library",
    description: "Unified favorites and history with search and filters",
    section: "Annotation Tools",
  },
  "/projects": {
    title: "My Projects",
    description: "Manage annotation projects and task batches",
    section: "Projects",
  },
  "/projects/create": {
    title: "New Project",
    description: "Create a new EGO annotation project",
    section: "Projects",
  },
  "/settings": {
    title: "Settings",
    description: "Manage PORMAN AI EGO Vision Workspace preferences",
    section: "Workspace",
  },
  "/dashboard": {
    title: "Command Center",
    description: "Quality metrics, recent activity, and project overview",
    section: "Workspace",
  },
  "/instruction-analyzer": {
    title: "Instruction Analyzer",
    description: "Parse and validate task instructions",
    section: "Workspace",
  },
  "/quality-control": {
    title: "Quality Control",
    description: "Review and audit annotation quality",
    section: "Workspace",
  },
};

export function getRouteMeta(pathname: string): RouteMeta {
  if (ROUTE_META[pathname]) {
    return ROUTE_META[pathname];
  }

  if (pathname.startsWith("/projects/") && pathname !== "/projects/create") {
    return {
      title: "Project Detail",
      description: "View and manage project annotations",
      section: "Projects",
    };
  }

  return {
    title: "PORMAN AI",
    description: "EGO Vision Workspace",
    section: "Workspace",
  };
}

export function isNavItemActive(pathname: string, path: string): boolean {
  if (path === "/projects") {
    return pathname === "/projects" || (pathname.startsWith("/projects/") && pathname !== "/projects/create");
  }
  return pathname === path;
}
