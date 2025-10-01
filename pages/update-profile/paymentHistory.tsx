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

interface WatcherTabProps {
  paymentsHistory: any[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedUsers: string[];
  handleSelectAll: (checked: boolean) => void;
  handleRowSelect: (email: string) => void;
}

const CreatorPurchaseHistory = ({ handleOpenModal, handleCloseModal }: any) => {
  const [paymentsHistory, setPaymentsHistory] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [planType, setPlanType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [totalPageCount, setTotalPageCount] = useState(1);
  const [statusType, setStatusType] = useState<string | null>(null);

  const router = useRouter();
  const fetchAccountslList = async () => {
    try {
      setLoading(true);
      const result = await Api.PaymentHistory(
        currentPage,
        10
        // searchQuery,
        // statusType
      );
      setLoading(false);

      
      if (result?.data?.payouts && Array.isArray(result.data.payouts)) {
        setPaymentsHistory(result.data.payouts);
        setTotalPages(result.data.totalPages || 1);
        setTotalPageCount(
          result.data
            ? Math.ceil(Number(result.data.total) / Number(result.data.limit))
            : 1
        );
      } else {
        console.error(
          "Invalid data format in fetchAccountslList: ",
          result.data
        );
        setPaymentsHistory([]);
      }
    } catch (error) {

      setPaymentsHistory([]);
    }
  };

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

  useEffect(() => {
    fetchAccountslList();
  }, [searchQuery, statusType, currentPage]);
  useEffect(() => {
    fetchPlans();
  }, []);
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
            <SelectItem value="CHANNEL_PAYMENT">Channel Membership</SelectItem>
            <SelectItem value="VIDEO_PAYMENT">Exclusive Videos</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <div className="w-full p-4 pt-0">
        <div className="rounded-[12px] border border-gray-200 overflow-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-[#fafafb] text-left text-sm font-medium text-gray-600 border-b border-gray-200">
                <th className="px-4 py-2 flex items-center gap-4">
                  <div className="px-4 pl-0 py-2 text-xs text-[#6B7280] font-medium uppercase">
                    Month
                  </div>
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Date & Time
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Status
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Amount
                </th>
                {/* <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Invoice
                </th> */}
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase"></th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={5} className="text-center py-6">
                    {/* <Loader2 className="w-6 h-6 animate-spin mx-auto text-primary-default" /> */}
                    <ChannelsSkeletonLoader />
                  </td>
                </tr>
              ) : (
                <>
                  {Array.isArray(paymentsHistory) &&
                  paymentsHistory.length > 0 ? (
                    paymentsHistory.map((user: any, index) => {
                      const label =
                        user.payment_type === "CHANNEL_PAYMENT"
                          ? "Channel Membership"
                          : "Exclusive Video";

                      const color =
                        user.payment_type === "CHANNEL_PAYMENT"
                          ? "#0018EE"
                          : "#15956E";
                      return (
                        <tr
                          key={index}
                          className="text-sm border-t border-gray-200"
                        >
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {formatDateMonth(user.processed_date)}
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            {formatDate(user.processed_date)}
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            <Button
                              variant="ghost"
                              className={cn(
                                "flex items-center gap-2 px-4 py-1 h-auto rounded-lg font-medium",
                                user.status === "paid"
                                  ? "bg-[#F2FCE2] text-green-700 hover:bg-[#E8F8D8]"
                                  : user.status === "processed"
                                  ? "bg-[#FEF7CD] text-amber-600 hover:bg-[#FEEFB3]"
                                  : ""
                              )}
                            >
                              {user.status === "paid" && (
                                <Check className="w-5 h-5" />
                              )}
                              {user.status === "processed" && (
                                <Clock className="w-5 h-5" />
                              )}
                              {user.status === "paid" ? "Paid" : "Pending"}
                            </Button>
                          </td>
                          <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            ${user.amount}
                          </td>
                          {/* <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                            <Download
                              className="text-[#d71e3a] w-[24px] h-[24px] cursor-pointer"
                              onClick={() =>
                                downLoadPayments(user?.stripe_payment_id)
                              }
                            />
                          </td> */}
                          <td className="px-4 py-2 text-[#6B7280] text-[13px] font-semibold">
                            <ChevronRight
                              onClick={() => router.push(`/payouts/${user.id}`)}
                              className="cursor-pointer"
                            />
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
    </>
  );
};

export default CreatorPurchaseHistory;
