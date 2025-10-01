import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link"; // Import Link extension

export default function DynamicHTML({ htmlContent }: any) {
  const formattedContent = htmlContent
    ?.replace(/\\n/g, "<br/>") // Replace double-escaped `\n` (\\n → <br/>)
    .replace(/\r\n/g, "<br/>") // Replace Windows-style newlines
    .replace(/\n/g, "<br/>"); // Replace any remaining `\n`

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: true, // Makes links clickable
        autolink: true, // Automatically detects links
        linkOnPaste: true, // Converts pasted URLs into clickable links
      }),
    ],
    content: formattedContent,
    editorProps: {
      attributes: {
        class: "prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[8rem] px-0 py-0 leading-tight",
      },
    },
    editable: false, // Ensure content is read-only
  });

  return<div className="prose prose-sm sm:prose-base max-w-none"> <EditorContent editor={editor} />
  <style jsx global>{`
        .tiptap a {
          color: #3b82f6 !important; /* Blue-500 */
          text-decoration: underline !important;
        }
      `}</style></div>;
}
