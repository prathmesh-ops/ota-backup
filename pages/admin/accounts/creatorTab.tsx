import { Input } from "@/components/ui/input";
import {
  Search,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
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
import { Button } from "@/components/ui/button";
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import ChannelsSkeletonLoader from "@/components/skelton_loader/ChannelListPageLoader";
import TableSkeleton from "@/components/skelton_loader/Tableskeleoton";
import DeleteConfirmationDialog from "@/components/ui/delete-confirmation-dialog";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Image from "next/image";

const Index = () => {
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
  const [sortBy, setSortBy] = useState<string | null>(null);
  const [orderBy, setOrderBy] = useState<string | null>(null);
  const [isDeactivateDialogOpen, setIsDeactivateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const router = useRouter();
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
      const result = await Api.fetchAccountslList(
        currentPage,
        pageLimit,
        searchQuery,
        planType,
        userType,
        sortBy,
        orderBy
      );

      if (result?.data?.users && Array.isArray(result.data.users)) {
        setUsers(result.data.users);
        setTotalPages(result.data || 1);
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
    }finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    setLoading(true);
    fetchPlans();
    fetchAccountsList();
  }, [planType, currentPage, userType, pageLimit, sortBy, orderBy]);

  useEffect(() => {
    setLoading(true);
    const timeoutId = setTimeout(() => {
      fetchAccountsList();
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(timeoutId);
  }, [searchQuery]);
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

  const handleDeactivateUser = async () => {
    try {
      if (!selectedUser) return;

      // First check if user has channels before attempting deactivation
      const channelCount = selectedUser?.channel_count || 0;
      const videoCount = selectedUser?.video_count || 0;

      if (channelCount > 0) {
        // Return error response if user has channels
        return {
          success: false,
          message: `Can't deactivate user. User has ${channelCount} channel${channelCount > 1 ? 's' : ''} and ${videoCount} video${videoCount > 1 ? 's' : ''} that need to be deleted first.`,
        };
      }

      const response = await Api.deactivateUser(Number(selectedUser.id));
      // Return the response directly to the DeleteConfirmationDialog component
      // which will handle displaying success/error messages
      if (response.data.success) {
        setTimeout(() => {
          // Refresh the user list after successful deactivation
          fetchAccountsList();
        }, 1500);
      }
      return response.data;
    } catch (error) {
      console.error("Error deactivating user:", error);
      // Return a formatted error response
      return {
        success: false,
        message: "An unexpected error occurred while deactivating the user",
      };
    }
  };

  const handleDeactivateClick = (user: any) => {
    setSelectedUser(user);
    setIsDeactivateDialogOpen(true);
  };

  //@ts-ignore
  if (loading) {
    <TableSkeleton />;
  }
  return (
    <div className="min-h-[300px] bg-white">
      {/* <div className="max-w-[1400px] mx-auto py-6"> */}
      <div className="">
        <div className="flex px-4 items-center justify-between w-full py-4 gap-2">
          <div className="relative w-full !h-[32px] flex items-center">
            <Input
              type="text"
              placeholder="Search for Creator..."
              className="w-full !h-[32px] rounded-lg bg-white text-[#303030] placeholder-[#303030] pl-8 pr-3"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <div className="absolute left-3 top-1/2 transform -translate-y-1/2">
              <Search className="text-[#8A8A8A] w-3 h-4" />
            </div>
          </div>
          <Select
            value={planType ?? "all"}
            onValueChange={(value) =>
              setPlanType(value === "all" ? null : value)
            }
          >
            <SelectTrigger className="w-[180px] bg-white !text-[#303030] !h-[32px]">
              <SelectValue placeholder="All plans" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Plans</SelectItem>
              {plans.map((plan) => (
                <SelectItem key={plan.id} value={plan.id}>
                  {plan.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
          <div className="rounded-[12px] border border-gray-200 overflow-hidden">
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
                    Phone
                  </th>
                  <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                    Plan
                  </th>
                  <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                    <div
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={() => {
                        if (sortBy === "channel_count") {
                          setOrderBy(orderBy === "asc" ? "desc" : "asc");
                          setCurrentPage(1);
                        } else {
                          setSortBy("channel_count");
                          setOrderBy("asc");
                          setCurrentPage(1);
                        }
                      }}
                    >
                      Channels
                      <span className="ml-1">
                        {sortBy === "channel_count" ? (
                          orderBy === "asc" ? (
                            <ChevronUp className="h-3 w-3 text-red-500" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-red-500" />
                          )
                        ) : (
                          <div className="flex flex-col">
                            <ChevronUp className="h-2 w-2" />
                            <ChevronDown className="h-2 w-2" />
                          </div>
                        )}
                      </span>
                    </div>
                  </th>
                  <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                    <div
                      className="flex items-center gap-1 cursor-pointer"
                      onClick={() => {
                        if (sortBy === "video_count") {
                          setOrderBy(orderBy === "asc" ? "desc" : "asc");
                          setCurrentPage(1);
                        } else {
                          setSortBy("video_count");
                          setOrderBy("asc");
                          setCurrentPage(1);
                        }
                      }}
                    >
                      Videos
                      <span className="ml-1">
                        {sortBy === "video_count" ? (
                          orderBy === "asc" ? (
                            <ChevronUp className="h-3 w-3 text-red-500" />
                          ) : (
                            <ChevronDown className="h-3 w-3 text-red-500" />
                          )
                        ) : (
                          <div className="flex flex-col">
                            <ChevronUp className="h-2 w-2" />
                            <ChevronDown className="h-2 w-2" />
                          </div>
                        )}
                      </span>
                    </div>
                  </th>
                  <th className="px-4 py-[6px] text-xs text-[#6B7280] font-medium uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan={7}>
                      <TableSkeleton />
                    </td>
                  </tr>
                ) : (
                  // <tr>
                  //   <td colSpan={6} className="text-center py-6">
                  //   </td>
                  // </tr>
                  <>
                    {Array.isArray(users) && users.length > 0 ? (
                      users.map((user: any, index) => {
                        return (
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
                                    className="text-[13px] font-semibold cursor-pointer hover:text-red-500"
                                    // onClick={() => router.push(`/admin/watcher-details/${user.id}`)}
                                    onClick={() =>
                                      router.push(
                                        {
                                          pathname: `/admin/creator-details/${user?.id}`,
                                          query: {
                                            admin_profile_id: user.id,
                                            admin_profile_name: user.name,

                                            // Add other relevant details as needed
                                          },
                                        },
                                        `/admin/creator-details/${user.id}`
                                      )
                                    }
                                  >
                                    {user.name}
                                  </span>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              {user.email ? user.email : "-"}
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              {user.phone ? user.phone : "-"}
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              {user.package_name ? user.package_name : "-"}
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              <Button
                                onClick={() =>
                                  router.push(
                                    {
                                      pathname: `/admin/creator-details/${user?.id}/channels`,
                                      query: {
                                        admin_profile_id: user.id,
                                        admin_profile_name: user.name,

                                        // Add other relevant details as needed
                                      },
                                    },
                                    `/admin/creator-details/${user.id}/channels`
                                  )
                                }
                                variant="link"
                              >
                                {user.channel_count ? user.channel_count : "-"}
                              </Button>
                            </td>
                            <td className="px-4 py-2 text-[#303030] text-[13px] font-semibold">
                              {user.video_count ? user.video_count : "-"}
                            </td>
                            <td className="px-4 py-2">
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="ghost" className="h-8 w-8 p-0">
                                    <MoreVertical className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end">
                                  <DropdownMenuItem
                                    onClick={() => handleDeactivateClick(user)}
                                    className="text-red-600 focus:text-red-600"
                                  >
                                    Deactivate User
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </td>
                          </tr>
                        );
                      })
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
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* </div> */}

      <DeleteConfirmationDialog
        isOpen={isDeactivateDialogOpen}
        onClose={() => setIsDeactivateDialogOpen(false)}
        onConfirm={handleDeactivateUser}
        title="Do you want to deactivate this user?"
        description="Are you sure you want to deactivate this user? This action can't be undone"
        confirmText="Deactivate"
        cancelText="Cancel"
        itemName={selectedUser?.name}
        itemType="user"
      />
    </div>
  );
};

export default Index;
