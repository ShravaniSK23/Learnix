"use client";

import { useEffect, useRef, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";

interface NoteEditorProps {
  moduleId: string;
  learningPathId: string;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

export function NoteEditor({ moduleId, learningPathId }: NoteEditorProps) {
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [status, setStatus] = useState<SaveStatus>("idle");
  const saveTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const isLoadingRef = useRef(true);

  // Set mounted flag to prevent hydration mismatches
  useEffect(() => {
    setMounted(true);
  }, []);

  const editor = useEditor({
    extensions: [StarterKit],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm dark:prose-invert max-w-none focus:outline-none min-h-[120px] p-3 text-zinc-800 dark:text-zinc-200",
      },
    },
  });

  // Fetch the note content when the component mounts or when moduleId/learningPathId changes
  useEffect(() => {
    if (!editor) return;

    let isCurrent = true;
    isLoadingRef.current = true;
    setIsLoading(true);
    setStatus("idle");

    if (saveTimeoutRef.current) {
      clearTimeout(saveTimeoutRef.current);
    }

    async function loadNote() {
      try {
        const response = await fetch(
          `/api/notes?moduleId=${moduleId}&learningPathId=${learningPathId}`
        );
        if (response.ok && isCurrent) {
          const data = await response.json();
          editor.commands.setContent(data.content || "");
        }
      } catch (error) {
        console.error("Failed to load note:", error);
      } finally {
        if (isCurrent) {
          setIsLoading(false);
          // Wait a tick to ensure the update event triggered by setContent is ignored
          setTimeout(() => {
            isLoadingRef.current = false;
          }, 50);
        }
      }
    }

    loadNote();

    return () => {
      isCurrent = false;
    };
  }, [moduleId, learningPathId, editor]);

  // Set up the update listener for autosaving
  useEffect(() => {
    if (!editor) return;

    const handleUpdate = () => {
      // If we are currently loading, do not trigger autosave
      if (isLoadingRef.current) return;

      setStatus("idle");
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }

      saveTimeoutRef.current = setTimeout(async () => {
        setStatus("saving");
        try {
          const content = editor.getHTML();
          const response = await fetch("/api/notes", {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              learningPathId,
              moduleId,
              content,
            }),
          });

          if (response.ok) {
            setStatus("saved");
          } else {
            setStatus("error");
          }
        } catch (error) {
          console.error("Autosave error:", error);
          setStatus("error");
        }
      }, 1500);
    };

    editor.on("update", handleUpdate);

    return () => {
      editor.off("update", handleUpdate);
      if (saveTimeoutRef.current) {
        clearTimeout(saveTimeoutRef.current);
      }
    };
  }, [editor, moduleId, learningPathId]);

  if (!mounted) {
    return (
      <div className="animate-pulse space-y-3 rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
        <div className="h-8 w-1/3 rounded bg-zinc-200 dark:bg-zinc-800" />
        <div className="h-28 rounded bg-zinc-200 dark:bg-zinc-800" />
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl border border-zinc-200 bg-white/50 dark:border-zinc-800 dark:bg-zinc-900/50">
        <div className="flex items-center gap-2 text-sm text-zinc-500">
          <svg
            className="h-4 w-4 animate-spin text-zinc-500"
            fill="none"
            viewBox="0 0 24 24"
          >
            <circle
              className="opacity-25"
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="4"
            />
            <path
              className="opacity-75"
              fill="currentColor"
              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
            />
          </svg>
          Loading notes...
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white shadow-sm dark:border-zinc-800 dark:bg-zinc-900/50">
      {/* Formatting Toolbar */}
      <div className="flex flex-wrap items-center justify-between border-b border-zinc-200 bg-zinc-50/80 p-2 dark:border-zinc-800 dark:bg-zinc-900/80 backdrop-blur-sm">
        <div className="flex flex-wrap items-center gap-1">
          {/* Bold */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBold().run()}
            className={`rounded p-1.5 transition ${
              editor?.isActive("bold")
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Bold"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M6 4h8a4 4 0 014 4 4 4 0 01-4 4H6z M6 12h9a4 4 0 014 4 4 4 0 01-4 4H6z"
              />
            </svg>
          </button>

          {/* Italic */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleItalic().run()}
            className={`rounded p-1.5 transition ${
              editor?.isActive("italic")
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Italic"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2.5}
                d="M10 4h4M12 4v16M10 20h4M9 20l6-16"
              />
            </svg>
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

          {/* Bullet List */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleBulletList().run()}
            className={`rounded p-1.5 transition ${
              editor?.isActive("bulletList")
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Bullet List"
          >
            <svg className="h-4.5 w-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16M4 6h.01M4 12h.01M4 18h.01"
              />
            </svg>
          </button>

          <span className="mx-1 h-4 w-px bg-zinc-200 dark:bg-zinc-800" />

          {/* H1 */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
            className={`rounded px-2 py-0.5 text-xs font-bold transition ${
              editor?.isActive("heading", { level: 1 })
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Heading 1"
          >
            H1
          </button>

          {/* H2 */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
            className={`rounded px-2 py-0.5 text-xs font-bold transition ${
              editor?.isActive("heading", { level: 2 })
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Heading 2"
          >
            H2
          </button>

          {/* H3 */}
          <button
            type="button"
            onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
            className={`rounded px-2 py-0.5 text-xs font-bold transition ${
              editor?.isActive("heading", { level: 3 })
                ? "bg-zinc-200 text-zinc-900 dark:bg-zinc-800 dark:text-white"
                : "text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            }`}
            title="Heading 3"
          >
            H3
          </button>
        </div>

        {/* Status Indicator */}
        <div className="text-xs">
          {status === "saving" && (
            <span className="flex items-center gap-1 text-zinc-500">
              <svg className="h-3 w-3 animate-spin text-zinc-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              Saving...
            </span>
          )}
          {status === "saved" && (
            <span className="flex items-center gap-1 text-emerald-600 dark:text-emerald-400">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
              </svg>
              Saved
            </span>
          )}
          {status === "error" && (
            <span className="flex items-center gap-1 text-red-600 dark:text-red-400">
              <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Error saving
            </span>
          )}
        </div>
      </div>

      {/* Editor Content Area */}
      <div className="relative bg-white dark:bg-zinc-950/20">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
}
