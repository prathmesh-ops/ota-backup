import React from "react";
import SeriesCard from "../cards-layout/SeriesCard";
interface playList {
  videosList: any;
  setIsPopupOpen: any;
  setSeiesId?: any;
  openEdit?:any
  setPlayListId?:any;
}
const PlayList = ({ videosList, setIsPopupOpen, setSeiesId,openEdit,setPlayListId }: playList) => {
  return (
    <div className="   grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 mt-4 p-6 pt-4   ">
      {videosList &&
        videosList?.map((video: any) => {
          return (
            <div key={video?.id}  className="">
              <SeriesCard
                setSeiesId={setSeiesId}
                setIsPopupOpen={setIsPopupOpen}
                video={video}
                videosList={videosList}
                openEdit={openEdit}
                setPlayListId={setPlayListId}
              />
            </div>
          );
        })}
    </div>
  );
};

export default PlayList;
