import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
// import { StarRating } from "./starRating";
import { Star } from "lucide-react";
import { useEffect, useState } from "react";
import { useGlobal } from "@/context/gloabl-context";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
// import { FeedbackTags } from "../";
// import { Button } from "../ui/button";

interface ReviewCardProps {
  review: any;
}

export const AdminReviews = ({ review,getReviews }: any) => {
  const router = useRouter();
    const { id } = router.query;
      const { account_type,setRefreshChannel } = useGlobal();
     
    const handleHide=async()=>{
        const reviewsHide= await Api.hideReviewsForChannel(id,review?.id);
        if(reviewsHide){
          //@ts-ignore
          // fetchReviews()
          // setRefreshChannel((pre: any) => !pre)
          getReviews()
        }
    }
    const handleShow=async()=>{
      const reviewsHide= await Api.showReviewsForChannel(id,review?.id)
      if(reviewsHide){
        //@ts-ignore
        // setRefreshChannel((pre: any) => !pre)
        getReviews()

      }
  }
    useEffect(()=>{

    },[review])
  return (
    <div className="w-full flex flex-col gap-3 px-2 border-b border-gray-200 py-4">
      <div className="flex px-4 flex-row items-center gap-1 space-y-0">
        <Avatar className="h-[25px] w-[25px] text-gray-700">
          <AvatarImage src={review?.profile_picture} alt={review?.user_name} />
          <AvatarFallback>{review?.user_name?.[0]}</AvatarFallback>
        </Avatar>
        <div className="flex flex-row justify-between w-full">
          <div className="font-semibold text-[14px] text-black capitalize">{review?.user_name}</div>
          <div className="flex flex-row items-center gap-1 text-[14px] text-black font-semibold"><Star className="w-4 h-4 fill-yellow-400 stroke-yellow-400" />{review?.rating}</div>
          
        </div>
      </div>
      <div className="pr-[30px] pl-4">
        <p className={`text-[12px] text-[#666666] pr-3 font-medium ${review?.is_hidden ? 'line-through':'no-underline'}`}>{review?.description}</p>
      <div className="flex flex-row justify-end items-start">
      <div className="flex flex-wrap gap-2 justify-center mt-1">
        {review?.tags?.map((tag:any) => (
          <Button
            key={tag}
            className={`px-2 h-[20px] rounded-lg text-[10px] transition-colors
                bg-[#D71E3A] text-[white] hover:bg-[#D71E3A]"
            `}
            disabled={review?.is_hidden}
          >
            {tag}
          </Button>
        ))}
      </div>
        </div>  
      </div>
     {account_type===ACCOUNT_TYPE?.CREATOR && <div className="text-[12px] text-[#D71E3A] font-medium pl-4 "><span className="cursor-pointer" onClick={()=>review?.is_hidden ? handleShow():handleHide()}>{review?.is_hidden ?'Show' :'Hide'}</span></div>}
    </div>
  );
};

export default AdminReviews;