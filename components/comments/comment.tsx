import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Heart, MessageCircle, Reply } from "lucide-react";
import { useEffect, useState } from "react";
import { CommentInput } from "./commentInput";
import timeAgo from "@/constants/utils/date";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

interface CommentProps {
  comment: any;
  level?: number;
  onReply: (content: string, parentId: string) => void;
  videoDetails?: any;
  onGetComments?:any
  activeReplyId?:any
  setActiveReplyId?:any
}

export const Comment = ({
  comment,
  level = 0,
  onReply,
  videoDetails,
  onGetComments,
  activeReplyId,
  setActiveReplyId
}: CommentProps) => {
  const [parentID, setParentId] = useState(null);
  const [showReplies, setShowReplies] = useState(false);
  const [isReplying, setIsReplying] = useState(false);
    const { account_type } = useGlobal();

    const handleReplyClick = () => {
      if (activeReplyId === comment.id) {
        setActiveReplyId?.(null);
      } else {
        setActiveReplyId?.(comment.id);
        setTimeout(() => {
          window.scrollTo({
            top: 1000,
            behavior: "smooth",
          });
        }, 0);
      }
      setIsReplying(true)
    };
  return (
    <div className="animate-comment-in">
      <div>
        <div className="flex gap-1 px-4 py-2">
          <Avatar className="h-[25px] w-[25px]">
            <AvatarImage src={comment.profile_picture} alt={comment?.name} />
            <AvatarFallback className="capitalize">{comment.name?.[0]}</AvatarFallback>
          </Avatar>
          <div className="flex-1">
            <div className="flex flex-row justify-between">
              <span className="font-semibold text-[14px] text-black capitalize">
                {comment?.name}
              </span>
              <span className="text-[11px] text-[#666666] italic">
                {timeAgo(comment?.updated_at)}
              </span>
            </div>
          </div>
        </div>
        <div>
          <p className=" text-[12px] text-[#666666] px-6">{comment?.content}</p>
          <div className=" flex gap-1 relative">
            <Button
              variant="ghost"
              className="flex items-center gap-1 relative hover:bg-transparent hover:font-bold"
              onClick={handleReplyClick}
              disabled={(!videoDetails?.allow_comments && account_type ===ACCOUNT_TYPE?.WATCHER) || account_type===''}
            >
              <Reply className="h-4 w-4 text-[#D71E3A]" />
              <span className="text-[12px] text-[#D71E3A]">Reply</span>
            </Button>
            {comment?.Replies?.length > 0 && (
              <Button
                variant="ghost"
                className="flex items-center gap-1 w-[50px] hover:bg-transparent hover:font-bold"
                onClick={() => setShowReplies(!showReplies)}
              >
                <MessageCircle className="h-3 w-3" />
                <span className="text-[12px]">
                  {comment?.Replies?.length} replies
                </span>
              </Button>
            )}
          
          {activeReplyId === comment?.id  && (
            <div style={{ left:`-${Number(level) * 21}px` }} className={`absolute mt-5 top-[12px] bg-white w-[-webkit-fill-available] z-[10] rounded-lg`}>
              <CommentInput
                setIsReplying={setIsReplying}
                isReplying={isReplying}
                parentId={activeReplyId}
                videoDetails={videoDetails}
                onGetComments={onGetComments}
                setActiveReplyId={setActiveReplyId}
              />
            </div>
          )}
          </div>
          {showReplies && comment?.Replies.length > 0 && (
            <div
              className="ml-4 border-l-2 border-muted"
              style={{ marginLeft: `1.2rem` }}
            >
              {comment?.Replies.map((reply: any) => (
                <Comment
                  key={reply?.id}
                  comment={reply}
                  level={level + 1}
                  onReply={onReply}
                  videoDetails={videoDetails}
                  onGetComments={onGetComments}
                  activeReplyId={activeReplyId}
                  setActiveReplyId={setActiveReplyId}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      
    </div>
  );
};
