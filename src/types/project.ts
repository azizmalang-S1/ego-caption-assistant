export type ProjectStatus = "Planning" | "Ready" | "In Progress" | "Completed";

export type AnnotationType =
  | "Image Annotation"
  | "Video Annotation"
  | "3D LiDAR Annotation"
  | "Text Annotation";

export interface Project {
  id: string;
  name: string;
  type: AnnotationType;
  status: ProjectStatus;
  instructions: string;
  classes: string[];
  itemCount: number;
  createdAt: string;
}
