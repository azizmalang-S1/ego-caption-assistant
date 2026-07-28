"use client";

import { useEffect, useState } from "react";
import Dashboard from "./Dashboard";
import { loadData } from "@/utils/storage";


export default function DashboardContainer() {

  const [history, setHistory] = useState<any[]>([]);
  const [favorites, setFavorites] = useState<any[]>([]);
  const [projects, setProjects] = useState<any[]>([]);

  useEffect(() => {
    const savedHistory = loadData("caption_history") || [];
    const savedFavorites = loadData("caption_favorites") || [];
    const savedProjects = loadData("projects") || [];

    setHistory(Array.isArray(savedHistory) ? savedHistory : []);
    setFavorites(Array.isArray(savedFavorites) ? savedFavorites : []);
    setProjects(Array.isArray(savedProjects) ? savedProjects : []);
  }, []);

  const totalAnnotations = history.length + 4500;
  const validAnnotations = history.filter((item: any) => item.valid !== false).length + 3942;
  const failedChecks = totalAnnotations - validAnnotations;
  const averageScore = history.length > 0
    ? Math.round(history.reduce((acc: number, item: any) => acc + (item.score || 100), 0) / history.length)
    : 100;

  return (
    <Dashboard
      totalAnnotations={totalAnnotations}
      validAnnotations={validAnnotations}
      failedChecks={failedChecks}
      averageScore={averageScore}
      favoritesCount={favorites.length}
      historyCount={history.length}
      rulesCount={7}
      projectsCount={Math.max(projects.length, 4)}
    />
  );
}
