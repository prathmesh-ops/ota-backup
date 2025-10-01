import { useEffect, useRef, useState } from "react";
import React from "react";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible";
import { ChevronRight, ChevronLeft, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Input } from "@/components/ui/input";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import Loader from "@/components/common/Loader";
import { CommentList } from "@/components/comments/commentList";
import { CommentInput } from "@/components/comments/commentInput";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

const INITIAL_COMMENTS: any = [
  {
    id: "1",
    author: {
      name: "Ruben Baptista",
      avatar: "/placeholder.svg",
    },
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a",
    timestamp: "2 days ago",
    likes: 5,
    replies: [
      {
        id: "22",
        author: {
          name: "Craig Stanton",
          avatar: "/placeholder.svg",
        },
        content:
          "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy",
        timestamp: "2 days ago",
        likes: 3,
        replies: [],
      },
    ],
  },
  {
    id: "2",
    author: {
      name: "Craig Stanton",
      avatar: "/placeholder.svg",
    },
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy",
    timestamp: "2 days ago",
    likes: 3,
    replies: [],
  },
  {
    id: "3",
    author: {
      name: "Kianna Press",
      avatar: "/placeholder.svg",
    },
    content:
      "Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a",
    timestamp: "2 days ago",
    likes: 2,
    replies: [],
  },
];

const Comments = ({ videoDetails = {}, id }: any) => {
  const [isOpen, setIsOpen] = React.useState(true);
  const [comments, setComments] = useState<Comment[]>([]);
  const [page, setPage] = useState(1);
  const limit = 100;
  const [searchFilter, setSearchFilter] = useState("");
  const { account_type } = useGlobal();
  const listEndRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [isOpenInput, setIsOpenInput] = React.useState(false);
  const [activeReplyId, setActiveReplyId] = useState<string | null>(null);


  const fetchComments = async () => {
    
    const data = await Api.getCommentsByVideoId({
      page,
      limit,
      search_key: searchFilter,
      replyPerPage: 1000,
      replyLimit: 100,
      video_id: videoDetails?.id,
      parent_id: "0",
    });
    if (data.status) {
      setComments(data.data.comments);
      setLoading(false);
      setIsOpenInput(false);
    } else {
      setComments([]);
      setLoading(false);
      setIsOpenInput(false);
    }
    
  };

  const handleReply = async (content: string, parentId: string) => {
    const data = {
      video_id: videoDetails.id,
      user_id: videoDetails.video_creator_id,
      parent_comment_id: parentId,
      content: content,
    };
    const upload = await Api.createCommentForVideo(data);
    fetchComments();
  };

  useEffect(() => {
    setLoading(true);
    fetchComments();
  }, [videoDetails]);

  const addComment = () => {
    setIsOpenInput(true);
    setTimeout(() => {
      //@ts-ignore
      listEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, 100);
  };
  return (
    <Collapsible
      open={isOpen}
      onOpenChange={setIsOpen}
      disabled={!videoDetails?.allow_watch_comments && !videoDetails.allow_comments}
      className=" w-full h-full"
    >
      <div className="relative">
        <CollapsibleContent
          className={`${
            isOpen ? "" : "w-2"
          } space-y-4  mb-4 `}
        >
         {loading ? (
          <div className="w-[400px]"><Loader /></div>

      ) : ( <>
          <div className="flex flex-col">
            <div className="flex h-full flex-row w-full justify-between pl-4 py-4 gap-4 border-b border-[#E5E7EB]">
              <div className="text-[18px] font-semibold text-[#111827]">
                Comments
              </div>
              <div>
                <Button
                  onClick={addComment}
                  variant="destructive"
                  disabled={(!videoDetails?.allow_comments && account_type ===ACCOUNT_TYPE?.WATCHER) || account_type===''}
                  className="bg-primary-default hover:bg-primary-dark px-6 !w-[110px] !h-[28px] text-[12px] font-medium"
                >
                  Add Comment
                </Button>
              </div>
            </div>
            {/* <div>
              <div className="relative w-full !h-[32px] flex itwms-center px-8">
                <Input
                  type="text"
                  placeholder="Search for comment"
                  className="w-[400px] !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3" // Added left padding for the icon
                />

                <div className="absolute left-10 top-1/2 transform -translate-y-1/2">
                  <Search className="text-[#8A8A8A] w-4 h-4 " />
                </div>
              </div>
            </div> */}
          </div>
          <div className=" overflow-y-auto min-h-[500px] max-h-[800px] scrollbar-custom bg-background">
            <div className="w-full">
              <div className=" bg-white">
               {((account_type ===ACCOUNT_TYPE?.CREATOR)||(account_type ===ACCOUNT_TYPE?.ADMIN)||videoDetails.allow_watch_comments) && <CommentList
                  videoDetails={videoDetails}
                  comments={comments}
                  onReply={handleReply}
                  onGetComments={()=>fetchComments()}
                  activeReplyId={activeReplyId}
                  setActiveReplyId={setActiveReplyId}
                />}
                {((account_type ===ACCOUNT_TYPE?.CREATOR)|| videoDetails?.allow_comments) && isOpenInput && (
                  <CommentInput videoDetails={videoDetails} onGetComments={()=>fetchComments()}  setActiveReplyId={setActiveReplyId}/>
                )}
              </div>
            </div>
          </div>
          <div ref={listEndRef}></div>
          </>)}
        </CollapsibleContent>

      </div>
    </Collapsible>
  );
};

export default Comments;
