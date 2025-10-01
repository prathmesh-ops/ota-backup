// @ts-nocheck
/* eslint-disable */
import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  FileUp,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ChannelsSkeletonLoader from "@/components/skelton_loader/ChannelListPageLoader";
import TableSkeleton from "@/components/skelton_loader/Tableskeleoton";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { formatDate } from "@/constants/utils/date";
import { Tooltip } from "react-tooltip";
import { toast } from "react-toastify";
import ProtectedText from "../common/ProtectedText";
import UpgradePlanModal from "../common/UpgradeplanModal";
import Link from "next/link";

const SubscriberList = (channel:any) => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [planType, setPlanType] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [userType, setUserType] = useState(ACCOUNT_TYPE?.CREATOR);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [totalPageCount, setTotalPageCount] = useState(1);
  const [pageLimit, setPageLimit] = useState<any>(10);
  const [showLimitChannel, setSHowLImitChannel] = useState(false);
  const router = useRouter();
  const { id } = router.query;
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const fetchPlans = async () => {
    try {
      const result = await Api.fetchPlans();
      if (result?.data && Array.isArray(result.data)) {
        setPlans(result.data);
      } else {

        setPlans([]);
      }
    } catch (error) {

      setPlans([]);
    }
  };
  const fetchAccountsList = async () => {
    setUsers([]);

    try {
      const result = await Api.fetchSubscriberlList(
        channel?.channel?.id,
        currentPage,
        pageLimit,
        searchQuery,
        statusType
      );

      if (result?.data?.subscribers && Array.isArray(result.data.subscribers)) {
        setUsers(result.data.subscribers);
        setTotalPages(result.data || 1);

        setTotalPageCount(
          result.data
            ? Math.ceil(Number(result.data.total) / Number(result.data.limit))
            : 1
        );
        setLoading(false);
      } else {
        console.error(
          "Invalid data format in fetchAccountslList: ",
          result.data
        );
        setUsers([]);
        setLoading(false);
      }
    } catch (error) {

      setUsers([]);
      setLoading(false);
    }
  };
  useEffect(() => {
    setLoading(true);
    fetchAccountsList();
    fetchPlans();
  }, [searchQuery, planType, currentPage, userType, pageLimit, statusType]);
  useEffect(() => {}, [users]);
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPageCount) {
      setCurrentPage(newPage);
    }
  };

  const handleRowSelect = (userEmail: string) => {
    setSelectedUsers((prev) =>
      prev.includes(userEmail)
        ? prev.filter((email) => email !== userEmail)
        : [...prev, userEmail]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(users.map((user: any) => user.email));
    } else {
      setSelectedUsers([]);
    }
  };

  const handleNotificationPopup = () => {
    // Implement notification popup
  };

  const handleRedirection = () => {
    // Implement redirection
  };
  const handleExport = () => {
    if(userData.plan_name==="Supernova Star Plan"){

      if (!users || users.length === 0) {
        toast.error("No data available to export!");
        return;
      }
  
      // Convert data to CSV format
      const headers = Object.keys(users[0]).join(",") + "\n"; // Extract column headers
      const rows = users
        ?.map((row: any) => Object.values(row).join(","))
        .join("\n"); // Convert rows
      const csvContent = "data:text/csv;charset=utf-8," + headers + rows;
  
      // Create a downloadable file
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", "Subscriber_members");
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }else{
      setSHowLImitChannel(true)
    }
  };
  //@ts-ignore
  if (loading) {
    <TableSkeleton />;
  }
  return (
    <>
      <div className="min-h-[300px] bg-white">
        {/* <div className="max-w-[1400px] mx-auto py-6"> */}
        <div className="">
          <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
            <div className="relative w-full !h-[32px] flex items-center">
              <Input
                type="text"
                placeholder="Search for Member..."
                className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
                <Search className="text-[#8A8A8A] w-3 h-4" />
              </div>
            </div>
            <Select
              value={statusType || "all"}
              onValueChange={(value) =>
                setStatusType(value === "all" ? null : value)
              }
            >
              <SelectTrigger className="w-[230px] bg-white !text-[#303030] !h-[32px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Both">Both</SelectItem>
                <SelectItem value="Channel">Channel Membership</SelectItem>
                <SelectItem value="Video">Exclusive Videos</SelectItem>
              </SelectContent>
            </Select>
            <div
              aria-label={`export_csv`}
              onClick={handleExport}
              data-tooltip-id={"export_csv"}
              className="border border-gray-300 py-1 h-[32px] flex text-gray-600 text-[14px] gap-[5px] px-2 flex-row justify-center items-center cursor-pointer rounded-lg"
            >
              Export
              <FileUp className="w-5 h-5 text-red-600" />
            </div>
            {/* <Select
              value={statusType ?? "all"}
              onValueChange={(value) =>
                setStatusType(value === "all" ? null : value)
              }
            >
              <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
                <SelectValue placeholder="All Statuses" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
              </SelectContent>
            </Select> */}
          </div>
          <Tooltip id={"export_csv"} content="Export CSV" place="top" />

          <div className="w-full p-4 pt-0">
            <div className="rounded-[12px] border border-gray-200 overflow-x-auto">
              <table className="w-full table-auto border-collapse">
                <thead>
                  <tr className="bg-[#fafafb] text-left text-sm font-medium text-gray-600 border-b border-gray-200">
                    <th className="px-4 py-[6px] flex items-center gap-4">
                      {/* <input
                        type="checkbox"
                        className="w-[15px] h-[15px] rounded-md cursor-pointer"
                        onChange={(e) => handleSelectAll(e.target.checked)}
                        checked={
                          selectedUsers.length === users.length &&
                          users.length > 0
                        }
                      /> */}
                      <div className="px-4 pl-0 py-2 text-xs text-[#6B7280] font-medium uppercase">
                        Name
                      </div>
                    </th>
                    <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                      Email
                    </th>
                    <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                      Subscriber Type
                    </th>
                    <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                      Subscribed Amount
                    </th>
                    <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                      Subscribed Date
                    </th>
                    {/* <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                      Actions
                    </th> */}
                  </tr>
                </thead>
                <tbody>
                  {loading ? (
                    <tr>
                      <td colSpan={7} className="text-center py-6">
                        {/* <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary-default" /> */}
                        <TableSkeleton />
                      </td>
                    </tr>
                  ) : (
                    <>
                      {Array.isArray(users) && users.length > 0 ? (
                        users.map((user: any, index) => (
                          <tr
                            key={index}
                            className="text-sm text-gray-700 border-t border-gray-200"
                          >
                            <td className="px-4 py-2 flex items-center gap-4">
                              {/* <input
                                type="checkbox"
                                className="w-[18px] h-[18px] rounded-md cursor-pointer"
                                onChange={() => handleRowSelect(user.email)}
                                checked={selectedUsers.includes(user.email)}
                              /> */}
                              <div className="px-4 pl-0 py-1 text-[#303030] text-[13px] font-semibold">
                                <div className="flex items-center space-x-2">
                                  <div className="w-9 h-9 min-w-9 min-h-9 rounded-lg overflow-hidden bg-[#F0F3F4]">
                                    <img
                                      src={
                                        user.profile_picture ||
                                        `https://api.dicebear.com/6.x/initials/svg?seed=${user.name}`
                                      }
                                      alt="User Avatar"
                                      className="w-9 h-9 min-w-9 min-h-9 bg-[#F0F3F4]"
                                    />
                                  </div>
                                  <span
                                    className="text-[13px] font-semibold "
                                    // onClick={() => router.push(`/admin/watcher-details/${user.id}`)}
                                  >
                                    {user.name}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 text-[#303030] text-[13px] font-semibold hover:text-red-500 cursor-pointer">
                              {userData.plan_name ===
                              "Protostar Creator Plan" ? (
                                <ProtectedText
                                  children={user.email}
                                  lockIconSize={15}
                                  customUnlockText={""}
                                  onClickIcon={() => setSHowLImitChannel(true)}
                                />
                              ) : (
                                <div>
                                  <Link href={`mailto:${user.email}`}>
                                    {user.email}
                                  </Link>
                                </div>
                              )}
                            </td>
                            <td
                              className={`px-4 py-2 text-[13px] font-semibold ${
                                user.purchase_type === "Channel"
                                  ? "text-[#0018EE]"
                                  : user.purchase_type === "Video"
                                  ? "text-[#15956E]"
                                  : ""
                              }`}
                            >
                              {user.purchase_type
                                ? user.purchase_type === "Both"
                                  ? "Channel + Video"
                                  : user.purchase_type
                                : "-"}
                            </td>

                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              $
                              {user.purchase_type === "Video"
                                ? user.video_purchase_amount
                                : user.purchase_type === "Channel"
                                ? user.subscription_amount
                                : user.subscription_amount +
                                  user.video_purchase_amount}
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              {user.subscription_date
                                ? formatDate(user.subscription_date)
                                : user?.video_purchase_date
                                ? formatDate(user?.video_purchase_date)
                                : "-"}
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td
                            colSpan={7}
                            className="text-center py-6 text-gray-500"
                          >
                            No data found
                          </td>
                        </tr>
                      )}
                    </>
                  )}
                </tbody>
              </table>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
                <div className="flex items-center gap-2">
                  <span className="text-sm text-gray-700">
                    Page {currentPage} of {totalPageCount}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <Select
                    value={String(pageLimit)}
                    onValueChange={(value) =>
                      setPageLimit(value === "10" ? 10 : Number(value))
                    }
                    defaultValue="10"
                  >
                    <SelectTrigger className="w-[70px] bg-white !text-[#303030] !h-[32px]">
                      <SelectValue placeholder="10" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10</SelectItem>
                      <SelectItem value="20">20</SelectItem>
                      <SelectItem value="50">50</SelectItem>
                      <SelectItem value="100">100</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="h-8"
                  >
                    <ChevronLeft className="h-4 w-4 text-gray-600 " />
                  </Button>
                  <div className="flex items-center gap-1">
                    {Array.from({ length: totalPageCount }, (_, i) => i + 1)
                      .filter((page) => {
                        const distance = Math.abs(page - currentPage);
                        return (
                          distance === 0 ||
                          distance === 1 ||
                          page === 1 ||
                          page === totalPageCount
                        );
                      })
                      .reduce<(number | string)[]>(
                        (acc, page, index, array) => {
                          if (index > 0 && array[index - 1] !== page - 1) {
                            acc.push("...");
                          }
                          acc.push(page);
                          return acc;
                        },
                        []
                      )
                      .map((item, index) => (
                        <React.Fragment key={index}>
                          {typeof item === "string" ? (
                            <span className="px-2 text-gray-400">...</span>
                          ) : (
                            <Button
                              variant={
                                currentPage === item ? "default" : "outline"
                              }
                              size="sm"
                              onClick={() => handlePageChange(item)}
                              className="h-8 w-8"
                            >
                              {item}
                            </Button>
                          )}
                        </React.Fragment>
                      ))}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPageCount}
                    className="h-8"
                  >
                    <ChevronRight className="h-4 w-4 text-gray-600" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
        {/* </div> */}
      </div>
      <UpgradePlanModal
        title="Upgrade Required"
        subText=" This feature is unavailable on your current plan. Upgrade now to unlock contact details and gain access."
        open={showLimitChannel}
        onOpenChange={() => setSHowLImitChannel(false)}
      />
    </>
  );
};

export default SubscriberList;
