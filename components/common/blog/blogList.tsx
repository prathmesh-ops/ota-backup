import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Plus, BookOpen, Search, X } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useBlog } from "../../../customHooks/useBlog";
import Image from "next/image";
import BlogCard from "@/components/cards-layout/BlogCard";
import Api from "@/services/ApiServices";
import { BlogCardSkeleton } from "@/components/skelton_loader/BlogCardLoader";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
import { Input } from "@/components/ui/input";
import MultipleSelector from "../MultipleSelector";
import { FormLabel } from "@/components/ui/form";
import { useCategories } from "@/customHooks/useCategory";
import { Label } from "@/components/ui/label";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import NodataImage from "../NodataImage";
import Footer from "../Footer";

const BlogList = () => {
  // const { posts } = useBlog();
  const [posts, setPosts] = useState([]);
  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [searchInfo, setSearchInfo] = useState("");
  const [setCategoriesOptions, setSetCategoriesOptions] = useState([]);
  const [options, setOptions] = useState<any[]>([]);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [callbackUrl, setCallbackUrl] = useState<any>(null);
  const [page, setPage] = useState(1);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [postInfo, setPostInfo] = useState<any>({});
  const [hasMore, setHasMore] = useState(true);
  const observer = useRef(null);
  const limit = 100;
  const {
    data: categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();
  const accountType =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  useEffect(() => {
    const newData: any = categories?.map((item: any) => ({
      label: item.label,
      value: item.name,
      category_id: item.id,
    }));
    setOptions(newData);
  }, [categories]);

  const allPost = async (
    search_key: string = "",
    pageNum: number = 1,
    category_id: any = "",
    append: boolean = false
  ) => {
    if (loading || searchLoading) return; // prevent duplicate requests

    const isWatcher =
      getAccountType() === ACCOUNT_TYPE.WATCHER || getAccountType() === "";

    // Set appropriate loading state
    if (search_key) {
      setSearchLoading(true);
    } else {
      setLoading(true);
    }

    try {
      let response;

      if (isWatcher) {
        response = await Api.getAllPostPublic({
          page: pageNum,
          limit,
          search_key,
          category_id,
        });
      } else {
        response = await Api.getAllPost({
          page: pageNum,
          limit,
          search_key,
          category_id,
        });
      }

      if (response?.status) {
        const blogs = response.data.blogs || [];

        setPosts((prev) => (append ? [...prev, ...blogs] : blogs));
        setPostInfo(response.data);
        setHasMore(blogs?.length >= limit);
        setPage(pageNum);
      } else {
        if (!append) setPosts([]);
        setHasMore(false);
      }
    } catch (err) {
      if (!append) setPosts([]);
      setHasMore(false);
    } finally {
      setLoading(false);
      setSearchLoading(false);
    }
  };
  useEffect(() => {
    const category_id = setCategoriesOptions
      .map((item: any) => item.category_id)
      .join(",");
    allPost(searchInfo, page, category_id);
  }, [setCategoriesOptions]);
  useEffect(() => {
    setMounted(true);
    setLoading(true);
    allPost();
  }, []);
  const lastChannelElementRef = useCallback(
    (node: any) => {
      if (loading) return;
      //@ts-ignore
      if (observer.current) observer.current?.disconnect();
      //@ts-ignore
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      //@ts-ignore
      if (node) observer?.current.observe(node);
    },
    [loading, hasMore]
  );
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchInfo) {
      const timeout = setTimeout(() => {
        allPost(searchInfo);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      allPost();
    }
  }, [searchInfo]);
  useEffect(() => {
    const category_id = setCategoriesOptions.map(
      (item: any) => item.category_id
    );
    if (page > 1) {
      allPost(searchInfo, page, category_id, true);
    }
  }, [page]);
  const safeOptions = Array.isArray(options) ? options : [];
  if (!mounted) {
    return null;
  }
  return (
    <div className="min-h-screen bg-black flex flex-col w-full">
      <div className="relative overflow-hidden pb-8">
        <div className="absolute right-1/2 top-1/2 flex items-center justify-center">
          <div className="absolute w-[800px] h-[800px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slow">
            <div className="bg-black w-full h-full rounded-full"></div>
          </div>
          <div className="absolute w-[600px] h-[600px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slower">
            <div className="bg-black w-full h-full rounded-full"></div>
          </div>
          <div className="absolute w-[400px] h-[400px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slow" />
        </div>

        {/* Content */}
        <div className="relative z-10 container mx-auto px-4 py-24">
          <div className="max-w-3xl mx-auto text-center">
            {/* <h1 className="text-5xl font-bold tracking-wider text-white">Blogs</h1> */}
            <h1 className="text-5xl font-bold tracking-wider text-white flex flex-col gap-4">
              <div>
                {" "}
                <span className="text-[#D71E3A]">Unlock</span> Your{" "}
                <span className="text-[#D71E3A]">Potential</span>
                <br />
              </div>
              <div>
                with <span className="text-[#D71E3A]">expert</span> Insights
              </div>
            </h1>

            {/* Search container */}
          </div>
        </div>
      </div>
      <main className="pt-4 bg-gray-50 mt-6 pb-14 ">
        <div className="max-w-[1700px] mx-auto px-4">
          <header className="mb-4 relative z-10 gap-3 flex flex-col md:flex-row md:items-center md:justify-between animate-fade-in">
            <div>
              <h1 className="text-[26px] font-bold tracking-tight text-black">
                Blogs
                {!loading && (
                  <span className="text-[20px] ml-2 text-gray-400 font-semibold font-inter">
                    ({postInfo?.total})
                  </span>
                )}
              </h1>
              <p className="mt-0 text-gray-700">
                Thoughts, insights, and inspiration.
              </p>
            </div>
            <div>
              <div className="flex sm:flex-row flex-col gap-4">
                <div className="relative">
                  <Search className="absolute w-[20px] h-[20px] left-3 top-[10px] text-gray-400 z-10" />
                  <Input
                    type="text"
                    onChange={(e) => setSearchInfo(e.target.value)}
                    placeholder="Search blog"
                    value={searchInfo}
                    className="w-full !h-[38px] pl-10 bg-white backdrop-blur-lg border-gray-400 focus:border-[#D71E3A] text-gray-700 placeholder:text-gray-400 rounded-lg"
                  />
                  {searchInfo && searchInfo?.length > 0 && (
                    <X
                      onClick={() => setSearchInfo("")}
                      className="absolute w-[20px] h-[20px] right-3 top-[10px] text-[#B5B5B5] z-10 cursor-pointer"
                    />
                  )}
                </div>
                <div className="flex flex-col flex-wrap sm:w-64 w-full">
                  {options &&
                    Array.isArray(safeOptions) &&
                    safeOptions?.length > 0 && (
                      <MultipleSelector
                        setCategoriesOptions={setCategoriesOptions}
                        defaultOptions={options}
                        placeholder="Select category"
                        height={"38px"}
                        className="w-full !h-[38px] bg-white backdrop-blur-lg border-gray-400 focus:border-[#D71E3A] text-gray-700 placeholder:text-gray-400 rounded-lg"
                        emptyIndicator={
                          <p className="text-center border border-input text-lg leading-10 text-gray-600 dark:text-gray-400">
                            no results found.
                          </p>
                        }
                        setSetCategoriesOptions={setSetCategoriesOptions}
                        isShowSelectedTag={false}
                      />
                    )}
                </div>
                {accountType !== ACCOUNT_TYPE.WATCHER &&
                  getAccountType() !== "" &&
                  getAccountType() !== ACCOUNT_TYPE.ADMIN && (
                    <Link href="/blogs/new" className="mt-4 md:mt-0">
                      <button className="px-4 py-2 text-sm font-medium text-white bg-primary-default rounded-lg hover:bg-red-700 flex gap-1">
                        <Plus size={18} />
                        <span>Create Blog</span>
                      </button>
                    </Link>
                  )}
              </div>
            </div>
          </header>
          <div className="flex mb-8 flex-row flex-wrap gap-2">
            {Array.isArray(setCategoriesOptions) &&
              setCategoriesOptions?.map((tag: any, index: any) => {
                return (
                  <button
                    key={index}
                    onClick={() =>
                      setSetCategoriesOptions((prevOptions) =>
                        prevOptions.filter(
                          (option: any) =>
                            option.category_id !== tag.category_id
                        )
                      )
                    }
                    className={`bg-[rgba(167,27,48,0.9)] flex flex-row px-4 py-2 text-white items-center gap-1 rounded-full border border-[#D71E3A] hover:border-[#D71E3A] text-sm 
                                  `}
                  >
                    <div>{tag.label}</div>
                    <button
                      onClick={(e: any) => {
                        e.stopPropagation();
                        setSetCategoriesOptions((prevOptions) =>
                          prevOptions.filter(
                            (option: any) =>
                              option.category_id !== tag.category_id
                          )
                        );
                      }}
                      className=" rounded-full bg-transparent text-white hover:bg-transparent hover:scale-110 active:scale-90"
                    >
                      <X className="h-4 w-4 text-white" />
                    </button>
                  </button>
                );
              })}
          </div>
          {loading ? (
            <BlogCardSkeleton />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5  gap-6">
              {posts?.map((post: any, index: any) => (
                <BlogCard
                  key={index}
                  post={post}
                  index={index}
                  setCallbackUrl={setCallbackUrl}
                  setShowAuthModal={setShowAuthModal}
                />
              ))}
            </div>
          )}
          {posts?.length === 0 &&
            (setCategoriesOptions?.length > 0 || searchInfo?.length > 0) && (
              <NodataImage message="No post found" />
            )}
          {posts?.length === 0 &&
            (accountType === ACCOUNT_TYPE.WATCHER ||
              getAccountType() === "" ||
              getAccountType() === ACCOUNT_TYPE.ADMIN) &&
            setCategoriesOptions?.length === 0 &&
            searchInfo?.length === 0 && <NodataImage message="No post found" />}

          {posts?.length === 0 &&
            accountType !== ACCOUNT_TYPE.WATCHER &&
            getAccountType() !== "" &&
            getAccountType() !== ACCOUNT_TYPE.ADMIN &&
            setCategoriesOptions?.length === 0 &&
            searchInfo?.length === 0 && (
              <div className="text-center py-16 animate-fade-in">
                <h3 className="text-xl font-medium text-gray-600 mb-4">
                  No posts yet
                </h3>
                <p className="text-gray-500 mb-6">
                  Create your first blog post to get started
                </p>
                <Link href="/blogs/new">
                  <Button>Create New Post</Button>
                </Link>
              </div>
            )}
        </div>
      </main>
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
      {accountType == ACCOUNT_TYPE.WATCHER && <Footer />}
    </div>
  );
};

export default BlogList;
