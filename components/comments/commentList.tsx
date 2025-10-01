import { Comment } from "./comment";

interface CommentListProps {
  comments: any;
  onReply: (content: string, parentId: string) => void;
  videoDetails:any;
  onGetComments:any;
  activeReplyId?: string | null;
  setActiveReplyId?: (id: string | null) => void;
}

export const CommentList = ({ comments, onReply,videoDetails,onGetComments,activeReplyId,
  setActiveReplyId  }: CommentListProps) => {
  return (
    <div className="space-y-4">
      {comments.map((comment:any) => (
        <Comment 
          key={comment.id} 
          comment={comment} 
          onReply={onReply}
          videoDetails={videoDetails}
          onGetComments={onGetComments}
          activeReplyId={activeReplyId}
                  setActiveReplyId={setActiveReplyId}
        />
      ))}
    </div>
  );
};