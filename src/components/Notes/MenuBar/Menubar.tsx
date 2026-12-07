import styles from "./Menubar.module.css";
import { useEditorState } from "@tiptap/react";
import type { Editor } from "@tiptap/react";
import { faBold, faItalic, faHeading, faListDots, faListNumeric, faListCheck, faQuoteLeft, type IconDefinition} from "@fortawesome/free-solid-svg-icons";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";

export function MenuBar({ editor }: { editor: Editor }) {
  const active = useEditorState({
    editor,
    selector: ({ editor }) => ({
      bold: editor.isActive("bold"),
      italic: editor.isActive("italic"),
      h2: editor.isActive("heading", { level: 2 }),
      bulletList: editor.isActive("bulletList"),
      orderedList: editor.isActive("orderedList"),
      taskList: editor.isActive("taskList"),
      blockquote: editor.isActive("blockquote"),
    }),
  });

  const toolbarButton = (icon: IconDefinition, onClick: () => void, isActive = false) => (
    <button
      type="button"
      onClick={onClick}
      className={isActive ? styles.active : ""}
    >
      <FontAwesomeIcon icon={icon} />
    </button>
  );

  return (
    <div className={styles.menubar}>
      {toolbarButton(faBold, () => editor.chain().focus().toggleBold().run(), active.bold)}
      {toolbarButton(faItalic, () => editor.chain().focus().toggleItalic().run(), active.italic)}
      {toolbarButton(faHeading, () => editor.chain().focus().toggleHeading({ level: 2 }).run(), active.h2)}
      {toolbarButton(faListDots, () => editor.chain().focus().toggleBulletList().run(), active.bulletList)}
      {toolbarButton(faListNumeric, () => editor.chain().focus().toggleOrderedList().run(), active.orderedList)}
      {toolbarButton(faListCheck, () => editor.chain().focus().toggleTaskList().run(), active.taskList)}
      {toolbarButton(faQuoteLeft,() => editor.chain().focus().toggleBlockquote().run(), active.blockquote)}
    </div>
  );
}
