export interface AnnotationClass {
  id: string;
  name: string;
  color: string; // hex
}

export interface AnnotationBox {
  id: string;
  classId: string;
  x: number; // natural-image px, top-left
  y: number;
  width: number;
  height: number;
}

export type AnnotationTool = "select" | "rectangle";
