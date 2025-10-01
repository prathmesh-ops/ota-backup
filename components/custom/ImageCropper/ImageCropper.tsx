//@ts-nocheck
import React, { useState, useCallback, useEffect } from "react";
import Cropper, { Area, Point, Crop } from "react-easy-crop";
import { Save, X } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ImageCropperProps {
  imageSrc: string |null;
  aspect: number;
  shape?: "rect" | "circle";
  onCropComplete: (croppedImage: string) => void;
  onClose: () => void;
}

const createImage = (url: string): Promise<HTMLImageElement> =>
  new Promise((resolve, reject) => {
    const image = new Image();
    image.addEventListener("load", () => resolve(image));
    image.addEventListener("error", (error) => reject(error));
    image.setAttribute("crossOrigin", "anonymous");
    image.src = url;
  });

const getCroppedImg = (
  imageUrl: string,
  pixelCrop: Area,
  rotation = 0
): Promise<string> => {
  const image = new Image();
  image.src = imageUrl;

  const canvas = document.createElement("canvas");
  const ctx = canvas.getContext("2d");

  return new Promise((resolve, reject) => {
    image.onload = () => {
      const { width, height, x, y } = pixelCrop;
      if (isNaN(width) || isNaN(height) || isNaN(x) || isNaN(y)) {
        reject(new Error("Pixel crop dimensions are invalid"));
        return;
      }

      canvas.width = width;
      canvas.height = height;

      ctx.translate(width / 2, height / 2);
      ctx.rotate((rotation * Math.PI) / 180);
      ctx.translate(-width / 2, -height / 2);

      ctx.drawImage(image, x, y, width, height, 0, 0, width, height);

      const croppedImageUrl = canvas.toDataURL("image/jpeg");
      resolve(croppedImageUrl);
    };

    image.onerror = (err) => {
      reject(err);
    };
  });
};

const ImageCropper: React.FC<ImageCropperProps> = ({
  imageSrc,
  aspect,
  shape,
  onCropComplete,
  onClose,
}) => {
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [imageUrl, setImageUrl] = useState("");
  const [loadedImage, setLoadedImage] = useState<HTMLImageElement | null>(null);
  const [isCropping, setIsCropping] = useState(true);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const [loading, setLoading] = useState(true); // Add loading state

  useEffect(() => {
    setImageUrl(imageSrc);
    setLoading(true); // Set loading to true when imageSrc changes
  }, [imageSrc]);

  useEffect(() => {
    const loadImage = async () => {
      try {
        const image = await createImage(imageUrl);
        setLoadedImage(image);
      } catch (error) {

      } finally {
        setLoading(false); // Set loading to false after image is loaded
      }
    };

    if (imageUrl) {
      loadImage();
    }
  }, [imageUrl]);

  const onCropChange = useCallback((newCrop: Crop) => {
    setCrop(newCrop);
  }, []);

  const onZoomChange = useCallback((newZoom: number) => {
    setZoom(newZoom);
  }, []);

  const handleCropCompleteAfterSave = useCallback(async () => {
    try {
      if (croppedAreaPixels) {
        const croppedImage = await getCroppedImg(imageUrl, croppedAreaPixels);
        onCropComplete(croppedImage);
      }
    } catch (e) {

    }
  }, [croppedAreaPixels, imageUrl, onCropComplete]);

  const handleCropComplete = (croppedArea: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  const handleClose = useCallback(() => {
    setImageUrl("");
    setIsCropping(false);
    if (onClose) {
      onClose();
    }
  }, [onClose]);

  if (!isCropping) {
    return null;
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center max-h-screen bg-black bg-opacity-50 z-50">
      <div className="max-w-5xl w-fit h-fit mx-auto overflow-hidden bg-white p-4 rounded-lg relative">
      
        <div className={`${shape === "circle" ? "circle" : ""} relative pt-2`}>
          <div className="w-[450px] h-[450px]">
            {loading ? (
              <div className="flex items-center justify-center h-full">
                <div className="loader">Loading...</div>{" "}
                {/* Add your loader component here */}
              </div>
            ) : (
              <Cropper
                image={imageUrl}
                crop={crop}
                zoom={zoom}
                aspect={aspect}
                cropShape={shape === "circle" ? "round" : "rect"}
                onCropChange={onCropChange}
                onCropComplete={handleCropComplete}
                onZoomChange={onZoomChange}
              />
            )}
          </div>
        </div>

        <div className="relative flex justify-end items-center mt-4 gap-2">
          <Button type="button" variant={"outline"} onClick={handleClose}>
            Cancel
          </Button>

          <Button type="button" onClick={handleCropCompleteAfterSave} className="w-24">
            {" "}
            Save 
          </Button>
        </div>
      </div>
    </div>
  );
};

export default ImageCropper;
