import React from "react";
import { FileText, FileImage, File, Download } from "lucide-react";
import { cn } from "@/lib/utils";
import { Slide, toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Tooltip } from "react-tooltip";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Image from "next/image";

export interface DocumentCardProps {
  id: string;
  file_name: string;
  type?: string;
  className?: string;
  file_url?: any;
  videoDetails?: any;
  isBlog?: any;
}

const DocumentCard = ({
  id,
  file_name: name,
  className,
  file_url,
  videoDetails,
  isBlog = false,
}: DocumentCardProps) => {
  const handleDownload = async (url: string, name: string) => {
    try {
      // Notify user that download has started
      toast.info(`${name} is being downloaded...`, {
        position: "top-right",
        autoClose: 2000,
      });

      // Open file in a new tab

      if (typeof window !== "undefined") {
        window.open(url, "_blank");

        // Fetch the file as a blob to handle cross-origin downloads
        //@ts-ignore
        const response = await fetch(url, {
          mode: "cors", // optional, might help if server supports it
        });
        if (!response.ok) throw new Error("Network response was not ok");

        const blob = await response.blob();
        const blobUrl = window.URL.createObjectURL(blob);

        // Create a link to trigger the download
        const link = document.createElement("a");
        link.href = blobUrl;
        link.setAttribute("download", name || "download");
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        // Revoke the object URL to free up memory
        window.URL.revokeObjectURL(blobUrl);

        // Notify user of successful download
        toast.success(`${name} has been downloaded successfully!`, {
          position: "top-right",
          autoClose: 3000,
        });
      }
    } catch (error) {
      toast.error(`Failed to download ${name}. Please try again.`, {
        position: "top-right",
        autoClose: 3000,
      });
    }
  };
  // Determine file type based on filename extension or provided type
  const getFileType = () => {
    //@ts-ignore
    if (
      name.toLowerCase().endsWith(".png") ||
      name.toLowerCase().endsWith(".jpg") ||
      //@ts-ignore
      name.toLowerCase().endsWith(".jpeg")
    ) {
      return "image";
      //@ts-ignore
    } else if (name.toLowerCase().endsWith(".pdf")) {
      return "pdf";
    }
    return "other";
  };

  // Get appropriate icon based on file type
  const getFileIcon = () => {
    const fileType = getFileType();
    switch (fileType) {
      case "image":
        return (
          <div className="relative w-full h-full">
            <Image
              src={file_url || "/images/ontrack_logo.png"}
              alt={name}
              fill
              className="object-contain rounded-lg"
            />
          </div>
        );
      case "pdf":
        return (
          <FileText
            size={20}
            className="text-primary/70 transition-transform duration-300 group-hover:scale-110"
          />
        );
      default:
        return (
          <File
            size={20}
            className="text-primary/70 transition-transform duration-300 group-hover:scale-110"
          />
        );
    }
  };

  // Create a unique tooltip ID for this document
  const tooltipId = `download-tooltip-${id}`;
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const accountType =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  const downLoadAccessCondition = () => {
    return isBlog
      ? true
      : accountType === ACCOUNT_TYPE.CREATOR ||
          accountType === ACCOUNT_TYPE.ADMIN ||
          (videoDetails?.access_type === "membership" &&
            videoDetails?.is_purchased) ||
          (videoDetails?.access_type === "exclusive" &&
            videoDetails?.is_purchased) ||
          (videoDetails?.privacy_type === "private" &&
            videoDetails?.access_type === "free" &&
            accountType === ACCOUNT_TYPE.WATCHER) ||
          (videoDetails?.privacy_type === "public" &&
            videoDetails?.access_type === "free");
  };

  return (
    <Card
      className={cn(
        "group overflow-hidden transition-all duration-300 hover:shadow-md",
        className
      )}
    >
      <CardContent className="p-2">
        <div className="flex items-center w-full justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-10 !w-10 max-w-full flex items-center justify-center bg-primary/5 rounded-lg border border-red-200">
              {getFileIcon()}
            </div>
            <h3
              className={`font-medium text-[14px] text-wrap text-ellipsis  ${
                isBlog
                  ? "max-w-[160px] line-clamp-1"
                  : "line-clamp-2 min-w-[242px] max-w-min"
              } `}
            >
              {name}
            </h3>
          </div>
          <div className="w-10]">
            <Button
              variant="ghost"
              size="icon"
              className="h-9 !w-9 rounded-full bg-primary/5 text-primary/70 hover:bg-primary/10 hover:text-primary transition-all duration-300"
              onClick={() => {
                if (downLoadAccessCondition()) {
                  handleDownload(file_url, name);
                } else {
                  toast.error("Access denied. Please purchase the content", {
                    position: "top-right",
                    autoClose: 3000, // 3 seconds
                    hideProgressBar: false,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    transition: Slide,
                  });
                }
              }}
              aria-label={`Download ${name}`}
              data-tooltip-id={tooltipId}
              // disabled={!userData?.account_type || (userData?.account_type==="watcher"&&)}
            >
              <Download size={16} />
              <span className="sr-only">Download</span>
            </Button>
          </div>

          <Tooltip id={tooltipId} content="Download" place="top" />
        </div>
      </CardContent>
    </Card>
  );
};

export default DocumentCard;
