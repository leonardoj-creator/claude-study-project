"use client";

import type { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

const STR_REPLACE_VERBS: Record<string, [inProgress: string, done: string]> = {
  create:    ["Creating",          "Created"],
  str_replace: ["Editing",         "Edited"],
  insert:    ["Editing",           "Edited"],
  view:      ["Reading",           "Read"],
  undo_edit: ["Undoing edit in",   "Undid edit in"],
};

function extractFilename(path: unknown): string {
  if (typeof path !== "string" || !path) return "file";
  return path.split("/").filter(Boolean).pop() ?? "file";
}

export function getToolCallLabel(
  toolName: string,
  args: Record<string, unknown>,
  isDone: boolean
): string {
  if (toolName === "str_replace_editor") {
    const [inProgress, done] =
      STR_REPLACE_VERBS[args.command as string] ?? ["Editing", "Edited"];
    return `${isDone ? done : inProgress} ${extractFilename(args.path)}`;
  }

  if (toolName === "file_manager") {
    const f = extractFilename(args.path);
    if (args.command === "rename") {
      return isDone
        ? `Renamed ${f} → ${extractFilename(args.new_path)}`
        : `Renaming ${f}`;
    }
    if (args.command === "delete") {
      return isDone ? `Deleted ${f}` : `Deleting ${f}`;
    }
    return isDone ? `Modified ${f}` : `Modifying ${f}`;
  }

  return toolName;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const args = (toolInvocation.args ?? {}) as Record<string, unknown>;
  const result =
    toolInvocation.state === "result"
      ? (toolInvocation as { result?: unknown }).result
      : undefined;
  const isDone = !!result;
  const label = getToolCallLabel(toolInvocation.toolName, args, isDone);

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
