import React, {
  useState,
  useEffect,
  useRef,
  useCallback,
  ReactNode,
} from "react";
import Heading from "@/components/Heading";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRouter } from "next/router";
import Loader from "@/components/common/Loader";
import CreateChannelPopUp from "@/components/model/CreateChannelPopUp";
import { withPrivate } from "@/utils/routeProtect";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Filter, SearchIcon } from "lucide-react";
import { Input } from "@/components/ui/input";
import Id from "./[id]";
import ChannelLimitModal from "@/components/common/ChannelLimitModal";
import { ChannelCard } from "@/components/channel/ChannelCard";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { formatText, slugify } from "@/utils/text_utils";

interface ChannelData {
  id: number;
  name: string;
  price: number;
  image: string;
  video_count: string;
  members: string;
  views: string;
  tags: string[];
  privacy_type: string;
  unique_url: string;
  thumbnail_url: string;
  membership_fee: number;
}

interface IndexProps {
  handleOpenModal: (content: ReactNode) => void;
  handleCloseModal: () => void;
}

const Index = ({ handleOpenModal, handleCloseModal }: IndexProps) => {
  const { refreshChannel, setChannelDetail } = useGlobal();
  const [channels, setChannels] = useState<ChannelData[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchLoading, setSearchLoading] = useState<boolean>(false);
  const [scrollLoading, setScrollLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<any>(null);
  const [selectedOption, setSelectedOption] = useState<string>("All Statuses");
  const [page, setPage] = useState<number>(1);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [isFirstRender, setIsFirstRender] = useState<boolean>(false);
  const router = useRouter();
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [showLimitChannel, setSHowLImitChannel] = useState(false);
  const loaderRef = useRef(null);
  const observer = useRef<IntersectionObserver | null>(null);
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  useEffect(() => {
    // Redirect to /video-creator-dashboard if the current path is not /video-creator-dashboard
    const savedAccountType: any = localStorage.getItem("userInfo");

    if (savedAccountType) {
      const jsonSavedAccountType = JSON.parse(savedAccountType);
      if (
        jsonSavedAccountType &&
        jsonSavedAccountType?.account_type === ACCOUNT_TYPE?.WATCHER
      ) {
        router.push("/");
      }
    }
  }, [router.pathname]);
  const fetchChannels = async (search = false, append = false) => {

    if (search) setSearchLoading(true);
    else if (append) setScrollLoading(true);
    else setLoading(true);

    try {
      const privacyType =
        selectedOption === "All Statuses" ? null : selectedOption;
      const response = await Api.getChannelList(
        page,
        10,
        search ? searchQuery : null,
        privacyType
      );
      if (response.status) {

        const data = response.data.channels;

        if (data.length > 0) {
          setIsFirstRender(false);
          if (append) {
            setChannels((prevChannels) => [...prevChannels, ...data]);
          } else {
            setChannels(data); // Set fetched data
          }
          setHasMore(data.length >= 5); // Assume 5 is the page size
        } else {
          setHasMore(false); // No more data to fetch
        }
      } else {
        console.error(
          "Error fetching channels:response.data.message",
          response.data
        );

        if (
          !search &&
          !append &&
          page == 1 &&
          selectedOption == "All Statuses"
        ) {
          setIsFirstRender(true);
        }
        if (search || selectedOption !== "All Statuses") {
          setChannels([]);
        }
        if (selectedOption !== "All Statuses" && page == 1) {
          setChannels([]);
        }
        setHasMore(false); // Stop fetching more data on error
      }
    } catch (error) {

      setHasMore(false); // Stop fetching more data on error
    } finally {
      if (search) setSearchLoading(false);
      else if (append) setScrollLoading(false);
      else setLoading(false); // Turn off loading
    }
  };

  const handleCreateChannel = () => {
    if (
      Number(
        userData?.package?.features.filter(
          (item: any) => item.feature_key === "channel_limit"
        )?.[0].feature_value
      ) === channels.length
    ) {
      setSHowLImitChannel(true);
    } else {
      handleOpenModal(<CreateChannelPopUp closeIcon={handleCloseModal} />);
    }
  };

  useEffect(() => {


    fetchChannels();
  }, [selectedOption]);

  useEffect(() => {

    setPage(() => 1);
    fetchChannels();
    // if (selectedOption != "All Statuses") {
    //   setSelectedOption("All Statuses")
    // }
  }, [refreshChannel]);

  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchChannels(true);
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      fetchChannels();
    }
  }, [searchQuery]); // eslint-disable-next-line react-hooks/exhaustive-deps

  const handleClick = (channel: any) => {

    router.push(
      {
        pathname: `/channel/${slugify(channel.name,channel.id)}`,
        query: {
          channel_id: channel.id,
          channel_name: channel.name,
          description: channel.description,
          // Add other relevant details as needed
        },
      },
      `/channel/${slugify(channel.name,channel.id)}`, // This is the URL that will be shown in the browser
      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
    );
    setChannelDetail(channel);

  };
  useEffect(() => {
    if (channels.length > 0) {
      channels.forEach(channel => {
        router.prefetch(`/channel/${slugify(channel.name,channel.id)}`);
      });
    }
  }, [channels]);
  const handleSearch = (event: React.ChangeEvent<HTMLInputElement>) => {

    setPage(1);

    setSearchQuery(event.target.value || null);
  };

  const handleSelectChange = (value: string) => {

    setPage(() => 1);
    setSearchQuery(null);
    setSelectedOption(value);
  };

  const handleChannelDeleted = () => {
    // Refresh the channel list after a channel is deleted
    setPage(1);
    setSearchQuery(null);
    setSelectedOption("All Statuses");
    fetchChannels();
  };

  const [isMobile, setIsMobile] = useState<boolean>(false);

  useEffect(() => {
    const handleResize = () => {
      setIsMobile(window.innerWidth < 640);
    };
    window.addEventListener("resize", handleResize);
    handleResize(); // Check on mount
    return () => window.removeEventListener("resize", handleResize);
  }, []);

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
      fetchChannels(false, true);
    }
  }, [page]);



  return (
    <div className="flex justify-center bg-transparent h-full mt-2">
      <div className="h-full w-full">
        {/* Header Section */}
        <div className="flex justify-between items-center mb-3">
          <h1 className="text-2xl font-bold text-white">Channels</h1>

          <Button
            className="!px-4 !py-3 !h-fit"
            type="button"
            onClick={handleCreateChannel}
            disabled={loading}
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-plus sm:!w-4 sm:!h-4 !w-5 !h-5"
            >
              <path d="M5 12h14" />
              <path d="M12 5v14" />
            </svg>{" "}
            <span className="sm:block hidden">Create Channel </span>
          </Button>
        </div>

        {/* Search and Filter Section */}

        <div className="bg-white rounded-lg overflow-hidden w-full pt-2">
          {isFirstRender && !loading ? (
            <div className="bg-white p-8 rounded-lg shadow-lg text-center h-[80.5vh] flex items-center justify-center flex-col">
              <Image
                src="/images/empty_model.png" // Replace with your image path
                alt="No Channels"
                objectFit="none"
                width={200}
                height={200}
                quality={75}
              />
              <h2 className="text-xl font-bold mb-4 text-slate-700 mt-5">
                Create your first Channel
              </h2>
              <Button type="button" onClick={handleCreateChannel}>
                + Create Channel
              </Button>
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center w-full px-5 pt-3">
                <div className="relative flex items-center w-[85%]">
                  <SearchIcon className="absolute left-5 text-gray-500 sm:w-4 w-4 max-sm:left-2" />{" "}
                  {/* Search Icon */}
                  <Input
                    type="text"
                    placeholder="Search for Channels"
                    value={searchQuery || ""}
                    onChange={handleSearch}
                    className="px-10 py-2 border border-[#D1D5DB] rounded-lg sm:pl-12 pl-8 !h-8"
                  />
                </div>

                <div className="w-[15%] ml-2">
                  <Select
                    value={selectedOption}
                    onValueChange={handleSelectChange}
                  >
                    <SelectTrigger className="w-full bg-white text-[#303030] border border-[#D1D5DB] rounded-lg !h-8">
                      {isMobile ? (
                        <Filter size={25} />
                      ) : (
                        <SelectValue placeholder="All types" />
                      )}
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="All Statuses">All Types</SelectItem>
                      <SelectItem value="public">Public </SelectItem>
                      <SelectItem value="private">Private </SelectItem>
                      {/* <SelectItem value="exclusive">Exclusive</SelectItem> */}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Main Content */}
              <div className="w-full">
                {loading && !searchQuery ? (
                  <Loader />
                ) : (
                  <div className="bg-white text-[#303030] rounded-lg overflow-hidden w-full">
                    {searchLoading ? (
                      <Loader />
                    ) : channels.length === 0 ? (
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
                    ) : (
                      <div className=" overflow-y-visible min-h-[80.5vh]  ">
                        {channels?.map((channel, index) => {
                          if (channels.length === index + 1) {
                            return (
                              <div
                                ref={lastChannelElementRef}
                                key={`${channel.id}-${index}`}
                                className="border-b border-[#E5E7EB] px-5 hover:bg-slate-50"
                              >
                                <ChannelCard
                                  channel={channel}
                                  handleClick={() => handleClick(channel)}
                                  showDeleteButton={true}
                                  onChannelDeleted={handleChannelDeleted}
                                />
                              </div>
                            );
                          } else {
                            return (
                              <div
                                key={`${channel.id}-${index}`}
                                className="border-b border-[#E5E7EB] px-5 hover:bg-slate-50"
                              >
                                <ChannelCard
                                  channel={channel}
                                  handleClick={() => handleClick(channel)}
                                  showDeleteButton={true}
                                  onChannelDeleted={handleChannelDeleted}
                                />
                              </div>
                            );
                          }
                        })}
                        {hasMore && (
                          <div ref={loaderRef} className="flex justify-center ">
                            {scrollLoading && (
                              <>
                                {" "}
                                <div className="w-12 h-12 border-4 border-red-500 border-solid border-t-transparent rounded-full animate-spin "></div>
                              </>
                            )}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </>
          )}
        </div>
        <ChannelLimitModal
          title="Channel Limit Reached"
          subText="You’ve reached the maximum number of channels allowed under your current plan."
          open={showLimitChannel}
          onOpenChange={() => setSHowLImitChannel(false)}
        />
      </div>
    </div>
  );
};

export default Index;
