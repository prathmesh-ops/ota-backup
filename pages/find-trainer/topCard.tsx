import ProfileCard from "@/components/cards-layout/ProfileCard";
import NodataImage from "@/components/common/NodataImage";
import ProfileCardLoader from "@/components/skelton_loader/ProfileCardLoader";
import { Input } from "@/components/ui/input";
import { useGlobal } from "@/context/gloabl-context";
import { useCategories } from "@/customHooks/useCategory";
import useCreatorList from "@/customHooks/useCreator";
import { Search, X } from "lucide-react";
import { useRouter } from "next/router";
import React, { useEffect, useState } from "react";

const tags = [
  "Business and Strategy",
  "Real estate pricing",
  "Best performing employees",
  "Real estate pricing",
  "Business and Strategy",
  "Real estate pricing",
  "Best performing employees",
  "Real estate pricing",
  "Best performing employees",
];

const TopCard = () => {
  const [activeTags, setActiveTags] = useState([]);
  const router = useRouter();
  const [searchInfo, setSearchInfo] = useState("");
  const [data, setData] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const {
    data:categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();
  const {
    creators,
    loading: loadingCreators,
    error: errorCreators,
    limit: creatorLimit,
    search,
    updateSearch,
    setLimit,
    refetch,
    total,
  } = useCreatorList({
    initialSearch: searchInfo,
    initialLimit: 10,
    initialCategoryId: categoryId,
    is_video_uploaded:true
  });

  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const { setSearchTitle } = useGlobal();

  const onSelect = (tag: any) => {
    //@ts-ignore
    setActiveTags((prevTags: any) => {
      if (prevTags.some((item: any) => item.id === tag.id)) {
        return prevTags; // Prevent duplicates
      }
      return [...prevTags, tag];
    });
  };
  useEffect(() => {
    const result = activeTags.map((item: any) => item.id).join(",");
    setCategoryId(result);
  }, [activeTags]);
  //   ${
  //     activeTags?.includes(tag) ? "active" : ""
  //   }
  const handleViewAll = () => {
    let heading = "Popular Creators";
    let category = "profiles";
    let accessType = "";
    const searchTitle = {
      heading,
      category,
    };
    setSearchTitle({ heading, category, accessType });
    localStorage.setItem("searchTitle", JSON.stringify(searchTitle));

    router.push("/view_more");
  };

  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchInfo) {
      const timeout = setTimeout(() => {
        refetch();
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      refetch();
    }
  }, [searchInfo]);
  useEffect(() => {
    // if (debounceTimeout) {
    //     clearTimeout(debounceTimeout);
    //   }
    //   if (activeTags) {
    //     const timeout = setTimeout(() => {
    refetch();
    //     }, 500); // Debounce delay of 500ms
    //     setDebounceTimeout(timeout);
    //   } else {
    //     refetch();
    //   }
  }, [categoryId]);
  useEffect(() => {
    //@ts-ignore
    setData(creators);
  }, [creators]);
  const removeTag = (tag: any) => {
    setActiveTags((prevTags: any) => {
      const updatedTags = prevTags.filter((item: any) => item.id !== tag.id);
      return updatedTags;
    });
  };
  useEffect(() => {
    const result = activeTags.map((item: any) => item.id).join(",");
    setCategoryId(result);
  }, [activeTags]);
  return (
    <>
      <div>
        {/* Animated circles */}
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
          <div className="relative z-10 container mx-auto px-4 pt-24">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="md:text-5xl text-4xl font-bold mb-4 tracking-wider">
                Reach your <span className="text-[#D71E3A]">goals</span> faster
                <br />
                with expert <span className="text-[#D71E3A]">trainers</span>
              </h1>

              {/* Search container */}
              <div className="mt-12">
                <div className="search-container rounded-lg md:p-6 p-2">
                  <div className="relative">
                    <Search className="absolute w-[24px] h-[24px] left-3 top-3 text-[#B5B5B5] z-10" />
                    <Input
                      type="text"
                      onChange={(e) => setSearchInfo(e.target.value)}
                      placeholder="Search name"
                      value={searchInfo}
                      className="w-full h-[48px] pl-10 bg-[#FFFFFF12] backdrop-blur-lg border-[#5C5C5C] focus:border-[#D71E3A] text-white placeholder:text-gray-400 rounded-3xl"
                    />
                    {searchInfo?.length > 0 && (
                      <X
                        onClick={() => setSearchInfo("")}
                        className="absolute w-[24px] h-[24px] right-3 top-1/4 text-[#B5B5B5] z-10 cursor-pointer"
                      />
                    )}
                  </div>

                  {/* Tags */}
                  <div className="mt-6">
                    <p className="text-sm text-gray-400 mb-3 text-start">
                      Choose category
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {categories?.map((tag: any, index: any) => {
                        return (
                          <button
                            key={index}
                            onClick={() => onSelect(tag)}
                            className={`tag-pill flex flex-row px-4 py-2 items-center gap-1 rounded-full border border-[#5C5C5C] hover:border-[#D71E3A] text-sm 
                        ${
                          //@ts-ignore
                          activeTags && activeTags?.includes(tag)
                            ? "active"
                            : ""
                        }
                      `}
                          >
                            <div
                              className={`${
                                //@ts-ignore
                                activeTags && activeTags?.includes(tag)
                                  ? ""
                                  : "text-[#B5B5B5]"
                              }`}
                            >
                              {tag.name}
                            </div>
                            {
                              //@ts-ignore
                              activeTags && activeTags?.includes(tag) && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    removeTag(tag);
                                  }}
                                  className=" rounded-full bg-transparent text-muted-foreground hover:bg-transparent hover:scale-110 active:scale-90"
                                >
                                  <X className="h-4 w-4 text-[#B5B5B5]" />
                                </button>
                              )
                            }
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-gray-50 pt-8 md:px-14 px-4 pb-8">
        <div className="max-w-[1700px] mx-auto">
          <div className="text-black text-[32px] font-bold font-inter">
            Creators{" "}
            <span className="text-[20px] text-gray-400 font-semibold font-inter">
              ({total})
            </span>
          </div>
          <div className=" mt-4 slider-card-width">
            {loadingCreators ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {Array.from({ length: 10 }, (_, index) => (
                  <div key={index}>
                    <ProfileCardLoader height="303px" width="320px" />
                  </div>
                ))}
              </div>
            ) : errorCreators ? (
              <p>Error loading creators</p>
            ) : data.length === 0 ? (
              <NodataImage message="No creators found" />
            ) : (
              <div className="grid grid-cols-[repeat(auto-fit,_minmax(290px,_1fr))] gap-4 lg:gap-6 2xl:gap-8 py-2">
                {data?.slice(0, 8)?.map((data, index) => (
                  <div
                    className="max-sm:flex max-sm:justify-center"
                    key={index}
                  >
                    <ProfileCard profile={data} />
                  </div>
                ))}
              </div>
            )}
            {total > 8 && (
              <button
                onClick={() => handleViewAll()}
                className="bg-transparent border border-1 border-gray-700 text-black px-5 py-2 mt-7 ml-2 h-10 rounded-md text-sm font-semibold hover:bg-gray-700 hover:text-white transition"
              >
                View More Creators
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default TopCard;
