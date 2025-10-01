import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  Loader2,
  ChevronRight,
  ChevronLeft,
  Download,
  Check,
  Clock,
  UserRoundCog,
  Edit,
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
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import DeactivateUserPopup from "@/components/model/DeactivateUserPopup";
import SendNotification from "@/components/model/SendNotificationPopup";
import ChannelsSkeletonLoader from "@/components/skelton_loader/ChannelListPageLoader";
import { Button } from "@/components/ui/button";
import { useRouter } from "next/router";
import { formatDate } from "@/constants/utils/date";
import { cn } from "@/lib/utils";
import EnterpriseModal from "@/components/common/EnterPriseModal";
import CreateEnterpriseModal from "./enterpriseModal";
import PlanAssignModal from "./assignPlanModal";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface WatcherTabProps {
  paymentsHistory: any[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedUsers: string[];
  handleSelectAll: (checked: boolean) => void;
  handleRowSelect: (email: string) => void;
}

const DefaultTable = ({ handleOpenModal, handleCloseModal }: any) => {
  const [paymentsHistory, setPaymentsHistory] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [planType, setPlanType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [totalPages, setTotalPages] = useState(10);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [totalPageCount, setTotalPageCount] = useState(1);
  const [statusType, setStatusType] = useState<string | null>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [isPopupOpenAssign, setIsPopupOpenAssign] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<any>();
  const router = useRouter();
  const [debounceTimeout, setDebounceTimeout] = useState<NodeJS.Timeout | null>(
    null
  );
  const { id } = router.query;

  const fetchPlans = async () => {
    try {
      const result = await Api.fetchPlansAdmin(
        currentPage,
        10,
        searchQuery,
        true
      );
      
      if (result?.data && Array.isArray(result.data.data.packages)) {
        setPlans(result.data.data.packages);
        setTotalPageCount(
          result.data
            ? Math.ceil(
                Number(result.data.data.total) / Number(result.data.data.limit)
              )
            : 1
        );
        setLoading(false);
      } else {

        setPlans([]);
        setLoading(false);
      }
    } catch (error) {

      setPlans([]);
      setLoading(false);
    }
  };

  useEffect(() => {
    setLoading(true);
    fetchPlans();
  }, [searchQuery, currentPage]);
  useEffect(() => {
    if (debounceTimeout) {
      clearTimeout(debounceTimeout);
      setCurrentPage(1);
    }
    if (searchQuery) {
      const timeout = setTimeout(() => {
        fetchPlans();
      }, 500); // Debounce delay of 500ms
      setDebounceTimeout(timeout);
    } else {
      fetchPlans();
    }
  }, [searchQuery]); // eslint-disable-next-line react-hooks/exhaustive-deps
  const handleSearch = (value: any) => {
    setCurrentPage(1);

    setSearchQuery(value || null);
  };
  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPageCount) {
      setCurrentPage(newPage);
    }
  };
  const handleRedirection = () => {
    handleOpenModal(<DeactivateUserPopup closeIcon={handleCloseModal} />);
  };

  const handleNotificationPopup = () => {
    handleOpenModal(<SendNotification closeIcon={handleCloseModal} />);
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
      setSelectedUsers(paymentsHistory.map((user: any) => user.email));
    } else {
      setSelectedUsers([]);
    }
  };

  const downLoadPayments = async (paymentId: any) => {
    const response = await Api.invoiceDownoad(paymentId);
  };
  const formatDateMonth = (isoString: any) => {
    const date = new Date(isoString);
    return date.toLocaleString("en-US", { month: "long", year: "numeric" });
  };
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const percenatage = Number(
    userData?.package?.features.filter(
      (item: any) => item.feature_key === "revenue_split"
    )?.[0]?.feature_value
  );
  return (
    <>
      <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
        <div className="relative w-full !h-[32px] flex items-center">
          <Input
            type="text"
            placeholder="Search"
            className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Search className="text-[#8A8A8A] w-3 h-4" />
          </div>
        </div>
        {/* <Select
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
            <SelectItem value="CHANNEL_PAYMENT">Deafult</SelectItem>
            <SelectItem value="VIDEO_PAYMENT">EnterPrise</SelectItem>
          </SelectContent>
        </Select> */}
        <Button
          onClick={() => setIsPopupOpen(true)}
          type="button"
          className="h-[32px] bg-primary-default"
        >
          + Create Enterprise Plan
        </Button>
      </div>

      <div className="w-full p-4 pt-0">
        <div className="rounded-[12px] border border-gray-200 overflow-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-[#fafafb] text-left text-sm font-medium text-gray-600 border-b border-gray-200">
                <th className="px-4 py-2 flex items-center gap-4">
                  <div className="px-4 pl-0 py-2 text-xs text-[#6B7280] font-medium uppercase">
                    Name
                  </div>
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Price
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Revenue Share(%)
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Status
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Enterprise
                </th>

                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Date and time
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="text-center py-6">
                    {/* <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary-default" /> */}
                    <ChannelsSkeletonLoader />
                  </td>
                </tr>
              ) : (
                <>
                  {Array.isArray(plans) && plans.length > 0 ? (
                    plans.map((user: any, index) => {
                      const label =
                        user.is_purchase && user.user_data.length > 0
                          ? "Activated"
                          : !user.is_purchase && user.user_data.length === 0
                          ? "Created"
                          : "Assigned";
                      const labelInfo =
                        user.is_purchase && user.user_data.length > 0
                          ? "The plan is purchased and currently active for the user."
                          : !user.is_purchase && user.user_data.length === 0
                          ? "The subscription plan has been created but is not yet assigned to any user."
                          : "The plan has been assigned to a user but has not been activated or purchased yet.";
                      const enterPrise =
                        user.is_enterprise === true ? "Yes" : "No";
                      const color =
                        user.is_purchase && user.user_data.length > 0
                          ? "!text-[#0018EE]" // Activated - Blue
                          : !user.is_purchase && user.user_data.length === 0
                          ? "!text-[#996515]" // Unassigned - Gray
                          : "!text-[#15956E]"; // Assigned - Green
                      return (
                        <tr
                          key={index}
                          className="text-sm border-t border-gray-200"
                        >
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {user?.name}
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            ${user.price}
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {user?.revenue_share_percentage}
                          </td>
                          <td
                            className={`px-4 py-2 text-[13px] font-semibold
                              ${color}
                            `}
                          >
                            <TooltipProvider>
                              <Tooltip>
                                <TooltipTrigger asChild>
                                  <div className="cursor-pointer">{label}</div>
                                </TooltipTrigger>
                                <TooltipContent className="bg-gray-800 max-w-[500px] p-2">
                                  <div className="max-w-fit text-wrap break-words">
                                    {labelInfo}
                                  </div>
                                </TooltipContent>
                              </Tooltip>
                            </TooltipProvider>
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {enterPrise}
                          </td>

                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {formatDate(user.updated_at)}
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px]  flex gap-3">
                            {user.is_enterprise && (
                              <UserRoundCog
                                className="text-gray-600 hover:text-[#d71e3a] w-[24px] h-[24px] cursor-pointer"
                                onClick={() => {
                                  setIsPopupOpenAssign(true);
                                  setSelectedPlan(user);
                                }}
                              />
                            )}
                            {user.is_enterprise && !user.is_purchase && (
                              <Edit
                                onClick={() => {
                                  setIsPopupOpen(true);
                                  setSelectedPlan(user);
                                }}
                                className="text-gray-600 hover:text-[#d71e3a] w-[24px] h-[24px] cursor-pointer"
                              />
                            )}
                            {!user.is_enterprise && <div>N/A</div>}
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan={5}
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="h-8"
              >
                <ChevronLeft className="h-4 w-4" />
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
                  .reduce<(number | string)[]>((acc, page, index, array) => {
                    if (index > 0 && array[index - 1] !== page - 1) {
                      acc.push("...");
                    }
                    acc.push(page);
                    return acc;
                  }, [])
                  .map((item, index) => (
                    <React.Fragment key={index}>
                      {typeof item === "string" ? (
                        <span className="px-2 text-gray-400">...</span>
                      ) : (
                        <Button
                          variant={currentPage === item ? "default" : "outline"}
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
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>
      <CreateEnterpriseModal
        refetchPlans={() => fetchPlans()}
        isOpen={isPopupOpen}
        onClose={setIsPopupOpen}
        selectedPlan={selectedPlan}
        setSelectedPlan={setSelectedPlan}
      />
      <PlanAssignModal
        isOpen={isPopupOpenAssign}
        onClose={()=>{setIsPopupOpenAssign(false);setSelectedPlan(null)}}
        selectedPlan={selectedPlan}
        fetchPlans={fetchPlans}
      />
    </>
  );
};

export default DefaultTable;
