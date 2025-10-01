import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Edit, ArrowLeft, Trash2, Send } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useParams } from "next/navigation";
import { useBlog } from "../../../customHooks/useBlog";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import HorizontalVideoCard from "@/components/cards-layout/HorizontalVideoCard";
import ChannelHorizontalCard from "@/components/cards-layout/ChannelHorizontalCard";
import Api from "@/services/ApiServices";
import { formatDate } from "@/constants/utils/date";
import { useCategories } from "@/customHooks/useCategory";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import { RichTextViewer } from "./readOnlyTextEditor";
import Loader from "../Loader";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import { SocialShare } from "@/components/social_share/SocialLink";
import { Badge } from "@/components/ui/badge";
import DocumentCard from "@/components/cards-layout/DocumentCrd";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { decodeHTMLEntities, formatText, slugify } from "@/utils/text_utils";

const videos = [
  {
    id: 75,
    title: "test demo jdsdsfjf,gcf",
    video_creator_id: 25,
    description: "Video Title\ntest demo jdsdsfjf,gcf\nDescription",
    thumbnail_url:
      "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/e7d28e33-c78b-4ac9-a784-0392565ec4f2.png",
    mux_private_playback_id: null,
    mux_drm_playback_id: null,
    duration: "9.9",
    views: 0,
    price: 0,
    access_type: "free",
    is_featured: false,
    allow_comments: false,
    allow_watch_comments: false,
    status: "published",
    category_id: [1, 2],
    created_at: "2025-01-06T07:23:08.882Z",
    updated_at: "2025-01-06T13:34:53.595Z",
    creator_name: "Demo",
    creator_profile_picture:
      "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/7660bdac-d88f-4008-bd6e-f72b351c25e5.png",
    channel_id: 52,
    channel_name: "channel",
    privacy_type: "public",
    comment_count: "0",
    ai_score: 24.007278953006946,
    attachments: [],
    is_purchased: false,
    is_Channel_purchased: false,
    purchased_amount: null,
    playbackInfo: {
      is_drm: false,
      playback_token: null,
      drm_token: null,
      gif_token: null,
      thumbnail_token: null,
    },
  },
  {
    id: 75,
    title: "test demo jdsdsfjf,gcf",
    video_creator_id: 25,
    description: "Video Title\ntest demo jdsdsfjf,gcf\nDescription",
    thumbnail_url:
      "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/e7d28e33-c78b-4ac9-a784-0392565ec4f2.png",
    mux_private_playback_id: null,
    mux_drm_playback_id: null,
    duration: "9.9",
    views: 0,
    price: 0,
    access_type: "free",
    is_featured: false,
    allow_comments: false,
    allow_watch_comments: false,
    status: "published",
    category_id: [1, 2],
    created_at: "2025-01-06T07:23:08.882Z",
    updated_at: "2025-01-06T13:34:53.595Z",
    creator_name: "Demo",
    creator_profile_picture:
      "https://ota-dev-storage.s3.us-east-1.amazonaws.com/public/7660bdac-d88f-4008-bd6e-f72b351c25e5.png",
    channel_id: 52,
    channel_name: "channel",
    privacy_type: "public",
    comment_count: "0",
    ai_score: 24.007278953006946,
    attachments: [],
    is_purchased: false,
    is_Channel_purchased: false,
    purchased_amount: null,
    playbackInfo: {
      is_drm: false,
      playback_token: null,
      drm_token: null,
      gif_token: null,
      thumbnail_token: null,
    },
  },
];
const BlogDetail = ({ post: posts }: { post: any }) => {
  const { deletePost } = useBlog();
  const { toast } = useToast();
  const router = useRouter();
  const { id } = router.query;
  const [post, setPost] = useState<any>();
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [isShareOpen, setIsShareOpen] = useState(false);
  const [options, setOptions] = useState([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const [channelList, setChannelList] = useState([]);
  const [channels, setChannels] = useState([]);
  const {
    data: categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();

  useEffect(() => {
    if (typeof window !== "undefined") {
      import("@mux/mux-player");
    }
  }, []);

  useEffect(() => {
    setPost(posts);
  }, [posts]);
  useEffect(() => {
    const newData: any = categories?.map((item: any) => ({
      label: item.label,
      value: item.name,
      category_id: item.id,
    }));
    setOptions(newData);
  }, [categories]);

  const handleDelete = () => {
    if (confirmDelete && id) {
      deletePost(String(id));
      toast({
        title: "Post deleted",
        description: "Your blog post has been deleted successfully.",
      });
      router.push("/blog");
    } else {
      setConfirmDelete(true);
      setTimeout(() => setConfirmDelete(false), 3000);
    }
  };
  const handleShareClick = (e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent click event from propagating to the parent
    setIsShareOpen(true);
  };

  const statusClasses: { [key: string]: string } = {
    public:
      "bg-green-100 text-green-600 hover:bg-green-100 hover:text-green-600",
    free: "bg-green-100 hover:bg-green-100 text-green-600",
    membership: "bg-purple-100 hover:bg-purple-100 text-purple-600",
    private:
      "bg-purple-100 text-purple-600 hover:bg-purple-100 hover:text-purple-600",
    hidden: "bg-gray-100 text-gray-600",
    exclusive: "bg-blue-100 hover:bg-blue-100 text-blue-600",
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;
  const unique_url = `${BaseUrl}/blogs/${post?.auth_blog_id}`;

  if (!post) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }
  return (
    <>
      <div className="min-h-screen  bg-slate-100">
        <div className="md:px-12 pb-12 flex flex-row w-full ">
          <div className="max-w-[1700px] mx-auto px-4 md:py-8 flex md:flex-row flex-col">
            <main className="md:px-7 px-4 pt-6 md:max-w-[70%] lg:max-w-[70%] w-full pb-8 mt-4 rounded-xl flex-grow bg-white">
              {/* <Link
            href="/blogs"
            className="inline-flex items-center text-sm text-gray-500 hover:text-gray-800 mb-8 transition-colors"
          >
            <ArrowLeft size={16} className="mr-2" />
            Back to all posts
          </Link> */}

              <article
                className={`transition-opacity relative duration-500 opacity-100`}
              >
                <div className="absolute -top-[25px] -right-2"></div>
                <header className="mb-5 animate-fade-in">
                  <div className="w-full flex md:flex-row flex-col justify-between">
                    <div>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <h1 className="text-4xl cursor-pointer md:text-[36px] font-semibold tracking-normal mb-3  leading-10 pb-1  mr-5">
                              {decodeHTMLEntities(post.title)}
                            </h1>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-500 max-w-[500px] p-2">
                            <div className="text-wrap">{decodeHTMLEntities(post.title)}</div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <div className="text-gray-500 cursor-pointer font-medium ">
                              {post.short_description}
                            </div>
                          </TooltipTrigger>
                          <TooltipContent className="bg-gray-500 max-w-[500px] p-2">
                            <div className="text-wrap">
                              {post.short_description}
                            </div>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                    <Badge
                      // variant={video.badge.variant}
                      className={` rounded-3xl h-fit px-4 mt-3 max-w-[80px] !text-center text-sm capitalize ${
                        statusClasses[
                          (post?.visibility || "Free").toLowerCase()
                        ]
                      }`}
                    >
                      {post.visibility}
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between mt-5">
                    <div className="text-gray-500 text-sm">
                      {formatDate(post?.updated_at)}
                    </div>

                    {getAccountType() !== ACCOUNT_TYPE.WATCHER &&
                      getAccountType() !== "" && (
                        <div className="flex items-center gap-3">
                          <div
                            onClick={() => {
                              router.push(
                                {
                                  pathname: `/blogs/edit/${post.auth_blog_id}`,
                                  query: {
                                    blog_id: post.auth_blog_id,
                                    blog_title: post.title,
                                    // Add other relevant details as needed
                                  },
                                },
                                `/blogs/edit/${post.auth_blog_id}`, // This is the URL that will be shown in the browser
                                { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                              );
                            }}
                          >
                            <Button
                              variant="outline"
                              size="sm"
                              className="flex items-center gap-1"
                            >
                              <Edit size={16} />
                              <span>Edit</span>
                            </Button>
                          </div>
                          <Badge
                            // variant={video.badge.variant}
                            className={` rounded-md text-sm px-2 py-[5px] capitalize ${
                              statusClasses[
                                (post?.status || "Free").toLowerCase()
                              ]
                            }`}
                          >
                            {post.status}
                          </Badge>
                          {/* <Button
                      variant="outline"
                      size="sm"
                      className="flex items-center gap-1 text-red-500 hover:bg-red-50 hover:text-red-600 border-red-200"
                      onClick={handleDelete}
                    >
                      <Trash2 size={16} />
                      <span>{confirmDelete ? "Confirm" : "Delete"}</span>
                    </Button> */}
                        </div>
                      )}
                  </div>
                </header>

                {post?.image && (
                  <div className="mb-1 rounded-lg overflow-hidden shadow-sm animate-scale-in">
                    <div className="relative w-full h-64 md:h-80">
                      <Image
                        src={post?.image || "/images/profile-picture.png"}
                        alt={post?.title || "Post image"}
                        fill
                        className="object-cover"
                      />
                    </div>
                  </div>
                )}

                {/* <div
              // className="blog-content prose prose-gray max-w-none animate-fade-in"
              //@ts-ignore
              dangerouslySetInnerHTML={{ __html: post.description }}
            /> */}
                <RichTextViewer content={post.description} />
              </article>
            </main>
            <div className=" pb-8 mt-4 md:max-w-[30%] lg:max-w-[30%] w-full md:pl-8 flex flex-col gap-6">
              <div className="flex flex-row items-center bg-white w-full py-4 px-5 rounded-xl">
                <div className="w-full flex flex-row items-center gap-3 bg-white">
                  <div
                    className="rounded-full flex justify-center !mr-0 w-[55px] h-[55px] cursor-pointer"
                    // onClick={onRowCreatorClick}
                  >
                    <Image
                      src={
                        post?.creator_profile_picture ||
                        "/images/profile-picture.png"
                      }
                      alt="Channel Avatar"
                      className="rounded-full w-full h-full"
                      width={40}
                      height={45}
                      
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <div
                      onClick={(e: any) => {
                        e.stopPropagation();
                        e.preventDefault();
                        router.push(
                          `/creator/${slugify(
                            post.creator_name,
                            post.creator_id
                          )}`
                        );
                      }}
                      className="text-[#000000] hover:text-red-600 cursor-pointer text-[14px] font-medium"
                    >
                      {post?.creator_name}
                    </div>
                    <div className="text-[#676F7B] text-[14px] font-medium">
                      {formatDate(post?.updated_at)}
                    </div>
                  </div>
                </div>
                <div>
                  <Button
                    variant="ghost"
                    className="w-fit !h-9 border border-[#D1D5DB] !rounded-[8px] "
                    onClick={handleShareClick}
                  >
                    <Send size={12} className="" />
                  </Button>
                </div>
              </div>
              {Array.isArray(options) &&
                options.filter((item: any) =>
                  post.category_id?.includes(item.category_id)
                ).length > 0 && (
                  <div className="flex flex-col bg-white w-full py-5 px-5 rounded-xl">
                    <div className="text-[#2D2C2C] text-[18px] font-semibold leading-3 mb-2">
                      Categories
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {Array.isArray(options) &&
                        options
                          .filter((item: any) =>
                            post.category_id.includes(item.category_id)
                          )
                          .map((cat: any, index: any) => {
                            return (
                              <div
                                key={index}
                                className="bg-[#fde2e2b3] border w-fit px-2 py-1 rounded-lg border-[#D71E3AB2] text-[14px] text-[#D71E3A] font-medium"
                              >
                                {cat.label}
                              </div>
                            );
                          })}
                    </div>
                  </div>
                )}
              {post.tags?.length > 0 &&
                !(post.tags.length === 1 && post.tags[0] === "") && (
                  <div className="flex flex-col bg-white w-full py-5 px-5 rounded-xl">
                    <div className="text-[#2D2C2C] text-[18px] font-semibold leading-3 mb-2">
                      Tags
                    </div>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {post.tags.map((cat: any, index: any) => {
                        return (
                          <div
                            key={index}
                            className="bg-[#fde2e2b3] border w-fit px-2 py-1 rounded-lg border-[#D71E3AB2] text-[14px] text-[#D71E3A] font-medium"
                          >
                            {cat}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              {post?.channels?.length > 0 && (
                <div className="flex flex-col bg-white w-full py-5 px-5 rounded-xl">
                  <div className="text-[#2D2C2C] text-[18px] font-semibold leading-3 mb-2">
                    Reference Channels
                  </div>
                  <div className="mt-2 flex flex-col gap-3">
                    {post?.channels?.map((video: any, index: any) => (
                      <div key={index} className="">
                        <ChannelHorizontalCard channel={video} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {post?.videos?.length > 0 && (
                <div className="flex flex-col bg-white w-full py-5 px-5 rounded-xl">
                  <div className="text-[#2D2C2C] text-[18px] font-semibold leading-3 mb-2">
                    Reference Videos
                  </div>
                  <div className="mt-2 flex flex-col gap-2">
                    {post?.videos.map((video: any, index: any) => (
                      <div
                        key={index}
                        className="border rounded-xl overflow-hidden"
                      >
                        <HorizontalVideoCard video={video} isBlog={true} />
                      </div>
                    ))}
                  </div>
                </div>
              )}
              {post?.attachments?.length > 0 && (
                <div className="flex flex-col bg-white w-full py-5 px-5 rounded-xl">
                  <div className="text-[#2D2C2C] text-[18px] font-semibold leading-3 mb-2">
                    Downloads
                  </div>
                  <div className="mt-2 flex flex-col gap-2">
                    {post?.attachments.map((doc: any, index: any) => (
                      <DocumentCard
                        key={doc.id}
                        {...doc}
                        className={`animate-slide-up delay-${index}`}
                        videoDetails={post}
                        isBlog={true}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <ConfirmationPopup
        open={showAuthModal}
        onOpenChange={() => setShowAuthModal(false)}
        setShowModal={setShowModal}
        setType={setType}
        callbackUrl={callbackUrl}
      />
      <LoginAsPopup
        open={showModal}
        closeIcon={() => setShowModal(false)}
        method={type}
        callbackUrl={callbackUrl}
      />
      {isShareOpen && (
        <SocialShare
          id={id}
          url={unique_url}
          title={post?.title}
          imageUrl={post?.image}
          onClose={() => setIsShareOpen(false)}
          type="blogs"
        />
      )}
    </>
  );
};

export default BlogDetail;
