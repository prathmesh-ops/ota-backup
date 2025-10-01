// components/RichTextViewer.tsx
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import { useEffect } from "react";
import MuxVideo from "./muxExtenstion"; // your custom mux extension

interface RichTextViewerProps {
  content: string;
}

export const RichTextViewer = ({ content }: RichTextViewerProps) => {
  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: true }),
      MuxVideo,
    ],
    content,
    editable: false, // disables editing
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      import("@mux/mux-player"); // dynamically load mux player
    }
  }, []);

  if (!editor) {
    return <div className="p-4 border rounded-md">Loading content...</div>;
  }

  return (
    <div className="prose max-w-none p-2 bg-white">
      <EditorContent editor={editor} />
      <style jsx global>{`
          .tiptap a {
            color: #2563eb !important; /* Blue-500 */
            text-decoration: underline !important;
          }
        `}</style>
    </div>
  );
};
