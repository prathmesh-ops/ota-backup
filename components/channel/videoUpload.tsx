// @ts-nocheck
/* eslint-disable */
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { X, Upload, FormInput, Play } from "lucide-react";
import {
  Form,
  FormField,
  FormControl,
  FormMessage,
  FormItem,
} from "@/components/ui/form";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { any, z } from "zod";
import { Slide, toast } from "react-toastify";
import MuxUploader, {
  MuxUploaderProps,
  MuxUploaderDrop,
  MuxUploaderFileSelect,
} from "@mux/mux-uploader-react";
import MuxPlayer from "@mux/mux-player-react";
import MuxVideoUpload from "@/components/muxVideoUpload";
import { cn } from "@/lib/utils";
import httpClient from "@/utils/httpClient";
import MultipleSelector from "@/components/common/MultipleSelector";
import OPTIONS from "@/constants/utils/categoryListOptions";
import Loader from "../common/Loader";
import Api, { fetchPresignedUrl } from "@/services/ApiServices";
import VideoPlayer from "../muxVideoUpload/muxVideoPlayer";
import MuxVideoPlayer from "../muxVideoUpload/muxVideoPlayer/muxVideoPlayer";
import { v4 as uuidv4 } from "uuid";
import { useRouter } from "next/router";
import { useGlobal } from "@/context/gloabl-context";
import CropperImage from "./CropperImage";
import { useCategories } from "@/customHooks/useCategory";
import ProgressBar from "@ramonak/react-progress-bar";
import { RichTextEditor } from "./richTextEditor";
import UploadVideoMinutesLimit from "../common/UploadVideoMinutesLimit";
import { DocumentUpload } from "../common/uploadDocuments";
import { motion } from "framer-motion";
import Image from "next/image";
import { RightSideDrawer } from "../common/AiSuggestedPopup";
import { extractIdFromSlug, formatText, slugify } from "@/utils/text_utils";

const isBrowser = typeof window !== "undefined";

const videoUploadSchema = z.object({
  title: z
    .string()
    .min(1, "Title is required.")
    .max(300, { message: "Title cannot exceed 300 characters." }),
  description: z
    .string()
    .min(1, "Description is required.")
    .max(5000, "Description cannot exceed 5000 characters."),
  category: z.enum(["business", "technology", "education"], {
    required_error: "You need to select a category.",
  }),
  videoFile: isBrowser
    ? z
        .instanceof(File)
        .refine(
          (file) => file.type.startsWith("video/"),
          "Invalid video file type."
        )
        .optional()
    : z.any().optional(), // Adjust this based on your server-side file handling
  thumbnail: isBrowser
    ? z
        .instanceof(File)
        .refine(
          (file) => file.type.startsWith("image/"),
          "Invalid image file type."
        )
        .optional()
    : z.any().optional(), // Adjust this based on your server-side file handling
  type: z.enum(["exclusive", "free", "membership"], {
    required_error: "You need to select a video type.",
  }),
  price: z
    .union([z.string(), z.number()])
    .refine(
      (val: any) => !isNaN(parseFloat(val)),
      "You need to enter a valid price"
    )
    .transform((val: any) => parseFloat(val))
    .optional(),
  allowComments: z.boolean().default(false),
  allowVisibility: z.boolean().default(false),
});

type VideoUploadFOrmValues = z.infer<typeof videoUploadSchema>;
interface MuxUploadSuccessEvent extends Event {
  target: HTMLElement & {
    upload: {
      asset?: {
        id: string;
        playback_id?: string;
      };
    };
  };
}
const VideoUploadPopup = ({
  handleCloseModalVideo,
  videoDetails,
  pageNum,
  isFromDetails,
  setIsModalUploadMinutes,
  channel
}: any) => {
  const [thumbnail, setThumbnail] = useState<File | null>(null);
  const [uploadedVideoId, setUploadedVideoId] = useState<boolean>(false);
  const [thumbnailPreview, setThumbnailPreview] = useState<string>("");
  const [isDragging, setIsDragging] = useState(false);
  const [assetIs, setAssetId] = useState<string>("");
  const [videoFileData, setVideoFileData] = useState<any>(null);
  const [setCategoriesOptions, setSetCategoriesOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadedThumbnailUrl, setUploadedThumbnailUrl] = useState("");
  const [muxPlayBackId, setMuxPlayBackId] = useState("");
  const [typeData, setTypeData] = useState("free");
  const [fee, setFee] = useState<number>(null); // Track 10% fee dynamically
  const [priceTag, setPriceTag] = useState<string>(null); // Track 10% fee dynamically
  const [options, setOptions] = useState([]);
  const [videoNameError, setVideoNameError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [vcDisc, setVcDisc] = useState("");
  const [vcDiscTextLength, setVcDiscTextLength] = useState(0);

  // Log the description text length whenever it changes
  useEffect(() => {

  }, [vcDiscTextLength]);
  const [uploadMinuteData, setUploadMinuteData] = useState<any>(null);
  const [attchements, setAttchments] = useState([]);
  const [duration, setDuration] = useState(null);
  const [disableButton, setDisableButton] = useState(false);
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loadingAi, setLoadingAi] = useState<boolean>(false); // Add loading stat
  const { setRefreshChannel } = useGlobal();
  const router = useRouter();
  const { id } = router.query;
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const percenatage = Number(
    userData?.package?.features.filter(
      (item: any) => item.feature_key === "revenue_split"
    )?.[0]?.feature_value
  );
  const UploadMinutesLimit = Number(
    userData?.package?.features.filter(
      (item: any) => item.feature_key === "monthly_upload_minutes"
    )?.[0]?.feature_value
  );
  const form = useForm<VideoUploadFOrmValues>({
    resolver: zodResolver(videoUploadSchema),
    defaultValues: {
      title: "",
      description: "",
      category: "business",
      type: videoDetails ? videoDetails?.access_type : "free",
      price: null,
      allowComments: false,
      allowVisibility: false,
      videoFile: undefined,
      thumbnail: undefined,
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
    getValues,
    setValue,
  } = form;
  let accessToken: any;
  if (typeof window !== "undefined") {
    accessToken = localStorage.getItem("access_token") || " ";
  }

  const watchedValues = form.watch();
  const {
    data:categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();
  const validateDescription = (value: string) => {
    // Remove HTML tags and trim whitespace
    const text = value.replace(/<[^>]*>/g, "").trim();

    // Check if empty
    if (text.length === 0) {
      return false;
    }

    // Check if there's at least one word
    const words = text.split(/\s+/).filter((word) => word.length > 0);
    if (words.length === 0) {
      toast.error("Please enter at least one word");
      return false;
    }

    // Check if exceeding character limit (5000 characters)
    // Use the vcDiscTextLength state variable to check the length
    if (vcDiscTextLength > 5000) {
      toast.error("Description must be within 5000 characters");
      return false;
    }

    return true;
  };

  useEffect(() => {
    const newData = categories?.map((item) => ({
      label: item.label,
      value: item.name,
      category_id: item.id,
    }));
    setOptions(newData);
  }, [categories]);

  useEffect(() => {
    // Update the form validity state whenever the watched values change
    const isValid = isFormValid();
  }, [watchedValues, duration]);
  const getMuxUploadUrl = async (): Promise<{ uploadUrl: string; uploadId: string }> => {
  try {
    const createUploadResponse = await Api.getVideoUploadId();
    const uploadUrl = createUploadResponse?.data?.data?.url;
    const uploadId = createUploadResponse?.data?.data?.id;

    if (!uploadUrl || !uploadId) {
      throw new Error("Invalid upload URL or ID");
    }

    return { uploadUrl, uploadId };
  } catch (error) {
    throw new Error("Failed to get upload URL from Mux.");
  }
};
const uploadFileToUrl = (
  file: File,
  uploadUrl: string,
  onProgress: (progress: number) => void
): Promise<void> => {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable) {
        const progress = Math.round((event.loaded / event.total) * 100);
        onProgress(progress);
      }
    };

    xhr.onload = () => {
      if (xhr.status === 200 || xhr.status === 201) {
        resolve();
      } else {
        reject(new Error("Upload failed"));
      }
    };

    xhr.onerror = () => {
      reject(new Error("Upload failed"));
    };

    xhr.open("PUT", uploadUrl, true);
    xhr.send(file);
  });
};

  const uploadFileToMux = async (file: File) => {
    try {
      const createUploadResponse = await Api.getVideoUploadId();
      const uploadUrl = createUploadResponse?.data?.data?.url;
      const uploadId = createUploadResponse?.data?.data?.id;
      setAssetId(uploadId);

      const xhr = new XMLHttpRequest();

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const progress = Math.round((event.loaded / event.total) * 100);
          setUploadProgress(progress);
        }
      };
      return new Promise((resolve, reject) => {
        xhr.open("PUT", uploadUrl, true);

        xhr.onload = () => {
          if (xhr.status === 200 || xhr.status === 201) {
            resolve(uploadId);
          } else {

            reject(new Error("Upload failed"));
          }
        };

        xhr.onerror = () => {

          reject(new Error("Upload failed"));
        };

        xhr.send(file);
      });
    } catch (error) {

      throw error;
    }
  };

  const onSubmit = async (data: any, status: any = "published") => {
    // Validate description before submitting
    if (!validateDescription(vcDisc)) {
      setLoading(false);
      return;
    }
    setLoading(true);
    if (data.type === "exclusive" && data.price === 0) {
      toast.error("Please enter price");
      setLoading(false);
    } else {
      try {
        let uploadId;
        if (videoFileData) {
          if (
            uploadMinuteData?.total_minutes -
              uploadMinuteData?.total_video_minutes <
            Math.floor((Number(duration) % 3600) / 60).toFixed(0)
          ) {
            if (videoDetails) {
              const formData = {
                ...data,
                title:data.title.trim(),
                allow_comments: data.allowComments,
                allow_watch_comments: data.allowVisibility,
                channel_id: videoDetails?.channel_id,
                category_id: setCategoriesOptions?.map((item) =>
                  Number(item?.category_id)
                ),
                date_created: new Date(),
                status: status || "published",
                access_type: typeData,
                price: Number(data.price)?.toFixed(2) || null,
                thumbnail_url: uploadedThumbnailUrl,
                description: vcDisc,
                attachments: attchements,
              };
              const updateResponse = await Api.updateVideoDetails(
                formData,
                videoDetails.id
              );
            } else {
              const formData = {
                ...data,
                title:data.title.trim(),
                upload_url_id: "", // Use the returned uploadId instead of state
                allow_comments: data.allowComments,
                allow_watch_comments: data.allowVisibility,
                channel_id: Number(extractIdFromSlug(id)),
                category_id: setCategoriesOptions?.map((item) =>
                  Number(item?.category_id)
                ),
                date_created: new Date(),
                status: status || "published",
                access_type: typeData,
                price: Number(data.price)?.toFixed(2) || null,
                thumbnail_url: uploadedThumbnailUrl,
                description: vcDisc,
                attachments: attchements,
              };
              const createUploadResponse = await Api.createVideoDetails(
                JSON.stringify(formData)
              );
            }
            setIsModalUploadMinutes && setIsModalUploadMinutes(true);
            setLoading(false);
            handleCloseModalVideo();
          } else {
            // uploadId = await uploadFileToMux(videoFileData);
            const { uploadUrl, uploadId } = await getMuxUploadUrl();
      
            if (uploadId) {
              const formData = {
                ...data,
                title:data.title.trim(),
                upload_url_id: uploadId || muxPlayBackId, // Use the returned uploadId instead of state
                allow_comments: data.allowComments,
                allow_watch_comments: data.allowVisibility,
                channel_id: Number(extractIdFromSlug(id)) || Number(videoDetails?.channel_id),
                category_id: setCategoriesOptions?.map((item) =>
                  Number(item?.category_id)
                ),
                date_created: new Date(),
                status: status || "published",
                access_type: typeData,
                price: Number(data.price)?.toFixed(2) || null,
                thumbnail_url: uploadedThumbnailUrl,
                description: vcDisc,
                attachments: attchements,
              };
              if (videoDetails) {
                const updateResponse = await Api.updateVideoDetails(
                  formData,
                  videoDetails.id
                );
                if (updateResponse?.status) {
                  await uploadFileToUrl(videoFileData, uploadUrl, setUploadProgress);
                  if (isFromDetails) {
                    await router.push(
                      {
                        pathname: `/channel/${slugify(videoDetails?.channel_name,videoDetails?.channel_id)}/video/${
                          slugify(data?.title,videoDetails.id)
                        }`,
                        query: {
                          video_id: videoDetails.id,
                          video_name: data.title,
                          description: videoDetails.description,
                          channel_name: videoDetails.channel_name,
                          channel_id: videoDetails.channel_id,
                          _t: Date.now(),
                          // Add other relevant details as needed
                        },
                      },
                      `/channel/${slugify(videoDetails?.channel_name,videoDetails?.channel_id)}/video/${
                          slugify(data?.title,videoDetails.id)
                        }`, // This is the URL that will be shown in the browser
                      { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                    );
                    // handleCloseModalVideo();
                    // setLoading(false);
                    window.location.reload();
                    setRefreshChannel((pre) => !pre);
                    toast.success("Video updated successfully!!");
                  } else {
                    handleCloseModalVideo();
                    setLoading(false);
                    setRefreshChannel((pre) => !pre);
                    toast.success("Video updated successfully!!");
                  }
                } else {
                  setLoading(false);
                  toast.error(updateResponse?.data?.response?.data?.message);
                  throw new Error("Failed to create video");
                }
              } else {
                const createUploadResponse = await Api.createVideoDetails(
                  JSON.stringify(formData)
                );
                if (createUploadResponse.status) {
                  // await Api.getVideoList({
                  //   page: 1,
                  //   limit: 10,
                  // });
                  await uploadFileToUrl(videoFileData, uploadUrl, setUploadProgress);
                  handleCloseModalVideo();
                  setRefreshChannel((pre) => !pre);
                  setLoading(false);

                  toast.success("Video uploaded successfully!!");
                } else {
                  setLoading(false);

                  toast.error(
                    createUploadResponse?.data?.response?.data?.message
                  );
                  throw new Error("Failed to create video");
                }
              }
            }
          }
        } else {
          const formData = {
            ...data,
            title:data.title.trim(),
            upload_url_id: uploadId || muxPlayBackId, // Use the returned uploadId instead of state
            allow_comments: data.allowComments,
            allow_watch_comments: data.allowVisibility,
            channel_id: videoDetails?.channel_id || Number(extractIdFromSlug(id)),
            category_id: setCategoriesOptions?.map((item) =>
              Number(item?.category_id)
            ),
            date_created: new Date(),
            status: status || "published",
            access_type: typeData,
            price: Number(data.price)?.toFixed(2) || null,
            thumbnail_url: uploadedThumbnailUrl,
            description: vcDisc,
            attachments: attchements,
          };
          if (videoDetails) {
            const updateResponse = await Api.updateVideoDetails(
              formData,
              videoDetails.id
            );
            if (updateResponse?.status) {
              if (isFromDetails) {
                await router.push(
                  {
                    pathname: `/channel/${slugify(videoDetails?.channel_name,videoDetails?.channel_id)}/video/${
                          slugify(data?.title,videoDetails.id)
                        }`,
                    query: {
                      video_id: videoDetails.id,
                      video_name: data.title,
                      description: videoDetails.description,
                      channel_name: videoDetails.channel_name,
                      channel_id: videoDetails?.channel_id,
                      _t: Date.now(),
                      // Add other relevant details as needed
                    },
                  },
                  `/channel/${slugify(videoDetails?.channel_name,videoDetails?.channel_id)}/video/${
                          slugify(data?.title,videoDetails?.id)
                        }`, // This is the URL that will be shown in the browser
                  { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
                );
                // handleCloseModalVideo();
                // setLoading(false);
                // window.location.reload();
                setRefreshChannel((pre) => !pre);
                toast.success("Video updated successfully!!");
              } else {
                handleCloseModalVideo();
                setLoading(false);
                setRefreshChannel((pre) => !pre);
                toast.success("Video updated successfully!!");
              }
            } else {
              setLoading(false);
              toast.error(updateResponse?.data?.response?.data?.message);
            }
          } else {
            const createUploadResponse = await Api.createVideoDetails(
              JSON.stringify(formData)
            );
            if (createUploadResponse.status) {
              // await Api.getVideoList({
              //   page: 1,
              //   limit: 10,
              // });
              handleCloseModalVideo();
              setRefreshChannel((pre) => !pre);
              setLoading(false);

              toast.success("Video uploaded successfully!!");
            } else {
              setLoading(false);
              toast.error(createUploadResponse?.data?.response?.data?.message);
            }
          }
        }
      } catch (error) {

        toast.error(error?.data?.message);
      }
    }
  };

  const onerror = (e: any) => {};
  useEffect(() => {
    if (videoDetails) {
      // Set the form values once the data is available
      Object.keys(videoDetails).forEach((key: any) => {
        setValue(key, videoDetails[key]);
      });
      setValue("allowComments", videoDetails?.allow_comments);
      setValue("allowVisibility", videoDetails?.allow_watch_comments);
      // setValue("type", videoDetails?.access_type);
      setValue("price", videoDetails?.price || 0);
      setPriceTag(videoDetails?.price || 0);
      setTypeData(videoDetails?.access_type);
      setUploadedThumbnailUrl(videoDetails?.thumbnail_url);
      setMuxPlayBackId(videoDetails?.playbackInfo.playback_id);
      setVcDisc(videoDetails?.description);
      setSetCategoriesOptions(
        options?.filter((item) =>
          videoDetails?.category_id?.includes(item.category_id)
        )
      );
      setAttchments(videoDetails?.attachments);
      setFee(
        parseFloat(videoDetails?.price * (percenatage / 100))?.toFixed(2) || 0
      );
    }
  }, [setValue, videoDetails, options]);
  const { title, description, type, allowComments, allowVisibility } =
    form.getValues();

  const isFormValid = () => {
    const { title, type, allowComments, allowVisibility } = form.getValues();

    // Get the description text and check its length
    const descriptionText = vcDisc?.replace(/<[^>]*>/g, "").trim();
    const isDescriptionValid = descriptionText &&
    vcDiscTextLength > 0 &&
    vcDiscTextLength <= 5000;
    
    return (
      title &&
      (videoFileData || muxPlayBackId) &&
      setCategoriesOptions?.length !== 0 &&
      isDescriptionValid
    );
  };
  const isFormValidExclusive = () => {
    const { title, description, type, allowComments, allowVisibility } =
      form.getValues();

    // Get the description text and check its length
    const descriptionText = vcDisc?.replace(/<[^>]*>/g, "").trim();
    const isDescriptionValid = descriptionText &&
    vcDiscTextLength > 0 &&
    vcDiscTextLength <= 5000;

    return (
      title &&
      priceTag > 0 &&
      (videoFileData || muxPlayBackId) &&
      setCategoriesOptions.length !== 0 &&
      isDescriptionValid
    );
  };
  useEffect(() => {
    isFormValid();
    isFormValidDraft();
  }, [videoFileData, muxPlayBackId]);
  const isFormValidDraft = () => {
    const { title, videoFile } = form.getValues();
    return title && (videoFileData || muxPlayBackId);
  };
  const typeChange = (value) => {
    setTypeData(value);
  };

  useEffect(() => {
    const getUploadMinutes = async () => {
      const response = await Api.getUploadMinutes(userData?.id);
      if (response.status) {
        setUploadMinuteData(response.data);
      }
    };
    getUploadMinutes();
  }, []);

  const aiSuggestedBio = async (e: any) => {
    e.preventDefault();
    e.stopPropagation();
    setLoadingAi(true);
    // openRightDrawer(true);
    setIsRightDrawerOpen(true);

    // const body={
    //   query:bioInfo
    // }
    const desc = form.getValues("description");
    try {
      const response = await Api.aiSuggestionForDisc(desc);
      if (response.status) {
        setAiSuggestion(response?.data.description);
        setLoadingAi(false);
        // openRightDrawer(false, response?.data);/
      }
    } catch {
      setLoadingAi(false);
    }
  };
  useEffect(() => {

  }, [loadingAi]);
  const closeRightDrawer = () => {
    setIsRightDrawerOpen(false);
  };
  const handleReplace = (data: any) => {
    toast.success("Description replaced", {
      position: "top-right",
      autoClose: 3000, // 3 seconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      transition: Slide,
    });
    closeRightDrawer();
    setVcDisc(data);
  };

  const handleRetry = () => {
    toast.warn("Generating new suggestion. Please wait...", {
      position: "top-right",
      autoClose: 3000, // Closes after 3 seconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      transition: Slide,
    });
  };
  return (
    <>
      <div className=" px-4 sm:px-6 lg:px-8 py-3 pt-8 ">
        <div className="sm:max-w-6xl mx-auto  max-h-screen max-[500px]:max-h-[85vh] ">
          {categoryLoading ? (
            <Loader />
          ) : loading ? (
            <div>
              {" "}
              <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto ">
                <div className="max-w-xl w-full  overflow-y-auto absolute  bg-white rounded-xl flex flex-col justify-center items-center gap-2 h-[300px]">
                  <div className="w-12 h-12 border-4 border-primary-default border-solid border-t-transparent rounded-full animate-spin mb-4"></div>
                  <div className="font-semibold">{uploadProgress}%</div>
                  <div className="w-[400px]">
                    <ProgressBar
                      completed={`${uploadProgress}`}
                      // completed={40}
                      bgColor="#D71E3A"
                    />
                  </div>
                  <div className="font-bold text-[30px] animate-marquee !text-black mt-4">
                    Processing Your Video...
                  </div>
                  <div className="text-gray-500 text-[15px] font-semibold mt-4 flex flex-col justiy-center items-center">
                    <div>Please wait while your video is uploading.</div>
                    <div> Do not close this window.</div>
                  </div>
                </div>
              </div>{" "}
              <div className="absolute mt-4 top-"></div>
            </div>
          ) : (
            <div className="bg-white shadow-lg rounded-lg text-gray-700">
              <div className="flex justify-between items-center border-b border-[#DBDBDB] sm:px-6 px-4 py-4 relative">
                <h1 className="sm:text-2xl text-xl font-semibold text-[#111827] ">
                  Upload Video
                </h1>
                <div
                  variant="ghost"
                  size="icon"
                  onClick={() => !disableButton && handleCloseModalVideo()}
                  className="relative -top-2 -right-2 cursor-pointer"
                >
                  <X className="!h-6 !w-6 text-[#9CA3Af] hover:text-[#9CA3Af]" />
                </div>
              </div>
              <Form {...form}>
                <form
                  onSubmit={(e) => {
                    e.preventDefault(); // Prevent default form submission
                    // Form validation is handled by the button click handlers
                  }}
                  className="space-y-8"
                  // noValidate
                >
                  <div className="">
                    <div className="grid grid-cols-1 sm:grid-cols-2">
                      <div className="sm:p-6 p-4  border-r ">
                        <FormField
                          control={form.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem className="mb-4">
                              <Label
                                className="text-sm text-[#374151]"
                                htmlFor="title"
                              >
                                Video Title
                                <span className="text-red-500">*</span>
                                <span className="ml-2 text-xs text-gray-500">
                                  (Max 300 characters)
                                </span>
                              </Label>
                              <FormControl>
                                <Input
                                  {...field}
                                  id="title"
                                  placeholder="Introduction to Commercial Real Estate"
                                  className="mt-1"
                                  maxLength={300}
                                  onChange={(e) => {
                                    field.onChange(e);
                                    if (e.target.value.length >= 300) {
                                      form.setError("title", {
                                        type: "manual",
                                        message:
                                          "Title cannot exceed 300 characters.",
                                      });
                                    } else {
                                      form.clearErrors("title");
                                    }
                                  }}
                                />
                              </FormControl>
                              <FormMessage>
                                {errors?.title?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem className="!mb-4">
                              <Label
                                className="text-sm text-[#374151]  flex flex-row justify-between items-end"
                                htmlFor="description"
                              >
                                <div>
                                  Description
                                  <span className="text-red-500">*</span>
                                  <span className="ml-2 text-xs text-gray-500">
                                  (Max 5000 characters)
                                </span>
                                </div>
                                <div
                                  className="text-[#3A20D5] text-[14px] font-semibold flex flex-row gap-1 mt-2 cursor-pointer"
                                  >
                                  <motion.div
                                  onClick={aiSuggestedBio}
                                    initial={{ opacity: 0.7, y: 0 }}
                                    animate={{
                                      opacity: [0.4, 1, 0.7],
                                      y: [0, 0, 0],
                                      scale: [0.98, 1, 0.98], // Slight floating effect
                                    }}
                                    transition={{
                                      duration: 1.5,
                                      repeat: Infinity,
                                      ease: "easeInOut",
                                    }}
                                  >
                                    <Button className="w-[55px] h-[26px] flex justify-center bg-[radial-gradient(137.5%_137.5%_at_50.91%_114.29%,#FDCED5_0%,#D71E3A_43.9%)] text-white text-[12px] border-[#D71E3A66] border-2">
                                      <Image
                                        src="/images/common-img/aiLogo.svg"
                                        width={20}
                                        height={20}
                                        alt="aiLogo"
                                        className="!w-[25px] !h-[23px] object-contain"
                                      />
                                      <div>Ai</div>
                                    </Button>
                                  </motion.div>
                                </div>
                              </Label>
                              <FormControl>
                                {/* <Textarea
                                {...field}
                                id="description"
                                placeholder="Enter detailed description about channel"
                                className="mt-1 h-32"
                                maxLength={500}
                                onChange={(e) => {
                                  field.onChange(e);
                                  if (e.target.value.length >= 500) {
                                    form.setError("description", {
                                      type: "manual",
                                      message:
                                        "Description cannot exceed 500 characters.",
                                    });
                                  } else {
                                    form.clearErrors("description");
                                  }
                                }}
                              /> */}
                                <RichTextEditor
                                  value={vcDisc}
                                  onChange={setVcDisc}
                                  maxLength={5000}
                                  placeholder="Enter detailed description about channel"
                                  onLimitExceeded={() => {
                                    
                                  }}
                                  setVcDiscTextLength={setVcDiscTextLength}
                                />
                              </FormControl>
                              {/* Display the current description length */}
                              {/* <div className="text-xs text-gray-500 mt-1 flex justify-end">
                                <span className={vcDiscTextLength > 5000 ? "text-red-500 font-semibold" : ""}>
                                  Character count: {vcDiscTextLength}/5000
                                  {vcDiscTextLength > 5000 && " - Limit exceeded"}
                                </span>
                              </div> */}
                              
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="category"
                          render={({ field }) => (
                            <FormItem className="!mb-4">
                              <Label
                                className="text-sm text-[#374151]"
                                htmlFor="category"
                              >
                                Category<span className="text-red-500">*</span>
                              </Label>
                              <FormControl>
                                {options?.length > 0 && (
                                  <MultipleSelector
                                    setCategoriesOptions={setCategoriesOptions}
                                    defaultOptions={options}
                                    placeholder="Select category"
                                    emptyIndicator={
                                      <p className="text-center border border-input text-lg leading-10 text-gray-600 dark:text-gray-400">
                                        no results found.
                                      </p>
                                    }
                                    setSetCategoriesOptions={
                                      setSetCategoriesOptions
                                    }
                                  />
                                )}
                              </FormControl>
                              {/* <FormMessage>
                              {options.length>0 && setCategoriesOptions.length===0 && "Please Select category"}
                            </FormMessage> */}
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="videoFile"
                          render={({ field }) => (
                            <FormItem className=" mt-4">
                              <div className="flex justify-between items-center">
                                <Label className="text-sm text-[#374151]">
                                  Upload Video
                                  <span className="text-red-500">*</span>
                                </Label>
                                <span className="text-xs text-[#999999]">
                                  1920 * 1080 preferred
                                </span>
                              </div>
                              <FormControl>
                                {muxPlayBackId && !uploadedVideoId ? (
                                  <MuxVideoPlayer
                                    playbackid={videoDetails?.playbackInfo.playback_id}
                                    removeId={setMuxPlayBackId}
                                    titleInfo={videoDetails?.title}
                                    postar={videoDetails?.mux_gif_url}
                                    videoDetails={videoDetails}
                                    setVideoFileData={setVideoFileData}
                                    setUploadedVideoId={setUploadedVideoId}
                                  />
                                ) : (
                                  <MuxVideoUpload
                                    uploadedVideoId={uploadedVideoId}
                                    setUploadedVideoId={setUploadedVideoId}
                                    isPreview={
                                      videoDetails?.mux_playback_id
                                        ? false
                                        : true
                                    }
                                    setVideoFileData={setVideoFileData}
                                    videoFileData={videoFileData}
                                    titleInfo={getValues("title") || ""}
                                    setDuration={setDuration}
                                  />
                                )}
                              </FormControl>
                              <FormMessage>
                                {errors.videoFile?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                      <div className=" sm:w-full sm:px-6 px-4 py-5">
                        <FormField
                          control={form.control}
                          name="thumbnail"
                          render={({ field }) => (
                            <FormItem className="!mb-4">
                              <Label className="text-[18px] font-[600] !mb-2">
                                Thumbnail
                              </Label>
                              <FormControl>
                                <CropperImage
                                  thumbnail_url={uploadedThumbnailUrl}
                                  setUploadedThumbnailUrl={
                                    setUploadedThumbnailUrl
                                  }
                                />
                              </FormControl>
                              <FormMessage>
                                {errors.thumbnail?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                        <h3 className="text-[18px] font-[600] text-[#111827] !mt-5 mb-2">
                          Preferences
                        </h3>
                        <FormField
                          control={form.control}
                          name="type"
                          render={({ field }) => (
                            <FormItem className="mb-4">
                              <Label className="text-sm text-[#374151]">
                                Type<span className="text-red-500">*</span>
                              </Label>
                              <FormControl>
                                <Select
                                  value={typeData} // bind value to form field
                                  onValueChange={typeChange} // bind onChange handler
                                  defaultValue="free"
                                >
                                  <SelectTrigger className="mt-1">
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    <SelectItem value="free">
                                      Free Video
                                    </SelectItem>
                                    <SelectItem value="exclusive">
                                      Exclusive Paid Video
                                    </SelectItem>
                                    <SelectItem value="membership">
                                      Included in Membership Fee
                                    </SelectItem>
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormMessage>{errors.type?.message}</FormMessage>
                            </FormItem>
                          )}
                        />
                        {typeData === "exclusive" && (
                          <FormField
                            control={form.control}
                            name="price"
                            render={({ field }) => {
                              // Calculate 10% of the entered price
                              const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
                                let value = e.target.value;

                                // Allow empty string so user can delete input
                                if (value === "") {
                                  setPriceTag("");
                                  setFee("0.00");
                                  field.onChange("");
                                  return;
                                }

                                // Only allow digits (no decimal points, no letters)
                                if (!/^\d+$/.test(value)) return;

                                // Disallow values that are 0 or start with 0
                                if (value.startsWith("0")) return;

                                setPriceTag(value);

                                const numericValue = parseFloat(value);
                                if (!isNaN(numericValue)) {
                                  const feeCalc = numericValue * (percenatage / 100);
                                  setFee(feeCalc.toFixed(2));
                                } else {
                                  setFee("0.00");
                                }

                                field.onChange(value);
                              };


                              return (
                                <FormItem className="mb-4">
                                  <Label
                                    className="text-sm text-[#374151]"
                                    htmlFor="price"
                                  >
                                    One-time Membership Fee
                                  </Label>
                                  <FormControl>
                                    <div className="mt-1 relative rounded-md">
                                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <span className="text-[#374151] sm:text-base font-semibold mt-[2px]">
                                          $
                                        </span>
                                      </div>
                                      <Input
                                        {...field}
                                        type="text"
                                        id="price"
                                        // min={0}
                                        // step="1"
                                        className="pl-6 font-semibold"
                                        placeholder="0"
                                        value={priceTag}
                                        // onWheel={(e) => e.preventDefault()} // Prevent the default scroll behavior
                                        // style={{ MozAppearance: "textfield" }}
                                        onChange={handlePriceChange} // Attach the price change handler
                                      />
                                      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                        <span className="text-[#374151] sm:text-sm">
                                          USD
                                        </span>
                                      </div>
                                    </div>
                                  </FormControl>
                                  <FormMessage>
                                    {errors.price?.message}
                                  </FormMessage>
                                  <div className="inter font-semibold text-[13px] text-black leading-6 !mt-2">
                                    OnTrack charges a {100 - percenatage}%
                                    commission per sale, plus additional payment
                                    processing fees.
                                    {/* OnTrack Fees ${100 - percenatage}%. You
                                  receive{" "}
                                  <span className="text-[#D71E3A]">
                                    ${fee} per sale including processing fee.
                                  </span> */}
                                  </div>
                                </FormItem>
                              );
                            }}
                          />
                        )}
                        <FormField
                          control={form.control}
                          name="allowComments"
                          render={({ field }) => (
                            <FormItem>
                              <FormItem className="flex flex-row justify-between mt-6">
                                <Label
                                  className="text-[16px] text-[#444444]"
                                  htmlFor="comments"
                                >
                                  Allow watchers to add comments
                                </Label>
                                <FormControl {...field}>
                                  <Switch
                                    id="allowComments"
                                    checked={field.value} // Bind to form control value
                                    onCheckedChange={field.onChange} // Bind to onChange to update the form state
                                  />
                                </FormControl>
                              </FormItem>
                              <FormMessage>
                                {errors.allowComments?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="allowVisibility"
                          render={({ field }) => (
                            <FormItem className="flex flex-row justify-between mt-3">
                              <Label
                                className="text-[16px] text-[#444444]"
                                htmlFor="visibility"
                              >
                                Allow watchers to see comments
                              </Label>
                              <FormControl {...field}>
                                <Switch
                                  id="visibility"
                                  checked={field.value} // Bind to form control value
                                  onCheckedChange={field.onChange} // Bind to onChange to update the form state
                                />
                              </FormControl>
                              <FormMessage>
                                {errors.allowVisibility?.message}
                              </FormMessage>
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="documents"
                          render={({ field }) => (
                            <FormItem className="!mb-4 mt-4">
                              <Label className="text-[18px] font-[600] !mb-2">
                                Documents
                              </Label>
                              <FormControl>
                                <DocumentUpload
                                  attchements={attchements}
                                  setAttchments={setAttchments}
                                  setDisableButton={setDisableButton}
                                />
                              </FormControl>
                              <FormMessage></FormMessage>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </div>
                  <div className="flex sm:justify-end justify-center flex-wrap gap-4 border-t  px-7 py-4">
                    <Button
                      type="button"
                      variant={"outline"}
                      onClick={handleCloseModalVideo}
                      disabled={disableButton}
                      className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                    >
                      Cancel
                    </Button>
                    <Button
                      type="button"
                      disabled={
                        typeData === "exclusive"
                          ? !isFormValidExclusive() || disableButton
                          : !isFormValidDraft() || disableButton
                      }
                      onClick={(e) => {
                        e.preventDefault(); // Prevent default form submission
                        if (typeData === "exclusive" ? isFormValidExclusive() : isFormValidDraft()) {
                          onSubmit(form.getValues(), "draft");
                        } else {
                          // Show validation error
                          toast.error("Please fill in all required fields correctly");
                        }
                      }}
                      className={`px-4 py-2 ${
                        !isFormValid() ? "text-red-700" : "text-red-700"
                      } bg-white border border-red-300 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors`}
                    >
                      Save to Drafts
                    </Button>
                    <Button
                      type="submit"
                      onClick={(e) => {
                        e.preventDefault(); // Prevent default form submission
                        if (typeData === "exclusive" ? isFormValidExclusive() : isFormValid()) {
                          onSubmit(form.getValues(), "published");
                        } else {
                          // Show validation error
                          toast.error("Please fill in all required fields correctly");
                        }
                      }}
                      disabled={
                        typeData === "exclusive"
                          ? !isFormValidExclusive() || disableButton
                          : !isFormValid() || disableButton
                      }
                    >
                      Save & Publish
                    </Button>
                  </div>
                </form>
              </Form>
            </div>
          )}
        </div>
      </div>
      {isRightDrawerOpen && (
        <RightSideDrawer
          title="Suggested Discription"
          aiSuggestion={aiSuggestion}
          onReplace={handleReplace}
          onRetry={handleRetry}
          loadingAi={loadingAi}
          onClose={closeRightDrawer}
          isDisc={true}
        />
      )}
    </>
  );
};

export default VideoUploadPopup;
