import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X, Upload } from "lucide-react";
import {
  Form,
  FormItem,
  FormControl,
  FormMessage,
  FormField,
} from "../ui/form";
import { Input } from "../ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { motion } from "framer-motion";
import { Switch } from "../ui/switch";
import { Textarea } from "../ui/textarea";
import { z } from "zod";
import { Label } from "../ui/label";
import { Button } from "../ui/button";
import { Slide, toast } from "react-toastify";
import { useGlobal } from "@/context/gloabl-context";
import Api from "@/services/ApiServices";
import ImageCropper from "../custom/ImageCropper/ImageCropper";
import { v4 as uuidv4 } from "uuid";
import {
  isDataURL,
  dataURLtoBlob,
  fetchPresignedUrl,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import Image from "next/image";
import { useRouter } from "next/router";
import { RichTextEditor } from "../channel/richTextEditor";
import { RightSideDrawer } from "../common/AiSuggestedPopup";
import { Dialog, DialogContent, DialogTitle } from "../ui/dialog";
import { cn } from "@/lib/utils";
import { formatText, slugify } from "@/utils/text_utils";

interface CreateChannelPopUpProps {
  closeIcon: () => void;
  updateState?: boolean;
  channelData?: any;
  channelId?: any;
  isFromAdmin?: any;
}

const schema = z.object({
  channelName: z
    .string()
    .min(1, "Channel Name is required")
    .max(300, "Channel Name must be within 300 characters"),
  description: z
    .string()
    .min(1, "Description is required")
    .max(5000, "Description must be within 5000 characters"),
  membershipFee: z
    .string()
    .min(1, "Membership fee is required")
    .max(10, "Membership fee must be within limit"),
  privacyType: z.string().min(1, "Privacy Type is required"),
  coverImage: z.string().optional(),
  preferences: z.object({
    allowReviews: z.boolean(),
    allowSeeReviews: z.boolean(),
  }),
  searchTags: z
    .string()
    .min(1, "At least one search tag is required")
    .refine(
      (val) => {
        const tags = val.split(",").filter((tag) => tag.trim() !== "");
        return tags.length <= 5;
      },
      {
        message: "You can only add up to 5 tags.",
      }
    )
    .refine(
      (val) => {
        const tags = val.split(",").filter((tag) => tag.trim() !== "");
        return tags.every((tag) => tag.trim().length <= 50);
      },
      {
        message: "Tags must be within 50 characters each.",
      }
    )
    .refine(
      (val) => {
        const tags = val.split(",").filter((tag) => tag.trim() !== "");
        return tags.every((tag) => /^[a-zA-Z0-9\s]+$/.test(tag.trim()));
      },
      {
        message: "Tags contain invalid characters.",
      }
    ),
});

const CreateChannelPopUp: React.FC<CreateChannelPopUpProps> = ({
  closeIcon,
  updateState = false,
  channelData = {},
  channelId,
  isFromAdmin = false,
}) => {
  const { setRefreshChannel } = useGlobal();
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      channelName: updateState ? channelData.name : "",
      description: updateState ? channelData.description : "",
      membershipFee: updateState ? channelData.membership_fee?.toString() : "",
      privacyType: updateState ? channelData.privacy_type : "public",
      coverImage: updateState ? channelData.thumbnail_url : null,
      preferences: {
        allowReviews: updateState ? channelData.allow_reviews : false,
        allowSeeReviews: updateState ? channelData.publish_reviews : false,
      },
      searchTags: updateState ? channelData.tags?.join(", ") : "",
    },
  });

  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(
    updateState ? channelData.thumbnail_url : null
  );
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [imageSrc, setImageSrc] = useState<string | null>(null);
  const [croppedImage, setCroppedImage] = useState<string | null>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false); // Add upload status state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const [vcDisc, setVcDisc] = useState("");
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState("");
  const [loadingAi, setLoadingAi] = useState<boolean>(false); // Add loading state
  const [channelNameError, setChannelNameError] = useState("");
  const [descriptionError, setDescriptionError] = useState("");
  const [keyWords, setKeyWords] = useState([]);
  const [vcDiscTextLength, setVcDiscTextLength] = useState<number>(0);

  // Log the description text length whenever it changes
  useEffect(() => {

  }, [vcDiscTextLength]);
  const handleThumbnailChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setIsCropping(true);
      };
      reader.readAsDataURL(file);
    } else {
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the input value
    }
  };

  const handleThumbnailDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImageSrc(reader.result as string);
        setIsCropping(true);
      };
      reader.readAsDataURL(file);
    } else {
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the input value
    }
  };

  useEffect(() => {
    if (updateState) {
      setCroppedImage(channelData.thumbnail_url);
    }
  }, [updateState]);

  const handleCropComplete = async (croppedImageUrl: string) => {
    setCroppedImage(croppedImageUrl);
    setImageSrc(croppedImageUrl);
    setIsCropping(false);
    form.setValue("coverImage", croppedImageUrl);

    // Start image upload as soon as cropping is complete
    if (croppedImageUrl && isDataURL(croppedImageUrl)) {
      setIsUploading(true); // Set upload status to true
      try {
        const blob = await dataURLtoBlob(croppedImageUrl);
        const key = `public/${uuidv4()}.png`;
        const presignedUrl = await fetchPresignedUrl(key);
        const s3Url = await uploadFileToPresignedUrl(presignedUrl, blob);
        setUploadedImageUrl(s3Url);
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

  useEffect(() => {
    if (updateState) {
      setVcDisc(channelData?.description);
    }
  }, [channelData]);
  const handleCloseIcon = () => {
    closeIcon();
  };
  const validateDescription = (value: string) => {
    // Remove HTML tags and trim whitespace
    const text = value?.replace(/<[^>]*>/g, "").trim();

    // Check if empty
    if (!text || text.length === 0) {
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
    const isExceedingLimit = vcDiscTextLength > 5000;

    // Only update error state if it's different from current state
    // This prevents unnecessary renders
    if (isExceedingLimit && !descriptionError) {
      setDescriptionError("Description must be within 5000 characters");
      // Show a toast message for better visibility
      toast.error("Description must be within 5000 characters");
    } else if (!isExceedingLimit && descriptionError) {
      setDescriptionError("");
    }

    // Return true if not exceeding limit, false otherwise
    return !isExceedingLimit;
  };
  const isFormValid = () => {
    const { channelName, privacyType, membershipFee, searchTags, coverImage } =
      form.getValues();

    // Get the description text and check its length
    const descriptionText = vcDisc?.replace(/<[^>]*>/g, "").trim();

    // Check if description is valid (not empty and not exceeding 5000 characters)
    const isDescriptionValid =
      descriptionText && vcDiscTextLength > 0 && vcDiscTextLength <= 5000;

    // Force the button to be enabled if description is valid
    if (isDescriptionValid && descriptionError) {
      // Clear the description error if the description is actually valid
      setDescriptionError("");
    }

    // For debugging











    return (
      channelName &&
      isDescriptionValid && // This already checks if length <= 5000
      privacyType &&
      membershipFee > 0 &&
      searchTags &&
      coverImage &&
      !channelNameError &&
      !descriptionError
    );
  };

  const resetCoverImage = () => {
    form.setValue("coverImage", null);
    setCroppedImage(null);
    setSelectedFile(null);
    setUploadedImageUrl(null);
  };

  const watchedValues = form.watch();

  useEffect(() => {
    // Check if description exceeds limit and update error state if needed
    if (vcDisc) {
      const descriptionText = vcDisc.replace(/<[^>]*>/g, "").trim();

      // Only update error state if it's different from current state
      if (descriptionText.length > 5000 && !descriptionError) {
        setDescriptionError("Description must be within 5000 characters");
      } else if (descriptionText.length <= 5000 && descriptionError) {
        // Clear the error when description is valid
        setDescriptionError("");
      }
    }

    // Call isFormValid to update form validity
    isFormValid();
  }, [watchedValues, vcDisc]);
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
    form.setValue("description", data);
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
        setKeyWords(response?.data.keywords.slice(0, 6));
        setLoadingAi(false);
        // openRightDrawer(false, response?.data);/
      }
    } catch {
      setLoadingAi(false);
    }
  };
  useEffect(() => {}, [loadingAi]);

  const addSearchTag = (item: string) => {
    // Get the current value from the form
    const currentTags = form.getValues("searchTags") || "";

    // Convert to an array, remove empty strings, trim spaces, and strip quotes
    const tagsArray =
      typeof currentTags === "string"
        ? currentTags
            .split(",")
            .map((tag) => tag.trim().replace(/"/g, ""))
            .filter((tag) => tag !== "")
        : currentTags;

    // Add new item (ensure it's trimmed and non-empty)
    const newItem = item.trim().replace(/"/g, "");
    if (newItem) {
      tagsArray.push(newItem);
    }

    // Remove duplicates and update the form
    const updatedTags = Array.from(new Set(tagsArray));

    form.setValue("searchTags", updatedTags?.join(", "));
    setKeyWords(keyWords.filter((keys) => keys !== item));
  };
  const onSubmit = async (data: any) => {


    if (isUploading) {
      toast.error("Image upload is in progress. Please wait.");
      return;
    }

    // Check description length specifically
    if (vcDiscTextLength > 5000) {
      toast.error("Description must be within 5000 characters");
      return;
    }

    // Additional validation check
    if (!isFormValid()) {

      toast.error("Please fill in all required fields correctly");
      return;
    }

    setIsLoading(true);

    let thumbnailUrl = data.coverImage;

    try {
      const channelDataInfo = {
        name: data.channelName.trim(),
        description: data.description,
        membership_fee: parseFloat(data.membershipFee),
        privacy_type: data.privacyType,
        allow_reviews: data.preferences.allowReviews,
        publish_reviews: data.preferences.allowSeeReviews,
        tags: data.searchTags
          .split(",")
          .map((tag: string) => tag.trim())
          .filter((tag: any) => tag !== ""),
        thumbnail_url: uploadedImageUrl ? uploadedImageUrl : thumbnailUrl,
      };



      let response;
      if (isFromAdmin) {
        response = await Api.updateChannelAdmin(
          channelData.id,
          channelDataInfo
        );
      } else {
        if (updateState) {
          response = await Api.updateChannel(channelData.id, channelDataInfo);
        } else {
          response = await Api.createChannel(channelDataInfo);
        }
      }



      if (response.status) {
        closeIcon();
        toast.success(
          updateState
            ? "Channel updated successfully"
            : "Channel created successfully"
        );
        if (isFromAdmin) {
          // router.reload();
        } else {
          if (updateState) {
            await router.push(
              {
                pathname: `/channel/${slugify(
                  channelDataInfo.name,
                  channelData.id
                )}`,
                query: {
                  description: channelDataInfo.description,
                  channel_name: channelDataInfo.name,
                  channel_id: Number(channelData.id),
                  _t: Date.now(),
                  // Add other relevant details as needed
                },
              },
              `/channel/${slugify(channelDataInfo.name, channelData.id)}`, // This is the URL that will be shown in the browser
              { shallow: true } // Optional: Use shallow routing if you don't want to trigger data fetching methods like getStaticProps, getServerSideProps, etc.
            );
          }
        }
      } else {
        if (
          "Channel with this name already exists" == response?.data?.message
        ) {
          toast.error(`Channel with this name already exists`);
        } else {
          toast.error(
            `Error in creating channel: ${
              response?.data?.message || "Unknown error"
            }`
          );
        }
      }
    } catch (error) {
      console.error("Error in form submission:", error);
      toast.error("Error creating/updating channel. Please try again.");
    } finally {
      //@ts-ignore
      setRefreshChannel((pre) => !pre);
      setIsLoading(false);
    }
  };
  // Character count is now tracked with vcDiscTextLength
  return (
    <>
      <div className=" px-4 sm:px-6 lg:px-8 ">
        <div className="sm:max-w-6xl mx-auto  max-h-screen max-[500px]:max-h-[85vh]  mt-11 text-black">
          <div className="bg-white shadow-lg rounded-lg  sm:pb-4 pb-3 pt-0">
            <div className="flex justify-between items-center sm:py-4 py-3 sm:px-6 px-4 border-b border-[#DBDBDB]">
              <h1 className="sm:text-2xl text-xl font-semibold text-[#111827]">
                {updateState ? "Update Channel" : "Create Channel"}
              </h1>
              <button
                className="text-[#9CA3Af] hover:text-[#9CA3Af] relative -top-2 -right-2"
                onClick={handleCloseIcon}
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-8"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 w-full">
                  <div className="sm:p-6 p-4">
                    <div>
                      <FormField
                        control={form.control}
                        name="channelName"
                        render={({ field }) => (
                          <FormItem className="space-y-1">
                            <Label className="text-sm font-medium">
                              Channel Name
                              <span className="text-red-500 ml-1">*</span>
                              <span className="ml-2 text-xs text-gray-500">
                                (Max 300 characters)
                              </span>
                            </Label>

                            <FormControl>
                              <Input
                                id="channelName"
                                placeholder="e.g Commercial Real Estate"
                                className="mt-0 font-medium"
                                {...field}
                                maxLength={300}
                                onChange={(e) => {
                                  // Remove emojis and special characters (allow only alphanumeric and spaces)
                                  const cleanedValue = e.target.value
                                    .replace(
                                      /([\u2700-\u27BF]|[\uE000-\uF8FF]|\u24C2|[\uD83C-\uDBFF\uDC00-\uDFFF]+)/g,
                                      "" // Remove emojis
                                    )
                                    .replace(/[^a-zA-Z0-9 ]/g, ""); // Remove special characters except space

                                  // Pass cleaned value to field.onChange
                                  field.onChange({
                                    ...e,
                                    target: {
                                      ...e.target,
                                      value: cleanedValue,
                                    },
                                  });

                                  // Error message if exceeding character limit
                                  if (cleanedValue.length >= 300) {
                                    setChannelNameError(
                                      "Channel Name must be within 300 characters"
                                    );
                                  } else {
                                    setChannelNameError("");
                                  }
                                }}
                              />
                            </FormControl>
                            {channelNameError && (
                              <p className="text-red-500 text-xs mt-1">
                                {channelNameError}
                              </p>
                            )}
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="description"
                        render={({ field }) => (
                          <FormItem className="space-y-1 mt-4">
                            <Label className="text-sm font-medium flex flex-row justify-between items-end">
                              <div className="flex items-center">
                                <span>Description</span>
                                <span className="text-red-500 ml-1">*</span>
                                <span className="ml-2 text-xs text-gray-500">
                                  (Max 5000 characters)
                                </span>
                              </div>
                              <div
                                onClick={aiSuggestedBio}
                                className="text-[#3A20D5] text-[14px] font-semibold flex flex-row gap-1 mt-2 cursor-pointer"
                              >
                                <motion.div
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
                              <RichTextEditor
                                value={field.value}
                                onChange={(value) => {
                                  field.onChange(value);
                                  // Update vcDisc state when content changes
                                  setVcDisc(value);

                                  // Check if description is valid and clear error if needed
                                  const plainText = value
                                    .replace(/<[^>]*>/g, "")
                                    .trim();
                                  if (
                                    plainText.length <= 5000 &&
                                    descriptionError
                                  ) {
                                    setDescriptionError("");
                                  }
                                }}
                                maxLength={5000}
                                setVcDiscTextLength={setVcDiscTextLength}
                                placeholder="Enter detailed description about channel"
                                onLimitExceeded={() => {
                                  setDescriptionError(
                                    "Description must be within 5000 characters"
                                  );
                                }}
                              />
                            </FormControl>

                            {/* Character counter */}
                            {/* <div className="text-xs text-gray-500 mt-1 flex justify-end">
                              <span
                                className={
                                  vcDiscTextLength > 5000
                                    ? "text-red-500 font-semibold"
                                    : ""
                                }
                              >
                                Character count: {vcDiscTextLength}/5000
                                {vcDiscTextLength > 5000 && " - Limit exceeded"}
                              </span>
                            </div> */}

                            {descriptionError && (
                              <p className="text-red-500 text-xs mt-1">
                                {descriptionError}
                              </p>
                            )}

                            {/* <FormMessage /> */}
                          </FormItem>
                        )}
                      />
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div className="grid-cols-subgrid">
                          <FormField
                            control={form.control}
                            name="membershipFee"
                            render={({ field }) => (
                              <FormItem className="space-y-1 mt-4">
                                <Label className="text-sm font-medium">
                                  Membership Fee
                                  <span className="text-red-500 ml-1">*</span>
                                </Label>
                                <FormControl>
                                  <div className="mt-1 relative rounded-md">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                      <span className="text-black sm:text-sm">
                                        $
                                      </span>
                                    </div>
                                    <Input
                                      type="text"
                                      id="membershipFee"
                                      className="pl-7 font-medium"
                                      placeholder="0.00"
                                      inputMode="decimal"
                                      {...field}
                                      onChange={(e) => {
                                        let value = e.target.value;

                                        // Remove non-digit and non-dot characters
                                        value = value.replace(/[^\d.]/g, "");

                                        // Disallow if it starts with '0' (even '0.' or '01')
                                        if (value.startsWith("0")) return;

                                        // Allow only one decimal point
                                        const parts = value.split(".");
                                        if (parts.length > 2) return;

                                        // Basic decimal format check
                                        if (/^\d*\.?\d*$/.test(value)) {
                                          field.onChange({
                                            ...e,
                                            target: { ...e.target, value },
                                          });
                                        }
                                      }}
                                      onWheel={(e) => e.preventDefault()}
                                      style={{ MozAppearance: "textfield" }}
                                    />

                                    <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
                                      <span className="text-gray-500 sm:text-sm font-semibold">
                                        USD
                                      </span>
                                    </div>
                                  </div>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid-cols-subgrid">
                          <FormField
                            control={form.control}
                            name="privacyType"
                            render={({ field }) => (
                              <FormItem className="space-y-1 mt-4">
                                <Label className="text-sm font-medium">
                                  Privacy Type
                                  <span className="text-red-500 ml-1">*</span>
                                </Label>
                                <FormControl>
                                  <Select
                                    onValueChange={field.onChange}
                                    value={field.value}
                                  >
                                    <SelectTrigger className="mt-1 2xl:h-11 h-10 font-medium">
                                      <SelectValue placeholder="Select Privacy Type" />
                                    </SelectTrigger>
                                    <SelectContent className="font-medium">
                                      <SelectItem value="public">
                                        Public
                                      </SelectItem>
                                      <SelectItem value="private">
                                        Private
                                      </SelectItem>
                                    </SelectContent>
                                  </Select>
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                      </div>
                      <FormField
                        control={form.control}
                        name="coverImage"
                        render={({ field: _ }) => (
                          <FormItem className="space-y-1 mt-5">
                            <div className="flex justify-between items-center">
                              <Label className="text-sm font-medium mb-2">
                                Cover Image/Thumbnail
                                <span className="text-red-500 ml-1">*</span>
                              </Label>
                              <span className="text-xs text-[#999999]">
                                1080 * 1080 preferred
                              </span>
                            </div>
                            <FormControl>
                              {croppedImage ? (
                                <div className="relative w-36 h-fit rounded-xl !mt-3">
                                  <Image
                                    src={croppedImage}
                                    alt="Thumbnail preview"
                                    width={150} // Set the actual width of the image
                                    height={150} // Set the actual height of the image
                                    quality={75} // Set the quality to 100
                                    priority
                                    className="w-full h-32 object-cover rounded-xl border-2 border-[#CFD8DC]"
                                  />
                                  <button
                                    type="button"
                                    className="absolute -top-2 -right-2 text-white hover:text-white bg-primary-default rounded-full p-1"
                                    onClick={resetCoverImage}
                                  >
                                    <X className="h-4 w-4 font-bold" />
                                  </button>
                                </div>
                              ) : (
                                <div
                                  className="mt-1 border border-[#CFD8DC] rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors relative bg-[#F9FAFB] hover:bg-primary/5"
                                  onDragOver={(e) => e.preventDefault()}
                                  onDrop={handleThumbnailDrop}
                                >
                                  <label
                                    htmlFor="thumbnail-upload"
                                    className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                                  >
                                    <Upload className="h-6 w-6 text-gray-400" />
                                    <div className="mt-2 text-sm text-gray-600 ">
                                      <span className="font-semibold text-black">
                                        Drag and Drop or{" "}
                                        <span className="underline">
                                          Browse
                                        </span>
                                      </span>
                                    </div>
                                    <input
                                      id="thumbnail-upload"
                                      type="file"
                                      className="hidden"
                                      accept="image/*"
                                      onChange={handleThumbnailChange}
                                      ref={fileInputRef}
                                    />
                                  </label>
                                </div>
                              )}
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {isCropping && (
                        <div className="border-2 border-red-700">
                          <ImageCropper
                            imageSrc={imageSrc}
                            aspect={1}
                            onCropComplete={handleCropComplete}
                            onClose={handleCloseCropper}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                  <div className="border-l border-[#DBDBDB]">
                    <div>
                      <FormField
                        control={form.control}
                        name="preferences.allowReviews"
                        render={({ field }) => (
                          <FormItem className="space-y-1 sm:p-6 p-4 pb-4">
                            <Label className="text-lg font-semibold text-[#111872]">
                              Preferences
                            </Label>
                            <FormControl>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between mt-3">
                                  <span className="text-base text-[#444444]">
                                    Allow watchers to provide Review
                                  </span>
                                  <Switch
                                    id="allowReviews"
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField
                        control={form.control}
                        name="preferences.allowSeeReviews"
                        render={({ field }) => (
                          <FormItem className="space-y-1 sm:p-6 p-4 sm:pt-0">
                            <FormControl>
                              <div className="space-y-4">
                                <div className="flex items-center justify-between">
                                  <span className="text-base text-[#444444]">
                                    Allow watchers to see Reviews
                                  </span>
                                  <Switch
                                    id="allowSeeReviews"
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </div>
                              </div>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <hr className="border-t border-[#DBDBDB] mt-3" />
                      <FormField
                        control={form.control}
                        name="searchTags"
                        render={({ field }) => (
                          <FormItem className="space-y-1 sm:p-6 p-4">
                            <Label className="text-lg font-semibold text-[#111872">
                              Search Tags
                              <span className="text-red-500 ml-1">*</span>
                            </Label>
                            <p className="text-[13px] font-medium !mt-3">
                              Keywords
                            </p>
                            <FormControl>
                              <Textarea
                                id="searchTags"
                                placeholder="Enter keywords for search visibility"
                                className="mt-1 h-32 font-medium"
                                {...field}
                              />
                            </FormControl>
                            <p className="text-xs text-[#999999] text-end">
                              Note - Provide multiple tags, separated by commas
                              (,).
                            </p>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      {keyWords.length > 0 && (
                        <div className="px-4">
                          <div className="flex flex-row items-center text-[#D71E3A]  gap-2">
                            <Image
                              src="/images/common-img/aiKeywordsLogo.svg"
                              width={20}
                              height={20}
                              alt="aiLogo"
                              className="!w-[25px] !h-[23px] object-contain"
                            />
                            <div className="text-[#D71E3A] text-[14px]">
                              AI Suggested Keywords
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-2">
                            {keyWords.map((item: any, index: any) => {
                              return (
                                <div
                                  key={index}
                                  onClick={() => addSearchTag(item)}
                                  className="bg-[#FDF3F5] border cursor-pointer border-[#FFA4B6] text-[#374151] text-[14px] capitalize flex flex-row justify-center gap-2 items-center w-fit p-2 rounded-3xl"
                                >
                                  <div>{item}</div>{" "}
                                  <X className="w-[12px] h-[12px]" />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex justify-end space-x-4 sm:pt-4 pt-3 border-t border-[#DBDBDB] !mt-0 sm:px-6 px-4">
                  <Button
                    type="button"
                    variant={"outline"}
                    disabled={isLoading}
                    onClick={handleCloseIcon}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={!isFormValid() || isLoading}
                    onClick={(e) => {
                      e.preventDefault(); // Prevent default form submission
                      if (isFormValid()) {
                        onSubmit(form.getValues());
                      } else {
                        // Show validation error
                        toast.error(
                          "Please fill in all required fields correctly"
                        );
                      }
                    }}
                    className={`
    ${!isFormValid() || isLoading ? "!cursor-not-allowed opacity-70" : ""}`}
                    // title={
                    //   vcDisc?.replace(/<[^>]*>/g, "").trim().length > 5000
                    //     ? "Description exceeds 5000 character limit"
                    //     : ""
                    // }
                  >
                    {isLoading
                      ? "Loading..."
                      : updateState
                      ? "Update Channel"
                      : "Create Channel"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </div>

      {isRightDrawerOpen && (
        <RightSideDrawer
          title="Suggested Description"
          aiSuggestion={aiSuggestion}
          onReplace={handleReplace}
          onRetry={handleRetry}
          loadingAi={loadingAi}
          onClose={closeRightDrawer}
          isDisc={true}
          setKeyWords={setKeyWords}
        />
      )}
    </>
  );
};

export default CreateChannelPopUp;
