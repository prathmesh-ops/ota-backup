import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import { motion, AnimatePresence } from "framer-motion";
import { useEffect, useState } from "react";

interface DynamicHTMLProps {
  htmlContent: string;
}

export default function DynamicAIHTML({ htmlContent }: DynamicHTMLProps) {
  const [displayText, setDisplayText] = useState("");
  const [isTypingComplete, setIsTypingComplete] = useState(false);

  const formattedContent = htmlContent
    ?.replace(/<br>\s*$/, "")
    .replace(/\\n/g, "<br/>")
    .replace(/\r\n/g, "<br/>")
    .replace(/\n/g, "<br/>");
  const filterContent = (content: any) => {
    return content?.replace(
      /<p>\s*(<br\s*\/?>\s*)*<br\s+class=["']ProseMirror-trailingBreak["']\s*\/?>\s*<\/p>/g,
      ""
    );
  };

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: true,
        autolink: true,
        linkOnPaste: true,
      }),
    ],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[8rem] px-0 py-0 leading-tight",
      },
    },
    editable: false,
  });

  const reflectionEditor = useEditor({
    extensions: [StarterKit],
    content: "",
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none focus:outline-none px-0 py-0 leading-tight reflection-text",
      },
    },
    editable: false,
  });

  // Update editor content when displayText changes
  useEffect(() => {
    if (editor && displayText) {
      editor.commands.setContent(filterContent(displayText));
    }
    if (reflectionEditor && displayText) {
      reflectionEditor.commands.setContent(filterContent(displayText));
    }
  }, [displayText, editor, reflectionEditor]);

  useEffect(() => {
    if (!formattedContent) return;

    let currentIndex = 0;
    setIsTypingComplete(false);

    const typeText = () => {
      if (currentIndex <= formattedContent.length) {
        setDisplayText(formattedContent.slice(0, currentIndex));
        currentIndex++;

        const delay = Math.random() * 30 + 10; // Random delay between 20-50ms
        setTimeout(typeText, delay);
      } else {
        setIsTypingComplete(true);
      }
    };

    typeText();

    return () => {
      currentIndex = formattedContent.length + 1; // Stop the animation on unmount
    };
  }, [formattedContent]);

  // Add global styles to document head
  useEffect(() => {
    // Create style element
    const styleElement = document.createElement("style");
    styleElement.innerHTML = `
      .tiptap a {
        color: #3b82f6 !important;
        text-decoration: underline !important;
      }

      // .reflection-container {
      //   position: relative;
      //   margin-top: 1px;
      //   transform: scaleY(-1);
      //   mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 20%, rgba(0,0,0,0));
      //   -webkit-mask-image: linear-gradient(to bottom, rgba(0,0,0,1) 20%, rgba(0,0,0,0));
      //   opacity: 0.3;
      // }

      .reflection-text {
        filter: blur(0.5px);
      }

    `;

    // Append to document head
    document.head.appendChild(styleElement);

    // Cleanup on component unmount
    return () => {
      document.head.removeChild(styleElement);
    };
  }, []);

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
        className="prose prose-sm sm:prose-base max-w-none"
      >
        <div className="relative">
          <motion.div
            initial={{ borderRight: "2px solid #3b82f6" }}
            animate={{
              borderRight: isTypingComplete
                ? "0px solid transparent"
                : "2px solid #3b82f6",
            }}
            transition={{
              repeat: isTypingComplete ? 0 : Infinity,
              duration: 0.8,
            }}
          >
            <EditorContent editor={editor} />
          </motion.div>

          {/* Reflection Container */}
          {/* <div className="reflection-container">
            <EditorContent editor={reflectionEditor} />
          </div> */}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}
