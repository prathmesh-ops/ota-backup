//@ts-nocheck
/* eslint-disable */

import { cn } from "@/lib/utils";
import {
  dataURLtoBlob,
  fetchPresignedUrl,
  isDataURL,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import Compressor from "compressorjs";
import { Upload, X } from "lucide-react";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { v4 as uuidv4 } from "uuid";
import ImageCropper from "../custom/ImageCropper/ImageCropper";

interface CropperImageProps {
  thumbnail_url?: string;
  setUploadedThumbnailUrl?: any;
}

const CropperImage: React.FC<CropperImageProps> = ({
  thumbnail_url,
  setUploadedThumbnailUrl,
}) => {
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState(null);

  const [isUploading, setIsUploading] = useState(false);
  const fileInputRefImage = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const handleThumbnailChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.target.files?.[0];
    if (file) {
      new Compressor(file, {
        quality: 0.6,
        success(result) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setImageSrc(reader.result as string);
            setIsCropping(true);
          };
          reader.readAsDataURL(result);
        },
        error(err) {

        },
      });
    } else {

    }
    if (fileInputRefImage.current) {
      fileInputRefImage.current.value = ""; // Reset the input value
    }
  };

  const handleThumbnailDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files[0];
    if (file) {
      new Compressor(file, {
        quality: 0.6,
        success(result) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setImageSrc(reader.result as string);
            setIsCropping(true);
          };
          reader.readAsDataURL(result);
        },
        error(err) {

        },
      });
    } else {

    }
    if (fileInputRefImage.current) {
      fileInputRefImage.current.value = ""; // Reset the input value
    }
  };

  const handleCropComplete = async (croppedImageUrl: string) => {
    setCroppedImage(croppedImageUrl);
    setImageSrc(croppedImageUrl);
    setIsCropping(false);
    // form.setValue("coverImage", croppedImageUrl);

    // Start image upload as soon as cropping is complete
    if (croppedImageUrl && isDataURL(croppedImageUrl)) {
      setIsUploading(true); // Set upload status to true
      try {
        const blob = await dataURLtoBlob(croppedImageUrl);
        const key = `public/${uuidv4()}.png`;
        const presignedUrl = await fetchPresignedUrl(key);
        const s3Url: any = await uploadFileToPresignedUrl(presignedUrl, blob);
        setUploadedImageUrl(s3Url);
        setUploadedThumbnailUrl(s3Url);
        toast.success("Thumbnail uploaded successfully");
      } catch (error) {
        toast.error("Error uploading image. Please try again.");
      } finally {
        setIsUploading(false); // Set upload status to false
      }
    }
  };

  const handleCloseCropper = () => {
    setIsCropping(false);
    setImageSrc(null);
  };

  const handleDragOver = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
  };

  useEffect(() => {
    if (thumbnail_url) {
      setCroppedImage(thumbnail_url);
      setUploadedThumbnailUrl(thumbnail_url);
    }
  }, [thumbnail_url]);

  return (
    <div>
      {isUploading ? (
        <div className="fixed inset-0 i  flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto ">
          <div className="w-12 h-12 border-4 border-primary-default border-solid border-t-transparent rounded-full animate-spin mb-4"></div>
        </div>
      ) : croppedImage ? (
        <div className="relative w-36 h-fit rounded-xl !mt-3">
          <img
            src={croppedImage}
            alt="Thumbnail preview"
            className="w-full h-32 object-cover rounded-xl border-2 border-[#CFD8DC]"
          />
          <button
            type="button"
            className="absolute -top-2 -right-2 text-white hover:text-white bg-primary hover:bg-primary/90 rounded-full p-1"
            onClick={() => {
              setCroppedImage(null);
              setUploadedThumbnailUrl(null);
            }}
          >
            <X className="h-4 w-4 font-bold" />
          </button>
        </div>
      ) : (
        <div
          className="mt-1"
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleThumbnailDrop}
        >
          <label
            htmlFor="thumbnail-upload-url"
            className={cn(
              "border rounded-lg p-8 transition-all duration-200 ease-in-out",
              "hover:border-primary hover:bg-primary/5",
              isDragging
                ? "border-primary bg-primary/5"
                : "border-[#CFD8DC] bg-[#F9FAFB]",
              "flex flex-col items-center justify-center gap-2 cursor-pointer"
            )}
          >
            <div className="text-center">
              <Upload className="mx-auto h-10 w-10 mt-2 text-gray-400" />
              <div className="mt-2 text-sm text-gray-600">
                <span className="font-semibold text-gray-500">
                  {isUploading ? (
                    "Uploading..."
                  ) : (
                    <>
                      Drag and Drop or <span className="underline">Browse</span>
                    </>
                  )}
                </span>
              </div>
            </div>
            <input
              id="thumbnail-upload-url"
              type="file"
              className="hidden"
              accept="image/*"
              onChange={handleThumbnailChange}
              ref={fileInputRefImage}
            />
          </label>
        </div>
      )}
      {isCropping && (
        <div className="border-2 border-red-700">
          <ImageCropper
            //@ts-ignore
            imageSrc={imageSrc}
            aspect={16 / 9}
            onCropComplete={handleCropComplete}
            onClose={handleCloseCropper}
          />
        </div>
      )}
    </div>
  );
};

export default CropperImage;
