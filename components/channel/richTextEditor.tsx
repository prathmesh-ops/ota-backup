import { useEffect, useState } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";
import {
  Bold,
  Italic,
  List,
  ListOrdered,
  Link as LinkIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { toast } from "react-toastify";

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  placeholder?: string;
  onLimitExceeded?: () => void;
  setVcDiscTextLength?:(value: number) => void;
}

export const RichTextEditor = ({
  value,
  onChange,
  maxLength = 500,
  placeholder = "Start typing...",
  onLimitExceeded,
  setVcDiscTextLength
}: RichTextEditorProps) => {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [linkURL, setLinkURL] = useState("");

  const editor = useEditor({
    extensions: [
      StarterKit,
      Link.configure({
        openOnClick: true,
        autolink: true,
        linkOnPaste: true,
      }),
      Placeholder.configure({
        placeholder: placeholder,
      }),
    ],
    content: value,
    editorProps: {
      attributes: {
        class:
          "prose prose-sm sm:prose-base max-w-none focus:outline-none min-h-[8rem] px-3 py-2",
      },
    },
    onUpdate: ({ editor }) => {
      const text = editor.getText();

      // Update the text length if the function is provided
      if (setVcDiscTextLength) {
        // Use a consistent method to count characters - normalize whitespace
        const normalizedText = text.replace(/\s+/g, ' ').trim();
        setVcDiscTextLength(normalizedText.length);
      }

      // Use a ref to track if we've shown the toast
      if (!editor.storage.hasShownToast) {
        editor.storage.hasShownToast = false;
      }

      // Always pass the current HTML to parent regardless of length
      // This ensures the parent component knows the current state
      onChange(editor.getHTML());

      if (text.length > maxLength) {
        // Call the onLimitExceeded callback to update parent component
        if (onLimitExceeded) {
          onLimitExceeded();
        }

        // Only show toast once per editing session
        if (!editor.storage.hasShownToast) {
          toast.error(`Description must be within ${maxLength} characters`);
          editor.storage.hasShownToast = true;
        }
      } else {
        // Store the current valid content
        editor.storage.previousValidContent = editor.getHTML();

        // Reset toast flag when back under the limit
        if (editor.storage.hasShownToast) {
          editor.storage.hasShownToast = false;
          // If we're back under the limit, notify parent to clear any errors
          if (onLimitExceeded) {
            // Use a different callback or pass a flag to indicate we're under the limit
            setTimeout(() => onChange(editor.getHTML()), 0);
          }
        }
      }
    },
    // Fix for SSR hydration mismatch
    immediatelyRender: false,
  });
  useEffect(() => {
    if (editor && value !== editor.getHTML()) {
      editor.commands.setContent(value);

      // Calculate and set the initial text length when content is set
      if (setVcDiscTextLength) {
        // Use setTimeout to ensure the editor has processed the content
        setTimeout(() => {
          // Use the same normalization method for consistency
          const normalizedText = editor.getText().replace(/\s+/g, ' ').trim();
          const textLength = normalizedText.length;
          setVcDiscTextLength(textLength);

        }, 0);
      }
    }
  }, [value, editor, setVcDiscTextLength]);
  // Initialize text length when editor is first created
  useEffect(() => {
    if (editor && setVcDiscTextLength) {
      // Get the initial text length from the editor using the same normalization method
      const normalizedText = editor.getText().replace(/\s+/g, ' ').trim();
      const initialTextLength = normalizedText.length;
      setVcDiscTextLength(initialTextLength);

    }
  }, [editor, setVcDiscTextLength]);

  if (!editor) return null;

  // Handle Adding Hyperlink
  const handleAddLink = () => {
    if (linkURL === "") {
      toast.error("Please enter valid url.");
    } else {
      if (linkURL.trim()) {
        editor.chain().focus().setLink({ href: linkURL }).run();
      }
      setIsDialogOpen(false);
      setLinkURL("");
    }
  };

  return (
    <div className="w-full rounded-md border border-input bg-background flex flex-col relative m-0">
      {/* Toolbar */}
      <div className="sticky top-0 z-10 border-b border-border p-2 w-full flex flex-wrap bg-transparent">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={cn("h-8 w-8 p-0", editor.isActive("bold") && "bg-muted")}
          type="button"
        >
          <Bold className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={cn("h-8 w-8 p-0", editor.isActive("italic") && "bg-muted")}
          type="button"
        >
          <Italic className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={cn(
            "h-8 w-8 p-0",
            editor.isActive("bulletList") && "bg-muted"
          )}
          type="button"
        >
          <List className="h-4 w-4" />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={cn(
            "h-8 w-8 p-0",
            editor.isActive("orderedList") && "bg-muted"
          )}
          type="button"
        >
          <ListOrdered className="h-4 w-4" />
        </Button>
        {/* Link Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsDialogOpen(true)}
          className="h-8 w-8 p-0"
          type="button"
        >
          <LinkIcon className="h-4 w-4" />
        </Button>
      </div>

      {/* Scrollable Editor Section */}
      <div className="flex-1 overflow-y-auto px-2 cursor-text h-[450px] max-h-[450px]">
        <EditorContent
          editor={editor}
          className="prose max-w-none p-3 min-h-[180px] max-h-[180px] overflow-y-auto focus:outline-none"
        />
        <style jsx global>{`
          .tiptap a {
            color: #2563eb !important; /* Blue-500 */
            text-decoration: underline !important;
          }
        `}</style>
      </div>

      {/* Character Count */}
      <div className="flex justify-end px-3 py-0.5 text-xs">
        {(() => {
          // Use the same normalization method for consistency
          const normalizedText = editor.getText().replace(/\s+/g, ' ').trim();
          const textLength = normalizedText.length;

          return (
            <span
              className={
                textLength > maxLength
                  ? "text-red-500 font-semibold"
                  : "text-muted-foreground"
              }
            >
              {textLength}/{maxLength}
              {textLength > maxLength && " - Character limit exceeded"}
            </span>
          );
        })()}
      </div>

      {/* Hidden input to trigger form validation when over limit */}
      {(() => {
        const normalizedText = editor.getText().replace(/\s+/g, ' ').trim();
        const textLength = normalizedText.length;

        return textLength > maxLength ? (
          <input
            type="hidden"
            name="description-over-limit"
            data-error="Description exceeds character limit"
          />
        ) : null;
      })()}

      {/* Link Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="min-w-[500px] p-4">
          <DialogHeader>
            <DialogTitle>Add a Link</DialogTitle>
          </DialogHeader>
          <Input
            type="url"
            placeholder="Enter URL..."
            value={linkURL}
            onChange={(e) => setLinkURL(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDialogOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleAddLink}>Add Link</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
