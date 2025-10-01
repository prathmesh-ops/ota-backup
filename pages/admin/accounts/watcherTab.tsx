import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  Loader2,
  ChevronRight,
  ChevronLeft,
  ChevronUp,
  ChevronDown,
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
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface WatcherTabProps {
  users: any[];
  loading: boolean;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  selectedUsers: string[];
  handleSelectAll: (checked: boolean) => void;
  handleRowSelect: (email: string) => void;
}

const WatcherTab = ({ handleOpenModal, handleCloseModal }: any) => {
  const [users, setUsers] = useState([]);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [planType, setPlanType] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [userType, setUserType] = useState(ACCOUNT_TYPE?.WATCHER);
  const [loading, setLoading] = useState(false);
  const [plans, setPlans] = useState<{ id: string; name: string }[]>([]);
  const [totalPageCount, setTotalPageCount] = useState(1);
  const [statusType, setStatusType] = useState<string | null>(null);
  const [pageLimit, setPageLimit] = useState<any>(10);
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [orderBy, setOrderBy] = useState<string | null>(null);

  const router = useRouter();
  const fetchAccountslList = async () => {
    try {
      setLoading(true);
      const result = await Api.fetchAccountslList(
        currentPage,
        pageLimit,
        searchQuery,
        planType,
        userType,
        sortBy,
        orderBy
      );
      setLoading(false);

      if (result?.data?.users && Array.isArray(result.data.users)) {
        setUsers(result.data.users);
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
        setUsers([]);
      }
    } catch (error) {
      setUsers([]);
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
  }, [planType, currentPage, userType, pageLimit, sortBy, orderBy]);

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
      setSelectedUsers(users.map((user: any) => user.email));
    } else {
      setSelectedUsers([]);
    }
  };
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchAccountslList();
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);
  return (
    <>
      <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
        <div className="relative w-full !h-[32px] flex items-center">
          <Input
            type="text"
            placeholder="Search for watcher..."
            className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
            <Search className="text-[#8A8A8A] w-3 h-4" />
          </div>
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

      <div className="w-full p-4 pt-0">
        <div className="rounded-[12px] border border-gray-200 overflow-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-[#fafafb] text-left text-sm font-medium text-gray-600 border-b border-gray-200">
                <th className="px-4 py-2 flex items-center gap-4">
                  {/* <input
                    type="checkbox"
                    className="w-[18px] h-[18px] rounded-md "
                    id="terms"
                    onChange={(e) => handleSelectAll(e.target.checked)}
                    checked={
                      selectedUsers.length === users.length && users.length > 0
                    }
                  /> */}
                  <div className="px-4 pl-0 py-2 text-xs text-[#6B7280] font-medium uppercase">
                    Name
                  </div>
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Email
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  <div className="flex items-center gap-1 cursor-pointer" onClick={() => {
                    if (sortBy === 'subscribed_channel_count') {
                      setOrderBy(orderBy === 'asc' ? 'desc' : 'asc');
                      setCurrentPage(1)
                    } else {
                      setSortBy('subscribed_channel_count');
                      setOrderBy('asc');
                      setCurrentPage(1)
                    }
                  }}>
                    Subscribed Channels
                    <span className="ml-1">
                      {sortBy === 'subscribed_channel_count' ?
                        (orderBy === 'asc' ? <ChevronUp className="h-3 w-3 text-red-500" /> : <ChevronDown className="h-3 w-3 text-red-500" />) :
                        <div className="flex flex-col">
                          <ChevronUp className="h-2 w-2" />
                          <ChevronDown className="h-2 w-2" />
                        </div>
                      }
                    </span>
                  </div>
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  <div className="flex items-center gap-1 cursor-pointer" onClick={() => {
                    if (sortBy === 'subscribed_video_count') {
                      setOrderBy(orderBy === 'asc' ? 'desc' : 'asc');
                      setCurrentPage(1)
                    } else {
                      setSortBy('subscribed_video_count');
                      setOrderBy('asc');
                      setCurrentPage(1)
                    }
                  }}>
                    Purchased Exclusive Videos
                    <span className="ml-1">
                      {sortBy === 'subscribed_video_count' ?
                        (orderBy === 'asc' ? <ChevronUp className="h-3 w-3 text-red-500" /> : <ChevronDown className="h-3 w-3 text-red-500" />) :
                        <div className="flex flex-col">
                          <ChevronUp className="h-2 w-2" />
                          <ChevronDown className="h-2 w-2" />
                        </div>
                      }
                    </span>
                  </div>
                </th>
                <th className="px-4 py-2 text-xs text-[#6B7280] font-medium uppercase">
                  Action
                </th>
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
                  {Array.isArray(users) && users.length > 0 ? (
                    users.map((user: any, index) => (
                      <tr
                        key={index}
                        className="text-sm text-gray-700 border-t border-gray-200"
                      >
                        <td className="px-4 py-2 flex items-center gap-4">
                          {/* <input
                            type="checkbox"
                            className="w-[18px] h-[18px] rounded-md "
                            onChange={() => handleRowSelect(user.email)}
                            checked={selectedUsers.includes(user.email)}
                          /> */}
                          <div className="px-4 pl-0 py-1 text-[#303030] text-[13px] font-semibold">
                            <div className="flex justify-center items-center space-x-2">
                              <div className="w-9 h-9 min-w-9 min-h-9 rounded-lg overflow-hidden">
                                <div className="relative flex items-center w-9 h-9 min-w-9 min-h-9 rounded-full overflow-hidden">
                                  <Avatar className="w-8 h-8 cursor-pointer border border-white">
                                    <AvatarImage
                                      src={user.profile_picture}
                                      alt={user.name}
                                    />
                                    <AvatarFallback className="capitalize text-red-500">
                                      {user.name?.[0] || "A"}
                                    </AvatarFallback>
                                  </Avatar>
                                </div>
                              </div>
                              <span
                                className="text-[13px] font-semibold cursor-pointer"
                                onClick={() =>
                                  router.push(
                                    {
                                      pathname: `/admin/watcher-details/${user?.id}`,
                                      query: {
                                        admin_watcher_id: user.id,
                                        admin_watcher_name: user.name,

                                        // Add other relevant details as needed
                                      },
                                    },
                                    `/admin/watcher-details/${user.id}`
                                  )
                                }
                              >
                                {user.name ? user.name : "-"}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                          {user.email ? user.email : "-"}
                        </td>
                        <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                          <Button
                            onClick={() =>
                              router.push(
                                {
                                  pathname: `/admin/watcher-details/${user?.id}`,
                                  query: {
                                    watcher_id: user.id,
                                    watcher_name: user.name,

                                    // Add other relevant details as needed
                                  },
                                },
                                `/admin/watcher-details/${user.id}`
                              )
                            }
                            variant="link"
                          >
                            {user.subscribed_channel_count
                              ? user.subscribed_channel_count
                              : "-"}
                          </Button>
                        </td>
                        <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                          <Button
                            onClick={() =>
                              router.push(
                                {
                                  pathname: `/admin/watcher-details/${user?.id}`,
                                  query: {
                                    watcher_id: user.id,
                                    watcher_name: user.name,

                                    // Add other relevant details as needed
                                  },
                                },
                                `/admin/watcher-details/${user.id}`
                              )
                            }
                            variant="link"
                          >
                            {user.subscribed_video_count
                              ? user.subscribed_video_count
                              : "-"}
                          </Button>
                        </td>
                        <td>
                          <Button
                            onClick={() =>
                              router.push(`/admin/watcher-details/${user.id}`)
                            }
                          >
                            View
                          </Button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={3}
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

export default WatcherTab;
