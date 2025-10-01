import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useGlobal } from "@/context/gloabl-context";
import useUserData from "@/customHooks/useUserData";
import Api from "@/services/ApiServices";
import { useEffect, useRef, useState } from "react";

interface CommentInputProps {
  userAvatar?: string;
  userName?: string;
  videoDetails: any;
  isReplying?: any;
  parentId?: any;
  setIsReplying?: any;
  onGetComments:any;
  setActiveReplyId?:any
}

export const CommentInput = ({
  userAvatar = "/placeholder.svg",
  userName = "User",
  videoDetails,
  parentId,
  isReplying,
  setIsReplying,
  onGetComments,
  setActiveReplyId
}: CommentInputProps) => {
  const { userData } = useUserData();
  const [loading,setLoading]=useState(false);
  const [content, setContent] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.focus(); // Automatically focus the textarea when it mounts
    }
  }, []);
  const handleSubmit = async () => {
    setLoading(true);
    const data = {
      video_id: videoDetails.id,
      user_id: videoDetails.video_creator_id,
      parent_comment_id: isReplying ? parentId : null,
      content: content,
    };
    const upload = await Api.createCommentForVideo(data);

    if (upload.status) {
      setContent("");
      setIsReplying && setIsReplying(false);
      //@ts-ignore
      setActiveReplyId(null)
      onGetComments()

    }
  };
  const handleCancel=()=>{
    setContent("");
      setIsReplying && setIsReplying(false);
      //@ts-ignore
      onGetComments()
      setActiveReplyId(null)
  }
  return (
    <div className="w-full flex gap-4 p-4 bg-white border rounded-xl shadow-lg">
      <Avatar className="h-10 w-10">
        <AvatarImage src={userData?.profile_picture} alt={userName} />
        <AvatarFallback className="capitalize">{userData.name[0]}</AvatarFallback>
      </Avatar>
      <div className="flex-1">
        <Textarea
         ref={textareaRef}
        disabled={loading}
          placeholder="Write a comment..."
          value={content}
          onChange={(e) => setContent(e.target.value)}
          className="min-h-[50px] resize-none border border-[#D1D5DB] rounded-lg"
        />
        <div className="mt-4 flex justify-end gap-4">
        <Button
        disabled={loading}
            onClick={handleCancel}
            className="bg-white text-[12px] hover:bg-white !h-[28px] border border-[#D1D5DB] text-[#374151]"
          >
            Cancel
          </Button>
          <Button
            onClick={handleSubmit}
            disabled={!content.trim() || loading}
            className="bg-primary text-[12px] !h-[28px] hover:bg-primary/90"
          >
            {loading ? "Commenting" :'Comment'}
          </Button>
        </div>
      </div>
    </div>
  );
};
