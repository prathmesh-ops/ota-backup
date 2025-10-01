import React, { useCallback, useEffect, useRef, useState } from "react";
import MuxUploader, {
  MuxUploaderProps,
  MuxUploaderDrop,
  MuxUploaderFileSelect,
} from "@mux/mux-uploader-react";
import MuxPlayer from "@mux/mux-player-react";
import { Button } from "../ui/button";
import { Play, X } from "lucide-react";
import VideoPlayer from "./muxVideoPlayer";
import { FileUpload } from "../uploadVideo";

const MuxVideoUpload = ({isPreview,setVideoFileData,videoFileData,titleInfo,uploadedVideoId,setUploadedVideoId,setDuration}:any) => {
  const [assetIs, setAssetId] = useState<string>("");
  const [videoFile, setVideoFile] = useState<any>(null);
  const [videoUploadResponse, setVideoUploadResponse] = useState<any>(null);
 useEffect(()=>{

 },[videoFileData])
  return (
    <div>
      <div className="mt-4">
      
        {!uploadedVideoId && (
          <FileUpload setDuration={setDuration} setVideoFileInfo={setVideoFile} setVideoFileData={setVideoFileData} videoFileData={videoFileData} titleInfo={titleInfo}/>
        )}
      </div>
{isPreview && <VideoPlayer setVideoFile={setVideoFile} setVideoFileData={setVideoFileData} titleInfo={titleInfo} videoFile={videoFile} uploadedVideoId={uploadedVideoId} setUploadedVideoId={setUploadedVideoId}/>}
    </div>
  );
};

export default MuxVideoUpload;
