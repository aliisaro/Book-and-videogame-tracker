import { useEditor } from "@tiptap/react";
import type { JSONContent } from "@tiptap/react";
import { Placeholder } from "@tiptap/extensions";
import StarterKit from "@tiptap/starter-kit";
import { TaskItem, TaskList } from "@tiptap/extension-list";

type UseNoteEditorOptions = {
  content?: JSONContent | null;
  onChange?: (content: JSONContent) => void;
  editable?: boolean; // false = read-only display of a saved note
};

export function useNoteEditor({ content, onChange, editable = true }: UseNoteEditorOptions) {
  return useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
      Placeholder.configure({ placeholder: "Write something..." }),
    ],
    content: content ?? undefined,
    editable,
    onUpdate: ({ editor }) => onChange?.(editor.getJSON()),
  });
}