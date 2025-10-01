import Image from "next/image";
import React, { useEffect, useRef, useState } from "react";
import { Button } from "../ui/button";
import Loader from "../common/Loader";
import { Search } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Input } from "../ui/input";
import { useGlobal } from "@/context/gloabl-context";
import { useRouter } from "next/router";
import { MultiSelectPopup } from "./multiSelectPopup";
import { toast } from "react-toastify";
import Api from "@/services/ApiServices";
import PlayList from "./playList";
import SeriesPopUp from "../channel/SeriesPopUp";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import DeleteChannelDialog from "../channel/HidePopup";
import PlayListDeleteModal from "../common/PlayListDeleteModal";

const PlayListing = (channel:any) => {
  const router = useRouter();
  const { id, channelId } = router.query;
  const [page, setPage] = useState(1);
  const { setRefreshChannel, refreshChannel } = useGlobal();
  const { account_type } = useGlobal();
  const [limit] = useState(10);
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string | null>(null);
  const [videosList, setVideosList] = useState<any[]>([]);
  const [statusSelected, setStatusSelected] = useState<any>(null);
  const [typeSelected, setTypeSelected] = useState<any>(null);
  const [allList, setAllList] = useState<any>({});
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const [playListId, setPlayListId] = useState("");
  const [refreshPlayList, setRefreshPlayList] = useState(false);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isClient, setIsClient] = useState(false);
  const [seiesId, setSeiesId] = useState(null);
  const [isPopupOpenSeries, setIsPopupOpenSeries] = useState(false);
  const [isDialogOpenDelete, setIsDialogOpenDelete] = useState(false);
  const [playListDetails, setplayListDetails] = useState({});
  useEffect(() => {
    setIsClient(true);
  }, []);
  const handleCreatePlaylist = async (
    playlisTitle: any,
    seriesVideoList: any
  ) => {
    try {
      if (playListId) {
        const payload = {
          series_name: playlisTitle,
          series_description: "",
          channel_id:
            seriesVideoList.length > 0 ? seriesVideoList[0].channel_id : null,
          default_video_id: seriesVideoList[0].id,
          user_id:
            seriesVideoList.length > 0
              ? seriesVideoList[0].video_creator_id
              : null,
          videos: seriesVideoList.map((item: any, index: any) => ({
            video_id: item.video_id, // Use "id" as "video_id"
            order: index + 1, // Assign order starting from 3
          })),
        };
        const response = await Api.updatePlayList(playListId, payload);
        if (response?.status) {
          toast.success("Playlist Created Succsessfully");
        }
      } else {
        const payload = {
          series_name: playlisTitle,
          series_description: "",
          channel_id:
            seriesVideoList.length > 0 ? seriesVideoList[0].channel_id : null,
          default_video_id: seriesVideoList[0].id,
          user_id:
            seriesVideoList.length > 0
              ? seriesVideoList[0].video_creator_id
              : null,
          videos: seriesVideoList.map((item: any, index: any) => ({
            video_id: item.id, // Use "id" as "video_id"
            order: index + 1, // Assign order starting from 3
          })),
        };
        const response = await Api.createPlayList(payload);
        if (response?.status) {
          toast.success("Playlist Created Succsessfully");
        }
      }
    } catch {}
    finally{
      setRefreshPlayList(()=>!refreshPlayList);

    }
  };
  const handleTypeSelect = (value: any) => {
    const selectedValue = value;
    if (selectedValue === "all") {
      setTypeSelected(null);
    } else {
      setTypeSelected(value);
    }
  };
  const handleSelecteSelect = (value: any) => {
    const selectedValue = value;
    if (selectedValue === "all") {
      setStatusSelected(null);
    } else {
      setStatusSelected(value);
    }
  };
  useEffect(() => {
    if (!id) return;
    const fetchSeriesList = async () => {
      try {
        setLoading(true);
        if (account_type === "" || !account_type) {
          const response = await Api.getListSeriesPublic({
            page: 1,
            limit: 10,
            channel_id: router.pathname.includes("/creator/") ? channel.channel.id : channel.channel.id,
          });

          if (response.status) {
            setVideosList(response.data?.videoseries);
            setAllList(response?.data);
          } else {
            setVideosList([]);
          }
        } else {
          const response = await Api.getListSeries({
            page: 1,
            limit: 10,
            channel_id: router.pathname.includes("/creator/") ? channel.channel.id : channel.channel.id,
          });

          if (response.status) {
            setVideosList(response.data?.videoseries);
            setAllList(response?.data);
          } else {
            setVideosList([]);
          }
        }
      } catch (err) {
        setVideosList([]);
        setLoading(false);
      } finally {
        setLoading(false);
      }
    };
    fetchSeriesList();
  }, [id, refreshPlayList]);

  
  if (!isClient) return null;
  return (
    <div>
      <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
        <div className="relative w-full !h-[32px] flex itwms-center">
          {/* Input Field */}
          <Input
            type="text"
            placeholder="Search for playlist"
            onChange={(event) => setSearchQuery(event.target.value)}
            className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3" // Added left padding for the icon
          />

          {/* Search Icon */}
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Search className="text-[#8A8A8A] w-3 h-4 " />
          </div>
        </div>
        {/* <Select onValueChange={handleTypeSelect}>
          <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
            <SelectValue placeholder="All Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="free">Free</SelectItem>
            <SelectItem value="exclusive">Exclusive</SelectItem>
            <SelectItem value="membership">Included In Membership</SelectItem>
          </SelectContent>
        </Select>
        <Select defaultValue="" onValueChange={handleSelecteSelect}>
          <SelectTrigger className="w-[180px] bg-white text-[#303030] !h-[32px]">
            <SelectValue placeholder="All Status" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="published">Published</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
          </SelectContent>
        </Select> */}
        {isClient && account_type && account_type === ACCOUNT_TYPE?.CREATOR && (
          <Button
            onClick={() => {
              setPlayListId("");
              setIsPopupOpen(true);
            }}
            type="button"
            className="h-[32px] bg-primary-default"
          >
            + Create Playlist
          </Button>
        )}
      </div>
      {/* <div className="absolute border-2 top-[25px]"></div> */}
      {loading ? (
        <Loader />
      ) : isClient &&
        videosList?.length === 0 &&
        (allList || allList?.total_count === 0) &&
        account_type === ACCOUNT_TYPE?.CREATOR ? (
        <div className="bg-white p-8 rounded-lg text-center h-[80.5vh] flex items-center justify-center flex-col">
          <Image
            src="/images/empty_model.png" // Replace with your image path
            alt="No Channels"
            objectFit="none"
            width={200}
            height={200}
          />
          <>
            <h2 className="text-2xl font-bold mb-4 text-slate-700 mt-5">
              Create your first Playlist
            </h2>
            <Button
              onClick={() => setIsPopupOpen(true)}
              type="button"
              className="h-[32px] bg-primary-default"
            >
              + Create Playlist
            </Button>
          </>
        </div>
      ) : (
        <div>
          <PlayList
            setIsPopupOpen={setIsPopupOpenSeries}
            videosList={videosList}
            openEdit={setIsPopupOpen}
            setSeiesId={setSeiesId}
            setPlayListId={setPlayListId}
            setIsDialogOpenDelete={setIsDialogOpenDelete}
            setplayListDetails={setplayListDetails}
          />
          {(!allList ||
            Object.keys(allList).length === 0 ||
            allList.total === 0) && (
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
                  No playlist found.
                </h2>
              </div>
            </div>
          )}
        </div>
      )}
      <PlayListDeleteModal
        isOpen={isDialogOpenDelete}
        onClose={() => setIsDialogOpenDelete(false)}
        playListDetails={playListDetails}
        setRefreshPlayList={() => setRefreshPlayList(()=>!refreshPlayList)}
      />
      <MultiSelectPopup
        channelId={router.pathname.includes("/creator/") ? channel : channel}
        playListId={playListId}
        open={isPopupOpen}
        onOpenChange={setIsPopupOpen}
        onSubmit={handleCreatePlaylist}
      />
      <SeriesPopUp
        open={isPopupOpenSeries}
        onOpenChange={() => setIsPopupOpenSeries(false)}
        creatorId={id}
        playListId={seiesId}
      />
    </div>
  );
};

export default PlayListing;
