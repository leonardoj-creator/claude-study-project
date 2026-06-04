import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getToolCallLabel } from "../ToolCallBadge";

afterEach(() => {
  cleanup();
});

// ── getToolCallLabel (pure function) ────────────────────────────────────────

test("str_replace_editor create in progress", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, false)
  ).toBe("Creating App.jsx");
});

test("str_replace_editor create done", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "create", path: "/App.jsx" }, true)
  ).toBe("Created App.jsx");
});

test("str_replace_editor str_replace in progress", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "str_replace", path: "/Card.jsx" }, false)
  ).toBe("Editing Card.jsx");
});

test("str_replace_editor str_replace done", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "str_replace", path: "/Card.jsx" }, true)
  ).toBe("Edited Card.jsx");
});

test("str_replace_editor insert maps to edit verb", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "insert", path: "/utils.js" }, false)
  ).toBe("Editing utils.js");
});

test("str_replace_editor view in progress", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "view", path: "/README.md" }, false)
  ).toBe("Reading README.md");
});

test("str_replace_editor view done", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "view", path: "/README.md" }, true)
  ).toBe("Read README.md");
});

test("str_replace_editor extracts filename from nested path", () => {
  expect(
    getToolCallLabel(
      "str_replace_editor",
      { command: "create", path: "/src/components/Button.tsx" },
      false
    )
  ).toBe("Creating Button.tsx");
});

test("str_replace_editor falls back to 'file' when path is missing", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "create" }, false)
  ).toBe("Creating file");
});

test("str_replace_editor falls back to edit verb for unknown command", () => {
  expect(
    getToolCallLabel("str_replace_editor", { path: "/App.jsx" }, false)
  ).toBe("Editing App.jsx");
});

test("str_replace_editor handles empty args without crashing", () => {
  expect(getToolCallLabel("str_replace_editor", {}, false)).toBe("Editing file");
});

test("str_replace_editor handles empty args done without crashing", () => {
  expect(getToolCallLabel("str_replace_editor", {}, true)).toBe("Edited file");
});

test("file_manager rename in progress", () => {
  expect(
    getToolCallLabel(
      "file_manager",
      { command: "rename", path: "/App.jsx", new_path: "/NewApp.jsx" },
      false
    )
  ).toBe("Renaming App.jsx");
});

test("file_manager rename done shows both filenames", () => {
  expect(
    getToolCallLabel(
      "file_manager",
      { command: "rename", path: "/App.jsx", new_path: "/NewApp.jsx" },
      true
    )
  ).toBe("Renamed App.jsx → NewApp.jsx");
});

test("file_manager delete in progress", () => {
  expect(
    getToolCallLabel("file_manager", { command: "delete", path: "/Old.jsx" }, false)
  ).toBe("Deleting Old.jsx");
});

test("file_manager delete done", () => {
  expect(
    getToolCallLabel("file_manager", { command: "delete", path: "/Old.jsx" }, true)
  ).toBe("Deleted Old.jsx");
});

test("unknown tool returns raw tool name", () => {
  expect(getToolCallLabel("custom_tool", {}, false)).toBe("custom_tool");
  expect(getToolCallLabel("custom_tool", {}, true)).toBe("custom_tool");
});

// ── ToolCallBadge (component) ────────────────────────────────────────────────

test("shows spinner when state is call", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "call",
      }}
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("shows spinner when state is partial-call", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "partial-call",
      }}
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when state is result with truthy result", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "1",
        toolName: "str_replace_editor",
        args: { command: "create", path: "/App.jsx" },
        state: "result",
        result: "Success",
      }}
    />
  );

  expect(container.querySelector(".bg-emerald-500")).toBeDefined();
  expect(container.querySelector(".animate-spin")).toBeNull();
  expect(screen.getByText("Created App.jsx")).toBeDefined();
});

test("shows spinner when result is falsy even if state is result", () => {
  const { container } = render(
    <ToolCallBadge
      toolInvocation={
        {
          toolCallId: "1",
          toolName: "str_replace_editor",
          args: { command: "create", path: "/App.jsx" },
          state: "result",
          result: null,
        } as Parameters<typeof ToolCallBadge>[0]["toolInvocation"]
      }
    />
  );

  expect(container.querySelector(".animate-spin")).toBeDefined();
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
});

test("renders file_manager rename done label", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "2",
        toolName: "file_manager",
        args: { command: "rename", path: "/App.jsx", new_path: "/NewApp.jsx" },
        state: "result",
        result: { success: true },
      }}
    />
  );

  expect(screen.getByText("Renamed App.jsx → NewApp.jsx")).toBeDefined();
});

test("renders file_manager delete in-progress label", () => {
  render(
    <ToolCallBadge
      toolInvocation={{
        toolCallId: "3",
        toolName: "file_manager",
        args: { command: "delete", path: "/Old.jsx" },
        state: "call",
      }}
    />
  );

  expect(screen.getByText("Deleting Old.jsx")).toBeDefined();
});
