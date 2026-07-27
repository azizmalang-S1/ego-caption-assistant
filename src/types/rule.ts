export interface Rule {
  id: number;
  title: string;
  severity: "error" | "warning" | "info";

  check: (caption: string) => boolean;

  message: string;

  suggestion: string | ((caption: string) => string);
}

export interface Issue {
  id: number;
  title: string;
  severity: "error" | "warning" | "info";
  message: string;
  suggestion: string;
}

export interface CheckResult {
  score: number;
  status: string;
  issues: Issue[];
}