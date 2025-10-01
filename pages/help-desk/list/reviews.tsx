import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { ReviewCard } from "@/components/reviews/reviewCard";
import { Search, Star } from "lucide-react";
import { ReviewModal } from "@/components/channel/ReviewCard";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import Loader from "@/components/common/Loader";
import Image from "next/image";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";

const mockReviews: any = [
  {
    id: "1",
    userName: "Ruben Baptista",
    rating: 4,
    text: "Lorem ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an xx xxxx xx unknown printer took a Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
  },
  {
    id: "2",
    userName: "Ruben Baptista",
    rating: 4,
    text: "Lorem ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
  },
  {
    id: "3",
    userName: "Ruben Baptista",
    rating: 4,
    text: "Lorem ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s, when an unknown printer took a Lorem Ipsum is simply dummy text of the printing and typesetting industry.",
  },
];

const ratingData: any = {
  average: 4.7,
  total: 578,
  distribution: [
    { stars: 5, count: 488 },
    { stars: 4, count: 74 },
    { stars: 3, count: 14 },
    { stars: 2, count: 0 },
    { stars: 1, count: 0 },
  ],
};
const Reviews = ({ id, channel }: any) => {
  const [search, setSearch] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [reviewsData, setReviewsData] = useState<any>(null);
  const [reviewsRating, setReviewsRating] = useState<any>(null);
  const { setChannelDetail, account_type } = useGlobal();
  const [loading, setLoading] = useState(false);
  const [refreshChannel, setRefreshChannel] = useState<boolean>(false);
  const fetchReviews = async () => {
    setLoading(true);
    if (account_type) {
      const response = await Api.getReviewsByChannelPrivateId(channel.id);
      setReviewsData(response.data);
      if (response.status) {
        const result = Object.entries(response.data.rating_counts)
          .map(([key, value]) => ({
            stars: Number(key),
            count: value,
          }))
          .sort((a, b) => b.stars - a.stars);
        setReviewsRating(result);
        setLoading(false);
      } else {
        setLoading(false);
      }
    } else {
      const response = await Api.getReviewsByChannelId(channel.id);
      setReviewsData(response.data);
      if (response.status) {
        const result = Object.entries(response.data.rating_counts)
          .map(([key, value]) => ({
            stars: Number(key),
            count: value,
          }))
          .sort((a, b) => b.stars - a.stars);
        setReviewsRating(result);
        setLoading(false);
      } else {
        setLoading(false);
      }
    }
  };
  useEffect(() => {
    fetchReviews();
  }, [id, refreshChannel]);
  return (
    <>
      {loading ? (
        <Loader />
      ) : (
        <div className="min-h-[600px] py-4">
          <div
            className={` ${
              reviewsData?.reviews?.length > 0 ? "border-b" : "border-none"
            }border-b border-[#E5E7EB]`}
          >
            <div className="w-full p-6 flex flex-row justify-between items-start">
              <div className="flex md:flex-row flex-col gap-8 w-full">
                <div className="flex flex-col items-center gap-4">
                  <div className="text-5xl font-bold text-[40px] text-black">
                    {reviewsData?.average_rating?.toFixed(1)}
                  </div>
                  <div className="flex flex-col gap-3">
                    <div className="flex gap-1 ml-12">
                      {reviewsRating?.length > 0 &&
                        [1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`w-5 h-5 ${
                              star <= Math.round(reviewsData?.average_rating)
                                ? "fill-[#FFBF17] text-[#FFBF17]"
                                : "text-gray-300"
                            }`}
                          />
                        ))}
                    </div>
                    <div className="text-[12px] text-[#858585] ml-12">
                      {reviewsRating?.length > 0 &&
                        `${
                          getAccountType() === ACCOUNT_TYPE.WATCHER
                            ? reviewsData?.review_count
                            : reviewsData?.total
                        } reviews`}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  {reviewsRating?.length > 0 &&
                    reviewsRating?.slice().map(({ stars, count }: any) => {
                      const maxCount = Math.max(
                        ...reviewsRating.map((d: any) => d.count)
                      );
                      return (
                        <div key={stars} className="flex items-center gap-2">
                          <div className="w-12 text-[11px] font-medium text-black">
                            {stars} stars
                          </div>
                          <div className="md:w-[351px] w-full">
                            <div className="flex-1 w-full h-[6px] bg-[#F2F6FB] rounded-full overflow-hidden -ml-3">
                              <div
                                className={`h-full bg-[#FFBF17] transition-all duration-300 ease-out`}
                                style={{
                                  width: `${(count / maxCount) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                          <div className="w-10 text-[11px] font-medium text-black">
                            {count}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
              {account_type !== ACCOUNT_TYPE?.CREATOR &&
                account_type === ACCOUNT_TYPE?.WATCHER &&
                channel?.allow_reviews && (
                  <button
                    className="w-[125px] h-[38px] text-[14px] bg-[#DC2626] text-white rounded-lg hover:bg-opacity-90 transition-colors"
                    onClick={() => setIsModalOpen(true)}
                  >
                    Add a Review
                  </button>
                )}
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {((channel?.publish_reviews === true &&
              (account_type === ACCOUNT_TYPE?.WATCHER ||
                account_type === "")) ||
              account_type === ACCOUNT_TYPE?.CREATOR ||
              account_type === ACCOUNT_TYPE?.ADMIN) &&
            reviewsData?.reviews?.length > 0 ? (
              reviewsData?.reviews?.map(
                (review: any) =>
                  ((account_type === ACCOUNT_TYPE?.WATCHER &&
                    !review?.is_hidden) ||
                    account_type === ACCOUNT_TYPE?.CREATOR ||
                    account_type === ACCOUNT_TYPE?.ADMIN ||
                    account_type === "") && (
                    <ReviewCard
                      key={review.id}
                      review={review}
                      getReviews={() => fetchReviews()}
                    />
                  )
              )
            ) : (
              <div className="w-full">
                <div className="bg-white p-8 rounded-lg text-center h-[80.5vh] flex items-center justify-center w-full flex-col">
                  <Image
                    src="/images/empty_model.png" // Replace with your image path
                    alt="No Channels"
                    objectFit="none"
                    width={200}
                    height={200}
                  />
                  <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
                    No Reviews found.
                  </h2>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
      <ReviewModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        channelId={Number(String(channel?.id).split("-").pop())}
        onReviewSubmitted={() => fetchReviews()}
      />
    </>
  );
};

export default Reviews;
