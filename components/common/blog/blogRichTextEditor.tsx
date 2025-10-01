import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
import Link from "@tiptap/extension-link";
import Placeholder from "@tiptap/extension-placeholder";

import {
  FileImage,
  Link as LinkIcon,
  Bold,
  Italic,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Quote,
  Youtube as YoutubeIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { useEffect, useState } from "react";
import {
  fetchPresignedUrl,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import { Label } from "@/components/ui/label";
import MultipleSelector from "@/components/common/MultipleSelector";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import MuxVideo from "./muxExtenstion";

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  videoOptions: any[]; // videos from API
}

export const RichTextEditor = ({
  content,
  onChange,
  videoOptions,
}: RichTextEditorProps) => {
  const [localContent, setLocalContent] = useState(content);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isVideoDialogOpen, setIsVideoDialogOpen] = useState(false);
  const [linkURL, setLinkURL] = useState("");
  const [selectedVideos, setSelectedVideos] = useState<any[]>([]);

  const editor = useEditor({
    extensions: [
      StarterKit,
      Image,
      Link.configure({ openOnClick: false }),
      Placeholder.configure({ placeholder: "Start typing here..." }),
      MuxVideo,
    ],
    content: localContent,
    onUpdate: ({ editor }) => {
      const newContent = editor.getHTML();
      setLocalContent(newContent);
      onChange(newContent);
    },
    editable: true,
  });

  useEffect(() => {
    if (!editor) return;
    const currentContent = editor.getHTML();
    if (content !== currentContent) {
      editor.commands.setContent(content, false);
    }
  }, [content, editor]);

  if (!editor) {
    return <div className="p-4 border rounded-md">Loading editor...</div>;
  }

  const addImage = async () => {
    const fileInput = document.createElement("input");
    fileInput.type = "file";
    fileInput.accept = "image/*";
    fileInput.onchange = async () => {
      if (fileInput.files?.length) {
        const file = fileInput.files[0];
        const key = `public/${file.name}`;
        const presignedUrl = await fetchPresignedUrl(key);
        const url = await uploadFileToPresignedUrl(presignedUrl, file);
        if (url) {
          editor.chain().focus().setImage({ src: url }).run();
        }
      }
    };
    fileInput.click();
  };

  const handleAddLink = () => {
    if (linkURL.trim()) {
      editor.chain().focus().setLink({ href: linkURL }).run();
    }
    setIsDialogOpen(false);
    setLinkURL("");
  };

  const handleInsertMuxVideos = () => {
    selectedVideos.forEach((video) => {
      editor
        .chain()
        .focus()
        .insertContent({
          type: "muxVideo",
          attrs: {
            playbackId: video.video.playback_id,
            gif: video.video.gif,
            accessType: video.video.access_type,
            privacyType: video.video.privacy_type,
            isPurchased: video.video.is_purchased,
          },
        })
        .run();
    });
    setIsVideoDialogOpen(false);
    setSelectedVideos([]);
  };
  
  return (
    <div className="border rounded-lg overflow-hidden bg-white shadow-sm">
      <div className="p-2 border-b bg-gray-50 flex flex-wrap gap-1">
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBold().run()}
          className={editor.isActive("bold") ? "bg-gray-200" : ""}
          type="button"
        >
          <Bold size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleItalic().run()}
          className={editor.isActive("italic") ? "bg-gray-200" : ""}
          type="button"
        >
          <Italic size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 1 }).run()
          }
          className={
            editor.isActive("heading", { level: 1 }) ? "bg-gray-200" : ""
          }
          type="button"
        >
          <Heading1 size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() =>
            editor.chain().focus().toggleHeading({ level: 2 }).run()
          }
          className={
            editor.isActive("heading", { level: 2 }) ? "bg-gray-200" : ""
          }
          type="button"
        >
          <Heading2 size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBulletList().run()}
          className={editor.isActive("bulletList") ? "bg-gray-200" : ""}
          type="button"
        >
          <List size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleOrderedList().run()}
          className={editor.isActive("orderedList") ? "bg-gray-200" : ""}
          type="button"
        >
          <ListOrdered size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => editor.chain().focus().toggleBlockquote().run()}
          className={editor.isActive("blockquote") ? "bg-gray-200" : ""}
          type="button"
        >
          <Quote size={18} />
        </Button>
        <Button variant="ghost" size="sm" onClick={addImage} type="button">
          <FileImage size={18} />
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsDialogOpen(true)}
          type="button"
        >
          <LinkIcon size={18} />
        </Button>
        {/* <Button
          variant="ghost"
          size="sm"
          onClick={() => setIsVideoDialogOpen(true)}
          type="button"
        >
          <YoutubeIcon size={18} />
        </Button> */}
      </div>
      <div
  onClick={() => {
    if (editor && !editor.isFocused) {
      editor.commands.focus();
    }
  }}
  className="min-h-[300px]"
>
      <EditorContent
        editor={editor}
        className="prose max-w-none p-4 min-h-[300px] focus:outline-none"
      />
      </div>
      <style jsx global>{`
        .tiptap a {
          color: #2563eb !important; /* Blue-500 */
          text-decoration: underline !important;
        }
      `}</style>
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

      {/* Mux Video Dialog */}
      <Dialog open={isVideoDialogOpen} onOpenChange={setIsVideoDialogOpen}>
        <DialogContent className="min-w-[600px] p-4">
          <DialogHeader>
            <DialogTitle>Select Video</DialogTitle>
          </DialogHeader>
          <div>
            <div className="space-y-4">
              <Select
                onValueChange={(value) => {
                  const video = videoOptions.find((v) => v.value === value);
                  setSelectedVideos([video]);
                }}
              >
                <SelectTrigger className="w-full">
                  <SelectValue placeholder="Select video..." />
                </SelectTrigger>
                <SelectContent>
                  {videoOptions.map((video, index) => (
                    <SelectItem key={index} value={video.value}>
                      {video.value || video.playback_id}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsVideoDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              onClick={() => {
                if (selectedVideos) {
                  editor
                    .chain()
                    .focus()
                    .insertContent({
                      type: "muxVideo",
                      attrs: {
                        playbackId: selectedVideos[0].video.mux_playback_id,
                        poster: selectedVideos[0].video.mux_gif_url,
                        metadata: {
                          video_title: selectedVideos[0].video.title || "Video",
                          access_type: selectedVideos[0].video.access_type,
                          privacy_type: selectedVideos[0].video.privacy_type,
                          is_purchased: selectedVideos[0].video.is_purchased,
                        },
                      },
                    })
                    .run();
                  setIsVideoDialogOpen(false);
                  setSelectedVideos([]);
                }
              }}
            >
              Insert Videos
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
