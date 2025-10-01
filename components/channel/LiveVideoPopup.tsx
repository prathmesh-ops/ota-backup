// @ts-nocheck
import React, { useEffect, useState, useRef } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/router";
import { v4 as uuidv4 } from "uuid";
import { X, Clock, Calendar as CalendarIcon } from "lucide-react";
import { z } from "zod";

import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { Textarea } from "../ui/textarea";
import { Button } from "../ui/button";
import {
  Select,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectValue,
} from "../ui/select";
import { Label } from "../ui/label";
import { toast } from "react-toastify";
import { Popover, PopoverTrigger, PopoverContent } from "../ui/popover";
import { Calendar } from "../ui/calendar";
import { cn } from "@/lib/utils";

import MultipleSelector from "../common/MultipleSelector";
import { useGlobal } from "@/context/gloabl-context";
import { useSocket, useSocketStream } from "@/customHooks/useSocketSream";
import Api from "@/services/ApiServices";
import { extractIdFromSlug, slugify } from "@/utils/text_utils";
import { currentDate } from "@/constants/utils/date";
import { useCategories } from "@/customHooks/useCategory";

interface CreateChannelPopUpProps {
  closeIcon: () => void;
  updateState?: boolean;
  channelData?: any;
  channelId?: any;
  setIsModalUploadMinutes?: any;
  channel?:any;
}

const schema = z
  .object({
    title: z.string().min(1, "Video title is required").max(50),
    description: z.string().min(1, "Description is required").max(500),
    type: z.enum(["exclusive", "free", "membership"]),
    price: z
      .preprocess((val) => {
        if (val === "" || val === null || val === undefined) return null;
        const num = Number(val);
        return isNaN(num) ? val : num;
      }, z.number().positive("Enter a valid price").nullable())
      .optional(),
    // Add validation for category
    category: z.any().refine((val) => val !== undefined, {
      message: "Please select at least one category",
    }),
    // Add validation for duration
    duration: z.string().min(1, "Please select a duration"),
  })
  .refine(
    (data) => {
      if (data.type === "exclusive") {
        return data.price !== null && typeof data.price === "number";
      }
      return true;
    },
    {
      message: "Price is required for exclusive videos.",
      path: ["price"],
    }
  );

const LiveVideoPopup: React.FC<CreateChannelPopUpProps> = ({
  closeIcon,
  channelData = {},
  channelId,
  setIsModalUploadMinutes,
  channel
}) => {
  const { setRefreshChannel, setLiveData } = useGlobal();
  const router = useRouter();

  const [typeData, setTypeData] = useState("free");
  const [streamTypeData, setStreamTypeData] = useState();
  const [timeDuration, setTimeDuration] = useState();
  const [fee, setFee] = useState<number>(null);
  const [date, setDate] = React.useState<Date | undefined>(new Date());
  const [setCategoriesOptions, setSetCategoriesOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [uploadMinuteData, setUploadMinuteData] = useState<any>(null);
    const [options, setOptions] = useState([]);
  const [priceTag, setPriceTag] = useState<string>(null); // Track 10% fee dynamically
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const percentage = Number(
    userData?.package?.features.filter(
      (item: any) => item.feature_key === "revenue_split"
    )?.[0]?.feature_value
  );
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      title: "",
      description: "",
      category: undefined,
      type: "free",
      price: null,
      stream_type: undefined,
      date: new Date(),
      time: "",
      duration: "",
    },
  });
const {
    data:categories,
    isLoading: categoryLoading,
    error: categoryError,
  } = useCategories();

  // Log categories when they change
  useEffect(() => {

  }, [categories]);

  // Update form when options change
  useEffect(() => {
  

    // Update form value
    if (options && options.length > 0) {
      // Make sure the form knows about the options
      form.setValue('category', setCategoriesOptions.length > 0 ? setCategoriesOptions : undefined);
    }
  }, [options, form, setCategoriesOptions]);

  // Debug log for MultipleSelector props
  useEffect(() => {
    // console.log("MultipleSelector props:", {
    //   setCategoriesOptions,
    //   defaultOptions: options,
    //   optionsLength: options?.length || 0,
    //   hasOptions: Boolean(options && options.length > 0)
    // });
  }, [options, setCategoriesOptions]);
  const {
    handleSubmit,
    formState: { errors },
    control,
    getValues,
  } = form;
  const handleCloseIcon = () => closeIcon();

  const typeChange = (value: string) => setTypeData(value);
  const streamTypeChange = (value: string) => setStreamTypeData(value);
  const durationChange = (value: string) => setTimeDuration(value);

  const onSubmit = async (data: any) => {
    // The form validation through Zod will handle required fields
    setIsLoading(true);
    if (
      uploadMinuteData?.total_minutes - uploadMinuteData?.total_video_minutes <
      Number(timeDuration)
    ) {
      setIsModalUploadMinutes && setIsModalUploadMinutes(true);
      setIsLoading(false);
      closeIcon();
    } else {
      const payload = {
        title: data.title,
        description: data.description,
        video_creator_id: userData.id,
        channel_id: Number(extractIdFromSlug(channelId)),
        access_type: typeData,
        // price:
        //   typeData === "exclusive" && data?.price
        //     ? Number(Number(data?.price).toFixed(2))
        //     : null,
        category_id: setCategoriesOptions?.map((item) =>
          Number(item?.category_id)
        ),
        allow_comments: true,
        allow_watch_comments: true,
      };
      try {
        const response = await Api.liveVideoUpstream(payload);
        if (response.status) {

          // Store the selected duration in localStorage before redirecting
          if (timeDuration) {
            localStorage.setItem('stream_selected_duration', timeDuration.toString());
          }

          router.push(
            `/channel/${slugify(channel?.name,channel?.id)}/live-video/${slugify(
              response.data.live_stream_title,
              response.data.live_stream_id
            )}?streamkey=${response.data.streamKey}`
          );
        }
        closeIcon();
      } catch (error) {
        toast.error("Error starting live video");
      } finally {
        setIsLoading(false);
      }
    }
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
  useEffect(() => {


    if (categories && Array.isArray(categories) && categories.length > 0) {
      const newData = categories.map((item) => ({
        label: item.label,
        value: item.name,
        category_id: item.id,
      }));


      // Only update if we have valid data from API
      if (newData && newData.length > 0) {
        setOptions(newData);
      }
    } else {

      // We already initialized with OPTIONS, so no need to set again
    }
  }, [categories]);
  return (
    <div className="px-4 sm:px-6 lg:px-8">
      <div className="sm:max-w-6xl mx-auto max-h-screen max-[500px]:max-h-[85vh] mt-11 text-black">
        <div className="bg-white shadow-lg rounded-lg pb-4 pt-0">
          <div className="flex justify-between items-center py-4 px-6 border-b border-[#DBDBDB]">
            <h1 className="text-2xl font-semibold text-[#111827]">
              Live Video
            </h1>
            <button
              onClick={handleCloseIcon}
              className="text-[#9CA3Af] hover:text-[#9CA3Af]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <Form {...form}>
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
              <div className="sm:flex block">
                {/* Left Panel */}
                <div className="sm:w-1/2 border-r px-7 py-5">
                  {/* Title */}
                  <FormField
                    control={control}
                    name="title"
                    render={({ field }) => (
                      <FormItem className="space-y-1">
                        <Label className="text-[13px] text-[#374151] font-medium">
                          Video Title
                        </Label>
                        <FormControl>
                          <Input
                            placeholder="e.g Commercial Real Estate"
                            maxLength={50}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Description */}
                  <FormField
                    control={control}
                    name="description"
                    render={({ field }) => (
                      <FormItem className="space-y-1 mt-4">
                        <Label className="text-[13px] text-[#374151] font-medium">
                          Description
                        </Label>
                        <FormControl>
                          <Textarea
                            placeholder="Enter detailed description"
                            maxLength={500}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Category */}
                  <FormField
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <FormItem className="mt-4">
                        <Label className="text-[13px] text-[#374151] font-medium">
                          Category <span className="text-red-500">*</span>
                        </Label>
                        <FormControl>
                         {options && options.length > 0 && <MultipleSelector
                            setCategoriesOptions={setCategoriesOptions}
                            defaultOptions={options && options.length > 0 ? options : []}
                            placeholder="Select category"
                            setSetCategoriesOptions={(selectedOptions) => {

                              setSetCategoriesOptions(selectedOptions);
                              // Update form field value when categories change
                              field.onChange(selectedOptions.length > 0 ? selectedOptions : undefined);
                            }}
                            emptyIndicator={
                              <p className="text-center border border-input text-lg leading-10 text-gray-600 dark:text-gray-400">
                                No categories found. Please try again.
                              </p>
                            }
                            loadingIndicator={
                              <p className="text-center py-4 text-gray-600">
                                Loading categories...
                              </p>
                            }
                          />}
                        </FormControl>
                        <FormMessage>{errors.category?.message}</FormMessage>
                      </FormItem>
                    )}
                  />
                </div>

                {/* Right Panel */}
                <div className="sm:w-1/2 px-7 py-5">
                  {/* <div>
                    <FormField
                      control={control}
                      name="stream_type"
                      render={({ field }) => (
                        <FormItem className="mb-4">
                          <Label className="text-[13px] text-[#374151] font-medium">
                            Stream Type
                          </Label>
                          <FormControl>
                            <Select
                              value={streamTypeData}
                              onValueChange={streamTypeChange}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Select stream type" />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="instant">
                                  Instant Live Stream
                                </SelectItem>
                                <SelectItem value="schedule">
                                  Schedule Live Stream
                                </SelectItem>
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage>{errors.type?.message}</FormMessage>
                        </FormItem>
                      )}
                    />
                  </div> */}
                  {streamTypeData === "schedule" && (
                    <div>
                      {/* Date Picker */}
                      <FormField
                        control={control}
                        name="date"
                        render={({ field }) => (
                          <FormItem className="mb-4">
                            <Label className="text-[13px] text-[#374151] font-medium">
                              Select Date
                            </Label>
                            <FormControl>
                              <Popover>
                                <PopoverTrigger asChild>
                                  <Button
                                    variant="outline"
                                    className="w-full justify-start text-left font-normal"
                                  >
                                    <CalendarIcon className="mr-2 h-4 w-4" />
                                    {field.value ? (
                                      currentDate(field.value)
                                    ) : (
                                      <span>Select a date</span>
                                    )}
                                  </Button>
                                </PopoverTrigger>
                                <PopoverContent className="w-auto p-0">
                                  <Calendar
                                    mode="single"
                                    selected={field.value}
                                    onSelect={field.onChange}
                                    initialFocus
                                    fromDate={new Date()}
                                  />
                                </PopoverContent>
                              </Popover>
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      {/* Time Picker */}
                      <FormField
                        control={control}
                        name="time"
                        render={({ field }) => (
                          <FormItem className="mb-4">
                            <Label className="text-[13px] text-[#374151] font-medium">
                              Select Time
                            </Label>
                            <FormControl>
                              <input
                                type="time"
                                className="w-full border border-input rounded-md p-2 text-sm"
                                {...field}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  )}

                  <div className="">
                    {/* Duration */}
                    <FormField
                      control={control}
                      name="duration"
                      render={({ field }) => (
                        <FormItem className="mb-4">
                          <Label className="text-[13px] text-[#374151] font-medium">
                            Time Duration <span className="text-red-500">*</span>
                          </Label>
                          <FormControl>
                            <Select
                              value={timeDuration}
                              onValueChange={(value) => {
                                durationChange(value);
                                field.onChange(value);
                              }}
                            >
                              <SelectTrigger className="mt-1">
                                <SelectValue placeholder="Please select time duration" />
                              </SelectTrigger>
                              <SelectContent>
                                {Array.from(
                                  { length: (60 - 5) / 5 + 1 },
                                  (_, i) => {
                                    const value = (i * 5 + 5).toString(); // generates values 5, 10, ..., 300
                                    return (
                                      <SelectItem key={value} value={value}>
                                        {value} minutes
                                      </SelectItem>
                                    );
                                  }
                                )}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          <FormMessage>{errors.duration?.message}</FormMessage>
                        </FormItem>
                      )}
                    />
                  </div>
                  <h3 className="text-[18px] font-[600] text-[#111827] mb-2">
                    Preferences
                  </h3>

                  {/* Type */}
                  <FormField
                    control={control}
                    name="type"
                    render={({ field }) => (
                      <FormItem className="mb-4">
                        <Label className="text-[13px] text-[#374151] font-medium">
                          Type
                        </Label>
                        <FormControl>
                          <Select disabled value={typeData} onValueChange={typeChange}>
                            <SelectTrigger className="mt-1">
                              <SelectValue placeholder="Select type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="free">Free Video</SelectItem>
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

                  {/* Price (if exclusive) */}
                  {typeData === "exclusive" && (
                    <FormField
                      control={control}
                      name="price"
                      render={({ field }) => {
                        const handlePriceChange = (
                          e: React.ChangeEvent<HTMLInputElement>
                        ) => {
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
                          if (value.length > 1 && value.startsWith("0")) return;

                          setPriceTag(value);

                          const numericValue = parseFloat(Number(value));

                          if (!isNaN(numericValue)) {
                            const feeCalc =
                              numericValue * (Number(percentage) / 100);
                            setFee(feeCalc.toFixed(2));
                          } else {
                            setFee("0.00");
                          }

                          field.onChange(value);
                        };

                        return (
                          <FormItem className="mb-4">
                            <Label className="text-[13px] font-medium text-[#374151]">
                              One-time Membership Fee
                            </Label>
                            <FormControl>
                              <div className="relative rounded-md">
                                <span className="absolute left-3 top-2.5">
                                  $
                                </span>
                                <Input
                                  {...field}
                                  type="text"
                                  id="price"
                                  // min={0}
                                  // step="1"
                                  className="pl-6 font-semibold"
                                  placeholder="0"
                                  value={field.value || ""}
                                  // onWheel={(e) => e.preventDefault()} // Prevent the default scroll behavior
                                  // style={{ MozAppearance: "textfield" }}
                                  onChange={handlePriceChange}
                                />
                                <span className="absolute right-3 top-2.5">
                                  USD
                                </span>
                              </div>
                            </FormControl>
                            <FormMessage />
                            <div className="text-[13px] text-black mt-2">
                              OnTrack Fees 10%. You receive{" "}
                              <span className="text-[#D71E3A]">
                                ${fee} per sale.
                              </span>
                            </div>
                          </FormItem>
                        );
                      }}
                    />
                  )}
                </div>
              </div>

              {/* Buttons */}
              <div className="flex justify-end space-x-4 pt-4 border-t border-[#DBDBDB] px-6">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCloseIcon}
                  disabled={isLoading}
                >
                  Cancel
                </Button>
                <Button type="submit">
                  {isLoading ? "Loading..." : "Start Live Video"}
                </Button>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
};

export default LiveVideoPopup;
