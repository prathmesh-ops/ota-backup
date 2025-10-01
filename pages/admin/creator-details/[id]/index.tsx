// @ts-nocheck
/* eslint-disable */
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRouter } from "next/router";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { useGlobal } from "@/context/gloabl-context";
// import VideoList from "../video/list";
import tippy from "tippy.js";
import ChannelDetailLoader from "@/components/skelton_loader/ChannelDetailLoader";

import Loader from "@/components/common/Loader";
import React, { useState, useEffect, PureComponent } from "react";
import {
  EllipsisVertical,
  LucideSeparatorHorizontal,
  Minus,
  MoreHorizontal,
  SeparatorHorizontal,
  SeparatorHorizontalIcon,
} from "lucide-react";
import AdminChannelCard from "../../admin-channel-card/AdminChannelCard";
import AdminVideoCard from "../../admin-video-card/AdminVideoCard";
import {
  Facebook,
  Instagram,
  Youtube,
  BookText as TikTok,
  ChevronDown,
  Clock,
  Users,
  PlayCircle,
  DollarSign,
} from "lucide-react";
import { useParams } from "next/navigation";
import Api from "@/services/ApiServices";
import Link from "next/link";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { PieChart, Pie, Sector } from "recharts";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ProfileStep } from "@/components/wizard/ProfileStep";
import DynamicHTML from "@/components/channel/dynamicHtml";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";

const data = [
  {
    name: "Page A",
    uv: 4000,
    pv: 2400,
    amt: 2400,
  },
  {
    name: "Page B",
    uv: 3000,
    pv: 1398,
    amt: 2210,
  },
  {
    name: "Page C",
    uv: 2000,
    pv: 9800,
    amt: 2290,
  },
  {
    name: "Page D",
    uv: 2780,
    pv: 3908,
    amt: 2000,
  },
  {
    name: "Page E",
    uv: 1890,
    pv: 4800,
    amt: 2181,
  },
  {
    name: "Page F",
    uv: 2390,
    pv: 3800,
    amt: 2500,
  },
  {
    name: "Page G",
    uv: 3490,
    pv: 4300,
    amt: 2100,
  },
];

const data1 = [
  { name: "Group A", value: 400 },
  { name: "Group B", value: 300 },
  { name: "Group C", value: 300 },
  { name: "Group D", value: 200 },
];

const data2 = [
  { name: "Group A", value: 400 },
  { name: "Group B", value: 300 },
  { name: "Group C", value: 300 },
  { name: "Group D", value: 200 },
];

const renderActiveShape = (props: any) => {
  const RADIAN = Math.PI / 180;
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    percent,
    value,
  } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? "start" : "end";

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
        {payload?.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
        stroke={fill}
        fill="none"
      />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text
        x={ex + (cos >= 0 ? 1 : -1) * 12}
        y={ey}
        textAnchor={textAnchor}
        fill="#333"
      >{`PV ${value}`}</text>
      <text
        x={ex + (cos >= 0 ? 1 : -1) * 12}
        y={ey}
        dy={18}
        textAnchor={textAnchor}
        fill="#999"
      >{`(Rate ${((percent * 100)||0)?.toFixed(2)}%)`}</text>
    </g>
  );
};

const renderActiveShape1 = (props: any) => {
  const RADIAN = Math.PI / 180;
  const {
    cx,
    cy,
    midAngle,
    innerRadius,
    outerRadius,
    startAngle,
    endAngle,
    fill,
    payload,
    percent,
    value,
  } = props;
  const sin = Math.sin(-RADIAN * midAngle);
  const cos = Math.cos(-RADIAN * midAngle);
  const sx = cx + (outerRadius + 10) * cos;
  const sy = cy + (outerRadius + 10) * sin;
  const mx = cx + (outerRadius + 30) * cos;
  const my = cy + (outerRadius + 30) * sin;
  const ex = mx + (cos >= 0 ? 1 : -1) * 22;
  const ey = my;
  const textAnchor = cos >= 0 ? "start" : "end";

  return (
    <g>
      <text x={cx} y={cy} dy={8} textAnchor="middle" fill={fill}>
        {payload?.name}
      </text>
      <Sector
        cx={cx}
        cy={cy}
        innerRadius={innerRadius}
        outerRadius={outerRadius}
        startAngle={startAngle}
        endAngle={endAngle}
        fill={fill}
      />
      <Sector
        cx={cx}
        cy={cy}
        startAngle={startAngle}
        endAngle={endAngle}
        innerRadius={outerRadius + 6}
        outerRadius={outerRadius + 10}
        fill={fill}
      />
      <path
        d={`M${sx},${sy}L${mx},${my}L${ex},${ey}`}
        stroke={fill}
        fill="none"
      />
      <circle cx={ex} cy={ey} r={2} fill={fill} stroke="none" />
      <text
        x={ex + (cos >= 0 ? 1 : -1) * 12}
        y={ey}
        textAnchor={textAnchor}
        fill="#333"
      >{`PV ${value}`}</text>
      <text
        x={ex + (cos >= 0 ? 1 : -1) * 12}
        y={ey}
        dy={18}
        textAnchor={textAnchor}
        fill="#999"
      >{`(Rate ${((percent * 100)||0)?.toFixed(2)}%)`}</text>
    </g>
  );
};

const CreatorDetails = () => {
  const router = useRouter();
  const { id } = router.query;
  const { channelDetail, refreshChannel, setChannelDetail, account_type } =
    useGlobal();
  const [isPopoverOpen, setIsPopoverOpen] = useState<boolean>(false);
  const [isPopoverOpenProfile, setIsPopoverOpenProfile] =
    useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [creator, setCreator] = useState<any>(null);
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);
  const [activeIndex1, setActiveIndex1] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  const [socialPlatforms, setsocialPlatforms] = useState<any>([
    {
      platform: "facebook",
      iconSrc: "/images/social-facebook.png",
      placeholder: "https://www.facebook.com/",
      url: "",
    },
    {
      platform: "instagram",
      iconSrc: "/images/social-instagram.png",
      placeholder: "https://www.instagram.com/",
      url: "",
    },
    {
      platform: "twitter",
      iconSrc: "/images/twitter-logo.png",
      placeholder: "https://www.twitter.com/",
      url: "",
    },
    {
      platform: "linkedin",
      iconSrc: "/images/social-linkdin.png",
      placeholder: "https://www.linkedin.com/",
      url: "",
    },
  ]);
  const onPieEnter = (_: any, index: React.SetStateAction<number>) => {
    setActiveIndex(index);
  };

  const onPieEnter1 = (_: any, index: React.SetStateAction<number>) => {
    setActiveIndex1(index);
  };
  const handleShare = (url: string) => {
    if (url) {
      window.open(url, "_blank", "width=600,height=400");
    }
  };
  const handleUpdateChannel = () => {
    setIsPopoverOpenProfile(true); // Close the Popover
  };

  const query = useParams();

  useEffect(() => {
    if (id) {
      fetchCreatorDetails();
    }
  }, [id]);

  if (loading) {
    return <ChannelDetailLoader />;
  }
  // const unique_url = `https://dev-app.ontrackagent.com/channel/${id}`;

  const fetchCreatorDetails = async () => {
    setLoading(true);
    try {
      const result = await Api.fetchCreatorDetails(Number(query?.id));
      if (result.status) {
        // alert("watcher>>>>>" + JSON.stringify(result.data));
        setCreator(result.data);
        setLoading(false);

        // setTotalPages(result.data.totalPages || 1);
      } else {
        setCreator([]); // Set an empty array if data is not valid
        setLoading(false);
      }
    } catch (error) {
      setCreator([]); // Set empty array to prevent map error

      setLoading(false);
    }
  };
  const unique_categories_demo = [
    "Real Estate",
    "Latest Training",
    "Agents",
    "Beginners Guide",
  ];
  if (loading) {
    return <ChannelDetailLoader />;
  }

  // Function to format revenue with K (thousands), M (millions), B (billions)
  const formatRevenue = (num: any) => {
    if (!num) return "0";

    if (num >= 1_000_000_000) {
      //@ts-ignore
      return (num / 1_000_000_000)?.toFixed(1) + "B";
    } else if (num >= 1_000_000) {
      //@ts-ignore
      return (num / 1_000_000)?.toFixed(1) + "M";
    } else if (num >= 1_000) {
      //@ts-ignore
      return (num / 1_000)?.toFixed(1) + "K";
    } else {
      return num.toString();
    }
  };
  const handleDeactivateUser = async () => {
    try {
      // First check if user has channels before attempting deactivation
      const channelCount = creator?.channel_count || 0;
      const videoCount = creator?.video_count || 0;

      if (channelCount > 0) {
        // Return error response if user has channels
        return {
          success: false,
          message: `Can't deactivate user. User has ${channelCount} channel${channelCount > 1 ? 's' : ''} and ${videoCount} video${videoCount > 1 ? 's' : ''} that need to be deleted first.`,
        };
      }

      const response = await Api.deactivateUser(Number(id));
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      
       if(response.data.success){
        setTimeout(() => {
          // if (setRefreshChannel) {
          //   setRefreshChannel((prev) => !prev);
          // } else {
          //   // Fallback if setRefreshChannel is not available
          //   window.location.reload();
          // }
          router.push("/admin/accounts")
        }, 1500);
      }
      return response.data;
    } catch (error) {
      console.error("Error deactivating user:", error);
      // Return a formatted error response
      return {
        data: {
          success: false,
          message: "An unexpected error occurred while deactivating the user",
        },
        statusCode: 500,
        timestamp: new Date().toISOString(),
      };
    }
  };
  // Calculate total revenue
  const totalRevenue =
    (creator?.channel_revenue || 0) + (creator?.video_revenue || 0);
  const handleSubmit = (formData: any): void => {};
  return (
    <div className="w-full h-full sm:py-4 p-0 !pt-1 bg-transparent mt-4">
      <div className="mx-auto relative bg-white rounded-lg">
        <div className="flex items-start justify-between md:flex-nowrap flex-wrap-reverse gap-4 p-5  border-b">
          {/* Left Section */}
          <div className="flex flex-row">
            <div className="flex sm:flex-row flex-col sm:mt-0 -mt-10 gap-4">
              <Avatar className="h-[114px] w-[114px] mr-3">
                <AvatarImage
                  src={creator?.user_profile?.profile_picture}
                  alt={creator?.name}
                />
                <AvatarFallback className="bg-[#f3f4f6] text-5xl font-semibold text-[#d4203a]">
                  {creator?.name?.[0]}
                </AvatarFallback>
              </Avatar>
              <div className="flex flex-col">
                <div className="flex flex-row items-center">
                  <h3
                    id="channel-name"
                    className="text-2xl font-semibold truncate max-w-[300px] line-clamp-2 capitalize"
                  >
                    {creator?.name || "Crator Name"}
                  </h3>

                  <span
                    className={`text-[14px] font-medium w-[75px] h-[24px] flex flex-row justify-center items-center rounded-xl ml-3 text-center leading-3 bg-[#FEF3C7] text-[#92400E] capitalize`}
                  >
                    {creator?.account_type || "Create"}
                  </span>
                </div>
                <div className="flex gap-2 text-base mt-2 flex-wrap font-medium">
                  <p>{creator?.channel_count || 0} Channels</p>
                  <span className="text-[#999999]">|</span>
                  <p>{formatRevenue(creator?.total_members || 0)} Members</p>
                  <span className="text-[#999999]">|</span>
                  <p>{creator?.video_count || 0} Videos</p>
                  <span className="text-[#999999]">|</span>
                  <p>$ {formatRevenue(totalRevenue.toFixed(2) || 0)} Revenue</p>
                </div>
                <div className="flex justify-between gap-x-2 mt-4 gap-y-4 mb-0 !mr-0 flex-wrap">
                  {unique_categories_demo?.map((category, index) => (
                    <p
                      key={index}
                      className="px-3 py-1 bg-[#EBEBEB] text-[#444444] rounded-full text-xs font-normal capitalize"
                    >
                      {category}
                    </p>
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Right Section */}
          <div className="flex flex-col gap-6 justify-between h-full">
            <div className="flex flex-row justify-end items-start h-full flex-grow">
              <div>
                <span
                  className={`px-4 py-[6px] text-[14px] capitalize rounded-full flex justify-center items-center ${
                    channelDetail.status !== "Active"
                      ? "bg-[#D8F5E9] text-[#0C5132]"
                      : "bg-red-100 text-primary-default"
                  }`}
                >
                  {channelDetail.status || "active"}
                </span>
              </div>
              <div className="flex space-x-3 items-start">
                <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
                  <PopoverTrigger asChild>
                    <div className="cursor-pointer">
                      <EllipsisVertical />
                    </div>
                  </PopoverTrigger>
                  <PopoverContent
                    className="w-36 bg-white p-2 rounded-lg shadow-md"
                    align="end"
                    sideOffset={10}
                  >
                    <div>
                      <div
                        className="cursor-pointer text-sm hover:bg-gray-100 p-2 rounded-md"
                        onClick={handleUpdateChannel}
                      >
                        Edit Creator
                      </div>
                      <div
                        className="cursor-pointer text-sm hover:bg-red-50 p-2 rounded-md text-red-600"
                        onClick={() => setIsDeactivateDialogOpen(true)}
                      >
                        Deactivate User
                      </div>
                    </div>
                  </PopoverContent>
                </Popover>
              </div>
              {/* <div className="sm:flex flex-wrap  gap-x-2 mt-auto">
                {channelDetail?.tags?.filter((tag: any) => tag.trim() !== "")
                  .length > 0 &&
                  channelDetail?.tags
                    .filter((tag: any) => tag.trim() !== "")
                    .map((tag: any, index: any) => (
                      <span
                        key={index}
                        className="text-[#C0C0C0] bg-[#393939] font-normal px-2 py-1 rounded-xl text-xs"
                      >
                        {tag}
                      </span>
                    ))}
              </div> */}
            </div>
            <div className="flex flex-row gap-4">
              <Button
                className="border border-[#D1D5DB] rounded-lg text-[14px] font-medium"
                variant="outline"
                onClick={() =>
                  router.push(
                    {
                      pathname: `/admin/creator-details/${id}/channels`,
                      query: {
                        admin_profile_id: id,
                        admin_profile_name: channelDetail?.name,

                        // Add other relevant details as needed
                      },
                    },
                    `/admin/creator-details/${id}/channels`
                  )
                }
              >
                Channels
              </Button>
              {/* <Button
                className="border border-[#D1D5DB] rounded-lg text-[14px] font-medium"
                variant="outline"
              >
                Transactions
              </Button>
              <Button
                className="border border-[#D1D5DB] rounded-lg text-[14px] font-medium"
                variant="outline"
              >
                Payment History
              </Button> */}
            </div>
          </div>
        </div>
        <div className="flex items-center justify-between md:flex-nowrap flex-wrap-reverse gap-4  border-b border-gray-200 sm:px-8 px-4 sm:py-[18px] py-3">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-10 text-sm">
            <div>
              <h3 className="text-[#6B7280] font-medium">EMAIL</h3>
              <p className="text-[#303030] text-[13px] font-[550]">
                {creator?.email || "-"}
              </p>
            </div>
            <div>
              <h3 className="text-[#6B7280] font-medium">PHONE</h3>
              <p className="text-[#303030] text-[13px] font-[550]">
                {creator?.phone || "-"}
              </p>
            </div>
            <div>
              <h3 className="text-[#6B7280] font-medium">ADDRESS</h3>
              <p className="text-[#303030] text-[13px] font-[550]">
                {creator?.user_profile?.address || "-"}
              </p>
            </div>
            <div>
              <h3 className="text-[#6B7280] font-medium">COMPANY</h3>
              <p>
                {creator?.company_website ? (
                  <Link href={creator.company_website}>
                    {creator.company_name}
                  </Link>
                ) : (
                  <span>
                    {creator?.company_name ? creator?.company_name : "-"}
                  </span>
                )}
              </p>
            </div>
            <div>
              <h3 className="text-[#6B7280] font-medium">PLAN</h3>
              <p className="text-[#303030] text-[13px] font-[550]">
                {creator?.plan_name || "-"}
              </p>
            </div>
          </div>

          <div className="flex flex-row items-center gap-4 ">
            {/* {socialPlatforms.map((platform: any, index: any) => (
                   <button
                     onClick={() => handleShare(platform.url)}
                     className="transform transition-transform hover:scale-110"
                     key={index}
                   >
                     <Image
                       src={platform?.iconSrc}
                       width={39}
                       height={37}
                       alt={platform?.platform}
                     />
                   </button>
                 ))} */}
          </div>
        </div>
        {/* About Section */}
        <div className="border-b border-gray-200 sm:px-8 px-4 sm:py-[18px] py-3">
          <h2 className="text-sm font-medium text-[#6B7280]">ABOUT</h2>
          <p className="text-[#303030] leading-relaxed text-sm font-normal pt-1">
            <DynamicHTML htmlContent={creator?.user_profile?.bio} />
          </p>
        </div>

        {/* Creator Name */}
        <h1 className="text-xl font-medium text-gray-900 sm:px-8 px-4 sm:py-[18px] py-3 sm:pb-0 pb-0">
          {/* {creator?.name} */}
          Analytics
        </h1>

        {/* Filter Controls */}
        <div className="flex gap-4 sm:px-8 p-4 sm:pb-4 hidden">
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-gray-200">
            <Clock size={16} className="text-gray-500" />
            Last 30 days
          </button>
          <button className="flex items-center gap-2 px-4 py-2 bg-white rounded-md border border-gray-200">
            All Channels
            <ChevronDown size={16} className="text-gray-500" />
          </button>
        </div>
        <div className=" sm:p-8 p-4 sm:pt-0 pt-0 mt-3">
          <div className="bg-white rounded-xl py-3 px-3 border border-gray-200 flex md:flex-row flex-col">
            <div className="grid md:grid-cols-5 grid-cols-2 w-full ">
              {[
                {
                  title: "Total Revenue",
                  value: `$${formatRevenue(totalRevenue ||0)}`,
                },
                {
                  title: "Memberships Revenue",
                  value: `$${formatRevenue(creator?.channel_revenue||0)}`,
                },
                {
                  title: "Exclusive Video Revenue",
                  value: `$${formatRevenue(creator?.video_revenue||0)}`,
                },
                {
                  title: "Memberships Sold",
                  value: `${formatRevenue(creator?.total_members)}`,
                },
                {
                  title: "Exclusive Video Sold",
                  value: `${formatRevenue(creator?.exclusive_video_sold)}`,
                },
              ].map((item, index) => (
                <div
                  key={index}
                  className={`py-2 px-3 ${
                    index < 4 ? "sm:border-r border-gray-200" : ""
                  }`}
                >
                  <h3 className="text-[#303030] text-[14px] font-medium mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[14px] font-bold">{item.value}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
        <div className="flex gap-5 hidden">
          <ResponsiveContainer
            className="min-h-64 w-1/2"
            width="100%"
            height="100%"
          >
            <AreaChart
              width={500}
              height={400}
              data={data}
              margin={{
                top: 10,
                right: 30,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D71E3A" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#D71E3A" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" />
              <XAxis className="text-xs" dataKey="name" />
              <YAxis className="text-xs" />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="uv"
                stroke="#D71E3A"
                fill="url(#colorUv)"
              />
            </AreaChart>
          </ResponsiveContainer>

          <ResponsiveContainer
            className="min-h-64 w-1/2"
            width="100%"
            height="100%"
          >
            <AreaChart
              width={500}
              height={400}
              data={data}
              margin={{
                top: 10,
                right: 30,
                left: 0,
                bottom: 0,
              }}
            >
              <defs>
                <linearGradient id="colorUv" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D71E3A" stopOpacity={0.8} />
                  <stop offset="100%" stopColor="#D71E3A" stopOpacity={0} />
                </linearGradient>
              </defs>

              <CartesianGrid strokeDasharray="3 3" />
              <XAxis className="text-xs" dataKey="name" />
              <YAxis className="text-xs" />
              <Tooltip />

              <Area
                type="monotone"
                dataKey="uv"
                stroke="#D71E3A"
                fill="url(#colorUv)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="flex hidden">
          <div className="flex gap-5 w-full">
            <div className="flex gap-5 w-full p-3 ">
              <ResponsiveContainer
                className="min-h-64 w-1/3"
                width="100%"
                height="100%"
              >
                <PieChart width={400} height={400}>
                  <Pie
                    activeIndex={activeIndex}
                    activeShape={renderActiveShape}
                    data={data1}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    onMouseEnter={onPieEnter}
                    className="text-sm"
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          {/* </div> */}
          <ResponsiveContainer
            className="min-h-64 w-1/2"
            width="100%"
            height="100%"
          >
            <PieChart width={400} height={400}>
              <Pie
                activeIndex={activeIndex1}
                activeShape={renderActiveShape1}
                data={data2}
                cx="50%"
                cy="50%"
                innerRadius={60}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
                onMouseEnter={onPieEnter1}
                className="text-sm"
              />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
       <DeleteConfirmationDialog
        isOpen={isDeactivateDialogOpen}
        onClose={() => {setIsDeactivateDialogOpen(false);}}
        onConfirm={handleDeactivateUser}
        title="Do you want to deactivate this user?"
        description="Are you sure you want to deactivate this user? This action can't be undone"
        confirmText="Deactivate"
        cancelText="Cancel"
        itemName={creator?.name}
        itemType="user"
      />
      <Dialog
        open={isPopoverOpenProfile}
        onOpenChange={() => setIsPopoverOpenProfile(false)}
      >
        <DialogContent className="max-w-[1000px] w-full p-0">
          <DialogHeader className="p-6 pb-4 border-b">
            <DialogTitle className="text-2xl font-medium">
              Profile Details
            </DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Update creator profile information below
            </DialogDescription>
          </DialogHeader>
          <div className="px-6 pb-6 -mt-4">
            <div className="w-full bg-white rounded-lg">
              <ProfileStep
                onSubmit={handleSubmit}
                planDetails={false}
                updateProfile={true}
                creator={creator}
                onBack={() => setIsPopoverOpenProfile(false)}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default CreatorDetails;
