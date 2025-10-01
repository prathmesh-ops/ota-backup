import React, { useCallback, useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Loader2, Search } from "lucide-react";
import { AdminChannelCard } from "./AdminTableclistCard";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router"; // Import useNavigate
import ChannelsSkeletonLoader from "@/components/skelton_loader/ChannelListPageLoader";
import Image from "next/image";
import Loader from "@/components/common/Loader";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { slugify } from "@/utils/text_utils";

interface IndexProps {
  handleOpenModal: any;
  handleCloseModal: () => void;
}

const dummyCreators = [
  "John Doe",
  "Jane Smith",
  "Michael Johnson",
  "Emily Davis",
];
const types = ["Public", "Private"];

const ChannelList = ({ handleOpenModal, handleCloseModal }: IndexProps) => {
  const router = useRouter(); // Initialize useNavigate

  const [searchTerm, setSearchTerm] = useState("");
  const [channelSearchTerm, setChannelSearchTerm] = useState("");
  const [creatorSearchTerm, setCreatorSearchTerm] = useState("");
  const [selectedCreators, setSelectedCreators] = useState<string[]>([]);
  const [selectedTypes, setSelectedTypes] = useState<any>("All Types");

  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [channels, setChannels] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchQueryCreator, setSearchQueryCreator] = useState("");
  const [planType, setPlanType] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingSearch, setLoadingSearch] = useState(false);
  const allSelected = selectedTypes.length === types.length;
  const [creators, setCreators] = useState([]);
  const loaderRef = useRef(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [scrollLoading, setScrollLoading] = useState<boolean>(false);
  const [isFirstRender, setIsFirstRender] = useState<boolean>(false);
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const isIndeterminate =
    selectedTypes.length > 0 && selectedTypes.length < types.length;

  const toggleTypes = (item: any) => {
    setSelectedTypes(item);
  };

  const toggleSelectAll = () => {
    setSelectedTypes("");
  };

  const filteredCreators = creators.filter((creator: any) =>
    creator.name.toLowerCase().includes(creatorSearchTerm.toLowerCase())
  );

  const toggleItem = (creator: any) => {
    setSelectedCreators((prev) =>
      prev?.some((c: any) => c.id === creator.id)
        ? prev.filter((c: any) => c.id !== creator.id)
        : [...prev, creator]
    );
  };

  const fetchAdminChennellList = async (search = false, append = false) => {
    const crArray = selectedCreators.map((user: any) => user.id);
    if (search) setSearchLoading(true);
    else if (append) setScrollLoading(true);
    else setLoading(true);
    try {
      const result = await Api.fetchAdminChannelList(
        page,
        10,
        searchQuery,
        selectedTypes === "All Types" ? null : selectedTypes,
        [...crArray]
      );
      if (result?.data?.channels && Array.isArray(result.data.channels)) {
        const data = result.data.channels;

        if (data.length > 0) {
          setIsFirstRender(false);
          if (append) {
            //@ts-ignore
            setChannels((prevChannels) => [...prevChannels, ...data]);
          } else {
            setChannels(data); // Set fetched data
          }
          setHasMore(data.length >= 5); // Assume 5 is the page size
        } else if (crArray.length > 0 && data.length === 0 && page === 1) {
          setHasMore(false);
          setChannels([]);
        } else if (data.length === 0 && page === 1 && searchQuery) {
          setHasMore(false);
          setChannels([]);
        } else {
          setHasMore(false); // No more data to fetch
        }
        setTotalPages(result.data.totalPages || 1);
      } else {
        if (!search && !append && page == 1) {
          setIsFirstRender(true);
        }
        if (search) {
          setChannels([]);
        }
        if (page == 1) {
          setChannels([]);
        }
        setHasMore(false); // Set an empty array if data is not valid
      }
      setLoading(false);
    } catch (error) {
      setChannels([]); // Set empty array to prevent map error
      setLoading(false);
    } finally {
      if (search) setSearchLoading(false);
      else if (append) setScrollLoading(false);
      else setLoading(false); // Turn off loading
    }
  };
  const fetchAccountsList = async () => {
    try {
      const result = await Api.fetchAccountslList(
        page,
        20,
        creatorSearchTerm,
        null,
        ACCOUNT_TYPE?.CREATOR
      );
      if (result?.data?.users) {
        //@ts-ignore
        setCreators([...result.data.users]); // Ensure state updates
        setLoadingSearch(false);
      } else {
        setCreators([]); // Fallback to empty list
        setLoadingSearch(false);
      }
    } catch (error) {

      setCreators([]);
      setLoadingSearch(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchAdminChennellList();
  }, [planType, currentPage, types, selectedTypes, selectedCreators]);
  useEffect(() => {
    setLoadingSearch(true);
    setCreators([]);
    fetchAccountsList();
  }, [creatorSearchTerm]);
  const lastChannelElementRef = useCallback(
    (node: any) => {
      if (loading) return;
      if (observer.current) observer.current?.disconnect();
      observer.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setPage((prevPage) => prevPage + 1);
        }
      });
      if (node) observer?.current.observe(node);
    },
    [loading, hasMore]
  );
  useEffect(() => {
    if (page > 1) {
      fetchAdminChennellList(false, true);
    }
  }, [page]);
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }

    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchAdminChennellList(true, false);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      setPage(1); // Reset to first page
      fetchAdminChennellList(false, false); // Fetch without search
    }
  }, [searchQuery]);
  // Navigate to the channel details page
  const handleChannelClick = (channelId: string) => {
    router.push(`/admin/channel/${channelId}`); // Navigate to the details page with channel ID
  };
  useEffect(() => {
    
  }, [creators]);
  return (
    <>
      <h1 className="text-2xl font-semibold capitalize text-white mb-4">
        Channels
      </h1>
      <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
        <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
          {/* Search Input */}
          <div className="relative w-full !h-[32px] flex items-center">
            <Input
              type="text"
              placeholder="Search for channels"
              className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
              value={searchQuery}
              onChange={(e) => {
                setPage(1);
                setSearchQuery(e.target.value);
              }}
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Search className="text-[#8A8A8A] w-3 h-4 " />
            </div>
          </div>
          <div className="relative w-[180px]">
            <Select
              defaultValue="All Types"
              value={selectedTypes}
              onValueChange={toggleTypes}
            >
              <SelectTrigger className="bg-white text-[#303030] !h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="All Types">All Types</SelectItem>
                <SelectItem value="public">Public</SelectItem>
                <SelectItem value="private">Private</SelectItem>
              </SelectContent>
            </Select>
          </div>
          {/* Multi-Select with Search */}
          <div className="relative w-[180px]">
            <Select>
              <SelectTrigger className="bg-white text-[#303030] !h-8">
                <SelectValue placeholder="All Creators">
                  {selectedCreators.length
                    ? `${selectedCreators.length} Selected`
                    : "All Creators"}
                </SelectValue>
              </SelectTrigger>
              <SelectContent>
                <div className="p-2">
                  <Input
                    type="text"
                    value={creatorSearchTerm}
                    onChange={(e) => setCreatorSearchTerm(e.target.value)}
                    placeholder="Search creators"
                    className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#8A8A8A] px-3"
                  />
                </div>
                <div
                  key={creators.length}
                  className="max-h-[200px] overflow-auto"
                >
                  {creators.map((creator: any) => {
                    return (
                      <div
                        key={creator.id}
                        className="flex items-center justify-between p-2 hover:bg-gray-100 cursor-pointer"
                        onClick={() => toggleItem(creator)}
                      >
                        <span className="text-sm text-[#303030]">
                          {creator?.name}
                        </span>
                        <input
                          type="checkbox"
                          checked={selectedCreators.some(
                            (item: any) => item?.name === creator.name
                          )}
                          onChange={() => toggleItem(creator)}
                          className="w-4 h-4 rounded-sm accent-blue-600"
                        />
                      </div>
                    );
                  })}
                  {creators?.length <= 0 && !loadingSearch && (
                    <div className="flex items-center justify-between p-2 text-sm text-[#303030] hover:bg-gray-100">
                      No search results found
                    </div>
                  )}
                  {loadingSearch && (
                    <div className="h-[50px] flex flex-row justify-center items-center">
                      <Loader2 />
                    </div>
                  )}
                </div>
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="flex flex-wrap gap-2 px-4 border-b border-[#E5E7EB] pb-2 w-full">
          {[...selectedCreators].map((item: any, index) => (
            <span
              key={`${item.name}-${item.id}-${index}`}
              className={`${"bg-blue-100 text-blue-600"} font-medium px-3 py-1 rounded-xl text-xs flex items-center gap-1`}
            >
              <span>Creator: {item.name}</span>
              <button
                onClick={(e: any) => {
                  e.stopPropagation();
                  toggleItem(item);
                }}
                className={`${"text-blue-600 hover:text-blue-800"}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>

        {/* Channel Cards */}
        {loading ? (
          <ChannelsSkeletonLoader />
        ) : channels.length > 0 ? (
          channels.map((channel: any, index: any) => {
            if (channels.length === index + 1) {
              return (
                <div
                  key={channel.id}
                  ref={lastChannelElementRef}
                  className="border-b border-[#E5E7EB] px-5 hover:bg-slate-50"
                  onClick={() =>
                    router.push(
                      {
                        pathname: `/admin/channel/${channel?.id}`,
                        query: {
                          admin_channel_profile_name: channel?.name,
                          admin_channel_profile_id: channel?.id,
                        },
                      },
                      `/admin/channel/${channel?.id}`, // This is the URL that will be shown in the browser
                      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                    )
                  } // Trigger the navigation on click
                >
                  <AdminChannelCard
                    channel={channel}
                    // handleClick={() => }
                  />
                </div>
              );
            } else {
              return (
                <div
                  key={`${channel.id}-${index}`}
                  className="border-b border-[#E5E7EB] px-5 hover:bg-slate-50"
                  onClick={() =>
                    router.push(
                      {
                        pathname: `/admin/channel/${channel?.id}`,
                        query: {
                          admin_channel_profile_name: channel?.name,
                          admin_channel_profile_id: channel?.id,
                        },
                      },
                     `/admin/channel/${channel?.id}`, // This is the URL that will be shown in the browser
                      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                    )
                  }
                >
                  <AdminChannelCard
                    channel={channel}
                    // handleClick={() => }
                  />
                </div>
              );
            }
          })
        ) : (
          <div className="bg-white p-8 rounded-lg shadow-lg text-center h-[80.5vh] flex items-center justify-center flex-col">
            <Image
              src="/images/empty_model.png" // Replace with your image path
              alt="No Channels"
              objectFit="none"
              width={200}
              height={200}
            />
            <h2 className="text-xl font-bold mb-4 text-slate-700 mt-5">
              {`No channels found`}{" "}
            </h2>
          </div>
        )}
        {hasMore && (
          <div ref={loaderRef} className="flex justify-center ">
            {scrollLoading && (
              <>
                {" "}
                <div className="w-10 h-10 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin my-4"></div>
              </>
            )}
          </div>
        )}
      </div>
    </>
  );
};

export default ChannelList;
