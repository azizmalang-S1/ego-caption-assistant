"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { AnnotationBox, AnnotationClass, AnnotationTool } from "@/types/annotation";

const CLASS_COLORS = [
  "#34d399", // emerald
  "#f59e0b", // amber
  "#38bdf8", // sky
  "#fb7185", // rose
  "#a78bfa", // violet
  "#22d3ee", // cyan
];

const MIN_BOX_SIZE = 4;

interface Point {
  x: number;
  y: number;
}

export default function ImageAnnotator() {
  const [classes, setClasses] = useState<AnnotationClass[]>([]);
  const [activeClassId, setActiveClassId] = useState<string | null>(null);
  const [newClassName, setNewClassName] = useState("");

  const [boxes, setBoxes] = useState<AnnotationBox[]>([]);
  const [selectedBoxId, setSelectedBoxId] = useState<string | null>(null);

  const [tool, setTool] = useState<AnnotationTool>("select");
  const [zoom, setZoom] = useState(100);

  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [naturalSize, setNaturalSize] = useState({ width: 0, height: 0 });

  const [draftBox, setDraftBox] = useState<AnnotationBox | null>(null);
  const dragStart = useRef<Point | null>(null);
  const movingBox = useRef<{ id: string; offset: Point } | null>(null);

  const stageRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [cursorPos, setCursorPos] = useState<Point | null>(null);

  const activeClass = classes.find((c) => c.id === activeClassId) ?? null;
  const selectedBox = boxes.find((b) => b.id === selectedBoxId) ?? null;

  function handleAddClass() {
    const name = newClassName.trim();
    if (!name) return;

    const color = CLASS_COLORS[classes.length % CLASS_COLORS.length];
    const newClass: AnnotationClass = {
      id: `class_${Date.now()}`,
      name,
      color,
    };

    setClasses((prev) => [...prev, newClass]);
    setActiveClassId(newClass.id);
    setNewClassName("");
  }

  function handleDeleteClass(id: string) {
    setClasses((prev) => prev.filter((c) => c.id !== id));
    setBoxes((prev) => prev.filter((b) => b.classId !== id));
    if (activeClassId === id) setActiveClassId(null);
  }

  function handleUploadImage(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const url = reader.result as string;
      const img = new Image();
      img.onload = () => {
        setNaturalSize({ width: img.naturalWidth, height: img.naturalHeight });
        setImageUrl(url);
        setBoxes([]);
        setSelectedBoxId(null);
      };
      img.src = url;
    };
    reader.readAsDataURL(file);

    e.target.value = "";
  }

  function toImageCoords(clientX: number, clientY: number): Point | null {
    const stage = stageRef.current;
    if (!stage) return null;
    const rect = stage.getBoundingClientRect();
    const scale = zoom / 100;
    return {
      x: (clientX - rect.left) / scale,
      y: (clientY - rect.top) / scale,
    };
  }

  function handleStageMouseDown(e: React.MouseEvent) {
    if (!imageUrl) return;
    const point = toImageCoords(e.clientX, e.clientY);
    if (!point) return;

    if (tool === "rectangle") {
      if (!activeClassId) return;
      dragStart.current = point;
      setDraftBox({
        id: "draft",
        classId: activeClassId,
        x: point.x,
        y: point.y,
        width: 0,
        height: 0,
      });
    } else {
      setSelectedBoxId(null);
    }
  }

  function handleStageMouseMove(e: React.MouseEvent) {
    const point = toImageCoords(e.clientX, e.clientY);
    if (point) setCursorPos(point);
    if (!point) return;

    if (tool === "rectangle" && dragStart.current) {
      const start = dragStart.current;
      setDraftBox({
        id: "draft",
        classId: activeClassId ?? "",
        x: Math.min(start.x, point.x),
        y: Math.min(start.y, point.y),
        width: Math.abs(point.x - start.x),
        height: Math.abs(point.y - start.y),
      });
    }

    if (movingBox.current) {
      const { id, offset } = movingBox.current;
      setBoxes((prev) =>
        prev.map((b) =>
          b.id === id
            ? { ...b, x: point.x - offset.x, y: point.y - offset.y }
            : b
        )
      );
    }
  }

  function handleStageMouseUp() {
    if (tool === "rectangle" && draftBox) {
      if (draftBox.width >= MIN_BOX_SIZE && draftBox.height >= MIN_BOX_SIZE) {
        const finalBox: AnnotationBox = { ...draftBox, id: `box_${Date.now()}` };
        setBoxes((prev) => [...prev, finalBox]);
        setSelectedBoxId(finalBox.id);
      }
    }
    dragStart.current = null;
    setDraftBox(null);
    movingBox.current = null;
  }

  function handleBoxMouseDown(e: React.MouseEvent, box: AnnotationBox) {
    if (tool !== "select") return;
    e.stopPropagation();
    setSelectedBoxId(box.id);
    const point = toImageCoords(e.clientX, e.clientY);
    if (!point) return;
    movingBox.current = {
      id: box.id,
      offset: { x: point.x - box.x, y: point.y - box.y },
    };
  }

  const handleDeleteSelected = useCallback(() => {
    if (!selectedBoxId) return;
    setBoxes((prev) => prev.filter((b) => b.id !== selectedBoxId));
    setSelectedBoxId(null);
  }, [selectedBoxId]);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.key === "Delete" || e.key === "Backspace") && selectedBoxId) {
        const target = e.target as HTMLElement;
        if (target.tagName === "INPUT" || target.tagName === "TEXTAREA") return;
        e.preventDefault();
        handleDeleteSelected();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [selectedBoxId, handleDeleteSelected]);

  function handleExport() {
    const payload = {
      image: imageUrl ? { width: naturalSize.width, height: naturalSize.height } : null,
      classes,
      objects: boxes.map((b) => ({
        class: classes.find((c) => c.id === b.classId)?.name ?? "unknown",
        x: Math.round(b.x),
        y: Math.round(b.y),
        width: Math.round(b.width),
        height: Math.round(b.height),
      })),
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "annotations.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  return (
    <div className="flex h-screen flex-col bg-zinc-950">
      {/* Top bar */}
      <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-3">
        <div>
          <h1 className="text-lg font-bold text-white">🖼️ Image Annotation</h1>
          <p className="text-xs text-zinc-500">Draw bounding boxes and label objects</p>
        </div>

        <div className="flex items-center gap-3">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadImage}
            className="hidden"
          />
          <button
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl border border-zinc-700 px-4 py-2 text-sm font-semibold text-white hover:bg-zinc-800"
          >
            Upload Image
          </button>
          <button
            onClick={handleExport}
            disabled={!imageUrl}
            className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Export
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        {/* Left toolbar */}
        <div className="flex w-14 flex-col items-center gap-2 border-r border-zinc-800 py-4">
          <ToolButton
            active={tool === "select"}
            onClick={() => setTool("select")}
            title="Select (move / delete)"
          >
            ↖
          </ToolButton>
          <ToolButton
            active={tool === "rectangle"}
            onClick={() => setTool("rectangle")}
            title="Rectangle — draw a box"
          >
            ▭
          </ToolButton>
          <div className="my-2 h-px w-8 bg-zinc-800" />
          <ToolButton onClick={() => setZoom((z) => Math.min(z + 25, 400))} title="Zoom in">
            +
          </ToolButton>
          <ToolButton onClick={() => setZoom((z) => Math.max(z - 25, 25))} title="Zoom out">
            −
          </ToolButton>
          <ToolButton onClick={() => setZoom(100)} title="Fit to 100%">
            ⤢
          </ToolButton>
        </div>

        {/* Canvas */}
        <div className="flex-1 overflow-auto bg-black/40 p-8">
          {!imageUrl ? (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <p className="text-4xl">🖼️</p>
              <p className="mt-4 text-lg font-semibold text-white">
                No image loaded
              </p>
              <p className="mt-2 max-w-sm text-zinc-500">
                {classes.length === 0
                  ? "Add a class on the right, then upload an image to start annotating."
                  : "Upload an image to start drawing boxes."}
              </p>
            </div>
          ) : (
            <div
              ref={stageRef}
              onMouseDown={handleStageMouseDown}
              onMouseMove={handleStageMouseMove}
              onMouseUp={handleStageMouseUp}
              onMouseLeave={handleStageMouseUp}
              style={{
                width: naturalSize.width * (zoom / 100),
                height: naturalSize.height * (zoom / 100),
              }}
              className="relative select-none border border-zinc-800"
            >
              <img
                src={imageUrl}
                alt="Annotation target"
                draggable={false}
                className="pointer-events-none absolute inset-0 h-full w-full"
              />

              {boxes.map((box) => {
                const cls = classes.find((c) => c.id === box.classId);
                const scale = zoom / 100;
                const isSelected = box.id === selectedBoxId;
                return (
                  <div
                    key={box.id}
                    onMouseDown={(e) => handleBoxMouseDown(e, box)}
                    style={{
                      left: box.x * scale,
                      top: box.y * scale,
                      width: box.width * scale,
                      height: box.height * scale,
                      borderColor: cls?.color ?? "#fff",
                      boxShadow: isSelected
                        ? `0 0 0 2px ${cls?.color ?? "#fff"}`
                        : undefined,
                    }}
                    className="absolute cursor-move border-2"
                  >
                    <span
                      style={{ backgroundColor: cls?.color ?? "#333" }}
                      className="absolute -top-6 left-0 whitespace-nowrap rounded px-1.5 py-0.5 text-xs font-semibold text-zinc-950"
                    >
                      {cls?.name ?? "unknown"}
                    </span>
                  </div>
                );
              })}

              {draftBox && (
                <div
                  style={{
                    left: draftBox.x * (zoom / 100),
                    top: draftBox.y * (zoom / 100),
                    width: draftBox.width * (zoom / 100),
                    height: draftBox.height * (zoom / 100),
                    borderColor: activeClass?.color ?? "#fff",
                  }}
                  className="pointer-events-none absolute border-2 border-dashed"
                />
              )}
            </div>
          )}
        </div>

        {/* Right panel */}
        <div className="w-72 overflow-y-auto border-l border-zinc-800 p-4">
          <div>
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Classes
              </p>
              <span className="text-xs text-zinc-600">{classes.length}</span>
            </div>

            <div className="mt-3 space-y-1">
              {classes.map((c) => (
                <div
                  key={c.id}
                  className={`flex items-center justify-between rounded-lg px-2 py-1.5 ${
                    activeClassId === c.id ? "bg-zinc-800" : "hover:bg-zinc-900"
                  }`}
                >
                  <button
                    onClick={() => setActiveClassId(c.id)}
                    className="flex flex-1 items-center gap-2 text-left text-sm text-white"
                  >
                    <span
                      style={{ backgroundColor: c.color }}
                      className="h-2.5 w-2.5 rounded-full"
                    />
                    {c.name}
                  </button>
                  <button
                    onClick={() => handleDeleteClass(c.id)}
                    className="text-xs text-zinc-600 hover:text-red-400"
                    title="Delete class"
                  >
                    ✕
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-3 flex gap-2">
              <input
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddClass()}
                placeholder="New class name"
                className="w-full rounded-lg border border-zinc-700 bg-zinc-950 px-2 py-1.5 text-sm text-white outline-none focus:border-emerald-500"
              />
              <button
                onClick={handleAddClass}
                className="rounded-lg bg-emerald-600 px-3 text-sm font-semibold text-white hover:bg-emerald-700"
              >
                +
              </button>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
                Objects
              </p>
              <span className="text-xs text-zinc-600">{boxes.length}</span>
            </div>

            {boxes.length === 0 ? (
              <p className="mt-3 text-sm text-zinc-600">
                No objects yet. Pick a tool on the left and start annotating.
              </p>
            ) : (
              <div className="mt-3 space-y-1">
                {boxes.map((box) => {
                  const cls = classes.find((c) => c.id === box.classId);
                  return (
                    <button
                      key={box.id}
                      onClick={() => setSelectedBoxId(box.id)}
                      className={`flex w-full items-center gap-2 rounded-lg px-2 py-1.5 text-left text-sm text-white ${
                        selectedBoxId === box.id
                          ? "bg-zinc-800"
                          : "hover:bg-zinc-900"
                      }`}
                    >
                      <span
                        style={{ backgroundColor: cls?.color ?? "#333" }}
                        className="h-2.5 w-2.5 rounded-full"
                      />
                      {cls?.name ?? "unknown"}
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Status bar */}
      <div className="flex items-center justify-between border-t border-zinc-800 px-4 py-1.5 text-xs text-zinc-500">
        <span>
          Tool: <span className="text-zinc-300">{tool === "select" ? "Select" : "Rectangle"}</span>
        </span>
        <span>
          Click to select · Drag to move · Del to delete
        </span>
        <span className="flex gap-4">
          <span>Zoom: {zoom}%</span>
          <span>
            {cursorPos
              ? `x: ${Math.round(cursorPos.x)}, y: ${Math.round(cursorPos.y)}`
              : "x: —, y: —"}
          </span>
          <span>{boxes.length} objects</span>
        </span>
      </div>
    </div>
  );
}

function ToolButton({
  children,
  active,
  onClick,
  title,
}: {
  children: React.ReactNode;
  active?: boolean;
  onClick: () => void;
  title: string;
}) {
  return (
    <button
      onClick={onClick}
      title={title}
      className={`flex h-9 w-9 items-center justify-center rounded-lg text-white transition ${
        active ? "bg-emerald-600" : "hover:bg-zinc-800"
      }`}
    >
      {children}
    </button>
  );
}
