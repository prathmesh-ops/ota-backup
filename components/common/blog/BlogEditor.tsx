// @ts-nocheck
/* eslint-disable */
import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Save, Upload, X, Router } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { RichTextEditor } from "./blogRichTextEditor";
import {
  dataURLtoBlob,
  fetchPresignedUrl,
  isDataURL,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import { v4 as uuidv4 } from "uuid";
import ImageCropper from "@/components/custom/ImageCropper/ImageCropper";
import MultipleSelector from "@/components/common/MultipleSelector";
import DocumentUpload from "../uploadDocuments";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import Link from "next/link";
import { useCategories } from "@/customHooks/useCategory";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import Loader from "../Loader";
import {
  cleanText,
  extractIdFromSlug,
  extractPlainText,
} from "@/utils/text_utils";
import { toast } from "react-toastify";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";

// Schema definition
const formSchema = z.object({
  title: z.string().min(1, { message: "Title is required" }),
  excerpt: z.string().optional(),
  privacyType: z.enum(["public", "private"]),
  coverImage: z.string().optional(),
  categories: z.array(z.string()).optional(),
  content: z.string().min(1, { message: "Content is required" }),
});

type FormValues = z.infer<typeof formSchema>;

const BlogEditor = () => {
  // Router & Navigation
  const navigate = useRouter();
  const { id } = navigate.query;
  const [options, setOptions] = useState([]);
  const [channelList, setChannelList] = useState([]);
  const [videoList, setVideoList] = useState([]);
  const [setCategoriesOptions, setSetCategoriesOptions] = useState([]);
  const [channelOptions, setChannelOptions] = useState([]);
  const [channelOptionsSelections, setChannelOptionsSelections] = useState([]);
  const [videoOptions, setVideoOptions] = useState([]);
  const [videoOptionsSelections, setVideoOptionsSelections] = useState([]);
  const [postDetails, setPostDetails] = useState<any>();
  const [attachments, setAttachments] = useState([]);
  const [disableButton, setDisableButton] = useState(false);

  // Determine if in edit mode
  const isEditMode = Boolean(id);

  // Form state
  const defaultValues = {
    title: "",
    excerpt: "",
    privacyType: "public",
    coverImage: "",
    categories: [],
    content: "",
    tagsSelection: "",
  };

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues,
  });
  const {
    data: categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();
  // Consolidated state with a reducer-like pattern
  const [blogState, setBlogState] = useState({
    tags: [],
    categories: [],
    categoryOptions: [],
    setCategoriesOptions: [],
    attachments: [],
    channels: [],
    videos: [],
    isLoading: {
      page: false,
      saving: false,
      uploading: false,
    },
    image: {
      uploadedUrl: null,
      imageSrc: null,
      croppedImage: null,
      isCropping: false,
    },
    ui: {
      disableButton: false,
    },
  });

  // File input ref
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Get user data from localStorage
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  useEffect(() => {
    const newData = categories?.map((item) => ({
      label: item.label,
      value: item.name,
      category_id: item.id,
    }));
    setOptions(newData);
  }, [categories]);
  // Update a specific part of the state
  const updateBlogState = (key, value) => {
    setBlogState((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  // Update a nested state property
  const updateNestedState = (parentKey, key, value) => {
    setBlogState((prev) => ({
      ...prev,
      [parentKey]: {
        ...prev[parentKey],
        [key]: value,
      },
    }));
  };
  const fetchChannels = async () => {
    try {
      const response = await Api.getChannelList(1, 1000);
      if (response.status) {
        setChannelList(response.data.channels);
      } else {
        setChannelList([]);
      }
    } catch (err) {
      setChannelList([]);
    }
  };
  const fetchVideos = async () => {
    try {
      const response = await Api.getVideoList({
        page: 1,
        limit: 100,
        statusKey: "published",
      });
      if (response.status) {
        setVideoList(response.data.data.videos);
      } else {
        setVideoList([]);
      }
    } catch (err) {
      setVideoList([]);
    }
  };
  useEffect(() => {
    fetchChannels();
    fetchVideos();
  }, []);
  useEffect(() => {
  if (getAccountType === ACCOUNT_TYPE.ADMIN) return;

  const newData = channelList.map((item) => ({
    label: item.name,
    value: item.name,
    channel_id: item.id,
  }));

  setChannelOptionsSelections((prev) => {
    const isSame =
      prev.length === newData.length &&
      prev.every((p, i) => (
        p.label === newData[i].label &&
        p.value === newData[i].value &&
        p.channel_id === newData[i].channel_id
      ));

    return isSame ? prev : newData;
  });
}, [channelList, getAccountType]);

  useEffect(() => {
  const newData = videoList.map((item) => ({
    label: extractPlainText(item.title),
    value: item.id,
    video_id: item.id,
    video: item,
  }));

  setVideoOptionsSelections((prev) => {
    const isSame =
      prev.length === newData.length &&
      prev.every((p, i) =>
        p.label === newData[i].label &&
        p.value === newData[i].value &&
        p.video_id === newData[i].video_id &&
        p.video === newData[i].video // or use item.id if object refs change
      );

    return isSame ? prev : newData;
  });
}, [videoList]);


  // Fetch post data for edit mode
  useEffect(() => {
    const fetchPost = async () => {
      if (isEditMode && id) {
        try {
          updateNestedState("isLoading", "page", true);
          // Assuming useBlog hook works like this, adapt as needed
          const post = await Api.getPostById(id);
          if (post.data) {
            // Fill form data
            setPostDetails(post.data);
            form.reset({
              title: post.data.title || "",
              excerpt: post.data.short_description || "",
              content: post.data.description || "",
              privacyType: post.data.visibility || "private",
              tagsSelection: post.data.tags.join(",") || [],
            });
            setAttachments(post.data.attachments);
            // Update state
            updateNestedState("image", "uploadedUrl", post.data.image || "");
            updateBlogState(
              "setCategoriesOptions",
              (post.data.category_id || []).map((id: any) => ({
                category_id: id,
              }))
            );
            setSetCategoriesOptions(
              options.filter((item) =>
                post.data.category_id?.includes(item.category_id)
              )
            );
            setChannelOptions(
              channelOptionsSelections.filter((item) =>
                post.data.channel_id?.includes(item.channel_id)
              )
            );
            setVideoOptions(
              videoOptionsSelections.filter((item) =>
                post.data.video_id?.includes(item.video_id)
              )
            );
            updateBlogState("attachments", post.data.attachments || []);
            updateBlogState("tags", post.data.tags || ["string"]);
          } else {
            toast.error(
              <div>
                <strong>Post not found</strong>
                <div>The blog post you're trying to edit doesn't exist.</div>
              </div>
            );
            navigate.push("/blogs");
          }
        } catch (error) {
          toast.error(
            <div>
              <strong>Error fetching post</strong>
              <div>Something went wrong.</div>
            </div>
          );
          navigate.push("/blogs");
        } finally {
          updateNestedState("isLoading", "page", false);
        }
      }
    };

    fetchPost();
  }, [
    isEditMode,
    id,
    options,
    videoOptionsSelections,
    channelOptionsSelections,
  ]);
  // Process categories when they're loaded
  useEffect(() => {
    if (blogState.categories.length > 0) {
      const newData = blogState.categories.map((item) => ({
        label: item.label,
        value: item.name,
        category_id: item.id,
      }));
      updateBlogState("categoryOptions", newData);
    }
  }, [blogState.categories]);

  // Form submission handler
  const handleSubmit = async (e: any, formData: any, status = "published") => {
    e.preventDefault();

    const isValid = await form.trigger();
    if (!isValid) return;

    updateNestedState("isLoading", "saving", true);
    try {
      const payload = {
        creator_id: userData?.id,
        title: formData.title.trim(),
        image: blogState.image.uploadedUrl,
        short_description: formData.excerpt,
        description: formData.content,
        category_id: setCategoriesOptions.map((item: any) => item.category_id),
        channel_id: channelOptions.map((item: any) => item.channel_id),
        video_id: videoOptions.map((item: any) => item.video_id),
        attachment: attachments,
        tags: formData.tagsSelection.length
          ? formData.tagsSelection.split(",")
          : [""],
        visibility: formData.privacyType,
        status: status,
      };

      if (isEditMode && id) {
        // await Api.updatePost(id, payload);

        const response = await Api.updateBlog(postDetails.id, payload);
        if (response.status) {
          toast.success(
            <div>
              <strong>Post updated</strong>
              <div>Your new blog post has been updated successfully.</div>
            </div>
          );
          updateNestedState("isLoading", "saving", false);
          navigate.push("/blogs");
        } else {
          toast.error(
            <div>
              <strong>Error post in updating</strong>
              <div>{response?.data?.response?.data?.message}</div>
            </div>
          );
        }
      } else {
        const response = await Api.createNewBlog(payload);
        if (response.status) {
          toast.success(
            <div>
              <strong>Post created</strong>
              <div>Your new blog post has been created successfully.</div>
            </div>
          );
          updateNestedState("isLoading", "saving", false);
          navigate.push("/blogs");
        } else {
          toast.error(
            <div>
              <strong>Error in creating post</strong>
              <div>{response?.data?.response?.data?.message}</div>
            </div>
          );
        }
      }
    } catch (error) {
      toast.error(
        <div>
          <strong>Error</strong>
          <div>Something went wrong while saving the blog.</div>
        </div>
      );
    } finally {
      updateNestedState("isLoading", "saving", false);
    }
  };

  // Image handling functions
  const handleThumbnailChange = (event: any) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.target.files?.[0];

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateNestedState("image", "imageSrc", reader.result);
        updateNestedState("image", "isCropping", true);
      };
      reader.readAsDataURL(file);
    } else {
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the input value
    }
  };

  const handleThumbnailDrop = (event) => {
    event.preventDefault();
    event.stopPropagation();
    const file = event.dataTransfer.files[0];

    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        updateNestedState("image", "imageSrc", reader.result);
        updateNestedState("image", "isCropping", true);
      };
      reader.readAsDataURL(file);
    } else {
    }

    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the input value
    }
  };

  const handleCropComplete = async (croppedImageUrl) => {
    updateNestedState("image", "croppedImage", croppedImageUrl);
    updateNestedState("image", "imageSrc", croppedImageUrl);
    updateNestedState("image", "isCropping", false);

    // Start image upload as soon as cropping is complete
    if (croppedImageUrl && isDataURL(croppedImageUrl)) {
      updateNestedState("isLoading", "uploading", true);

      try {
        const blob = await dataURLtoBlob(croppedImageUrl);
        const key = `public/${uuidv4()}.png`;
        const presignedUrl = await fetchPresignedUrl(key);
        const s3Url = await uploadFileToPresignedUrl(presignedUrl, blob);

        updateNestedState("image", "uploadedUrl", s3Url);
      } catch (error) {
        // toast({ description: "Error uploading image. Please try again.", variant: "destructive" });
      } finally {
        updateNestedState("isLoading", "uploading", false);
      }
    }
  };

  const handleCloseCropper = () => {
    updateNestedState("image", "isCropping", false);
    updateNestedState("image", "imageSrc", null);
  };

  const resetCoverImage = () => {
    updateNestedState("image", "croppedImage", null);
    updateNestedState("image", "imageSrc", null);
    updateNestedState("image", "uploadedUrl", null);
  };
  function validFunction(formData: any) {
    return (
      !!formData?.title?.trim() &&
      !!blogState?.image?.uploadedUrl &&
      !!formData?.excerpt?.trim() &&
      !!formData?.content?.trim() &&
      Array.isArray(setCategoriesOptions) &&
      setCategoriesOptions.length > 0 &&
      formData?.tagsSelection?.length>0&&
      !!formData?.privacyType?.trim()
    );
  }

  if (!postDetails && id) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col w-full">
      <main className="pt-8 pb-8 mt-4 px-4 md:px-8 max-w-7xl mx-auto w-full flex-grow bg-white rounded-xl">
        <Link
          href="/blogs"
          className="inline-flex items-center text-sm text-gray-500 hover:text-gray-800 mb-4 transition-colors"
        >
          <ArrowLeft size={16} className="mr-2" />
          Back to all posts
        </Link>

        <header className="mb-4 animate-fade-in">
          <h1 className="text-3xl font-bold tracking-tight">
            {isEditMode ? "Edit Blog Post" : "Create New Blog Post"}
          </h1>
        </header>

        <Form {...form}>
          <form
            onSubmit={(e) => handleSubmit(e, form.getValues(), "published")}
            className="space-y-3 animate-fade-in"
          >
            <div className="space-y-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">
                      Title<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Add a title that captures attention"
                        className="text-lg"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="excerpt"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">
                      Short Description<span className="text-red-500">*</span>
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        placeholder="Add a short summary of your post"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="privacyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">
                      Privacy Type<span className="text-red-500">*</span>
                    </FormLabel>
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger className="mt-1 2xl:h-11 h-10 font-medium">
                          <SelectValue placeholder="Select Privacy Type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="font-medium">
                        <SelectItem value="public">Public</SelectItem>
                        <SelectItem value="private">Private</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div>
                <FormLabel className="block text-sm font-medium mb-1">
                  Cover Image<span className="text-red-500">*</span>
                </FormLabel>
                <div className="flex gap-3">
                  {blogState.isLoading.uploading ? (
                    <div className="w-full h-full">
                      <div className="w-full gap-x-2 flex justify-center items-center">
                        <div className="w-5 bg-[#d991c2] animate-pulse h-5 rounded-full animate-bounce"></div>
                        <div className="w-5 animate-pulse h-5 bg-[#9869b8] rounded-full animate-bounce [animation-delay:-.3s]"></div>
                        <div className="w-5 h-5 animate-pulse bg-[#6756cc] rounded-full animate-bounce [animation-delay:-.5s]"></div>
                      </div>
                    </div>
                  ) : blogState.image.uploadedUrl ? (
                    <div className="mt-4 rounded-lg relative w-full border border-gray-200">
                      <img
                        src={blogState.image.uploadedUrl}
                        alt="Thumbnail preview"
                        width={150}
                        height={150}
                        className="w-full h-48 object-cover"
                      />
                      <button
                        type="button"
                        className="absolute -top-2 -right-2 text-white hover:text-white bg-primary rounded-full p-1"
                        onClick={resetCoverImage}
                      >
                        <X className="h-4 w-4 font-bold" />
                      </button>
                    </div>
                  ) : (
                    <div
                      className="mt-1 border w-full h-48 border-[#CFD8DC] rounded-lg p-4 text-center cursor-pointer hover:border-primary/50 transition-colors relative bg-[#F9FAFB] hover:bg-primary/5"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={handleThumbnailDrop}
                    >
                      <label
                        htmlFor="thumbnail-upload"
                        className="w-full h-full flex flex-col items-center justify-center cursor-pointer"
                      >
                        <Upload className="h-6 w-6 text-gray-400" />
                        <div className="mt-2 text-sm text-gray-600">
                          <span className="font-semibold text-black">
                            Drag and Drop or{" "}
                            <span className="underline">Browse</span>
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
                  {blogState.image.isCropping && (
                    <div className=" relative top-0 bg-black bg-opacity-50 z-50 overflow-auto">
                      <div className="w-full max-h-fit relative max-w-3xl mx-auto mt-10 bg-white p-4 rounded-lg">
                        <ImageCropper
                          imageSrc={blogState.image.imageSrc}
                          aspect={4}
                          onCropComplete={handleCropComplete}
                          onClose={handleCloseCropper}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {options?.length > 0 && (
              <div>
                <FormLabel className="block text-sm font-medium mb-1">
                  Category<span className="text-red-500">*</span>
                </FormLabel>
                <MultipleSelector
                  setCategoriesOptions={setCategoriesOptions}
                  defaultOptions={options}
                  placeholder="Select category"
                  emptyIndicator={
                    <p className="text-center border border-input text-lg mt-1 leading-10 text-gray-600 dark:text-gray-400">
                      no results found.
                    </p>
                  }
                  setSetCategoriesOptions={setSetCategoriesOptions}
                />
              </div>
            )}
            <FormField
              control={form.control}
              name="tagsSelection"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">Tags<span className="text-red-500">*</span></FormLabel>
                  <FormControl>
                    <Textarea
                      id="searchTags"
                      placeholder="Enter keywords for search visibility"
                      className="mt-1 h-32 font-medium rounded-lg"
                      {...field}
                    />
                  </FormControl>
                  <p className="text-xs text-[#999999] text-end">
                    Note - Provide multiple tags, separated by commas (,).
                  </p>
                  <FormMessage />
                </FormItem>
              )}
            />
            {channelOptionsSelections.length > 0 && (
              <div>
                <FormLabel className="block text-sm font-medium mb-1">
                  Channels
                </FormLabel>
                {channelOptionsSelections?.length > 0 && (
                  <MultipleSelector
                    setCategoriesOptions={channelOptions}
                    defaultOptions={channelOptionsSelections}
                    placeholder="Select channel"
                    emptyIndicator={
                      <p className="text-center border border-input text-lg leading-10 text-gray-600 dark:text-gray-400">
                        no results found.
                      </p>
                    }
                    setSetCategoriesOptions={setChannelOptions}
                  />
                )}
              </div>
            )}
            {videoOptionsSelections?.length > 0 && (
              <div>
                <FormLabel className="block text-sm font-medium mb-1">
                  Videos
                </FormLabel>
                {videoOptionsSelections?.length > 0 && (
                  <MultipleSelector
                    setCategoriesOptions={videoOptions}
                    defaultOptions={videoOptionsSelections}
                    placeholder="Select video"
                    emptyIndicator={
                      <p className="text-center border border-input text-lg leading-10 text-gray-600 dark:text-gray-400">
                        no results found.
                      </p>
                    }
                    setSetCategoriesOptions={setVideoOptions}
                  />
                )}
              </div>
            )}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-sm font-medium">
                    Content<span className="text-red-500">*</span>
                  </FormLabel>
                  <FormControl>
                    <RichTextEditor
                      content={field.value}
                      onChange={field.onChange}
                      videoOptions={videoOptionsSelections}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div>
              <FormLabel className="block text-sm font-medium mb-1">
                Attachments
              </FormLabel>
              <div className="w-full">
                <DocumentUpload
                  attchements={attachments}
                  setAttchments={setAttachments}
                  setDisableButton={setDisableButton}
                  isBlog={true}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Link href="/blogs">
                <Button
                  disabled={disableButton}
                  type="button"
                  variant="outline"
                >
                  Cancel
                </Button>
              </Link>
              <Button
                type="button"
                onClick={(e) => handleSubmit(e, form.getValues(), "draft")}
                className="px-4 py-2 bg-white border text-red-700 border-red-300 rounded-md hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-colors"
                disabled={!validFunction(form.getValues()) || disableButton}
              >
                Save to Drafts
              </Button>
              <Button
                type="submit"
                disabled={!validFunction(form.getValues()) || disableButton}
              >
                {blogState.isLoading.saving ? "Saving..." : "Save & Publish"}
              </Button>
            </div>
          </form>
        </Form>
      </main>
    </div>
  );
};

export default BlogEditor;
