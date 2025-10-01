import { useState } from "react";
import { MoreVertical, Loader2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { toast } from "react-toastify";
import Image from "next/image";
const mockUsers: any[] = [
  {
    id: "1",
    name: "Rohan Saxena",
    email: "narutod@gmail.com",
    phone: "8726536637",
    address: "12A Crossroads Arizona USA",
    company: "ABC Pvt LTD",
    plan: "Free",
    status: "Active",
  },
  {
    id: "2",
    name: "Sarah Johnson",
    email: "sarah.j@gmail.com",
    phone: "8726536638",
    address: "15B Crossroads Arizona USA",
    company: "ABC Pvt LTD",
    plan: "Premium",
    status: "Active",
  },
];
const UserTable = () => {
  const [users] = useState<any>(mockUsers);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [loading] = useState(false);
  const handleSelectAll = (checked: boolean) => {
    if (checked) {
      setSelectedUsers(users.map((user: any) => user.email));
    } else {
      setSelectedUsers([]);
    }
  };
  const handleRowSelect = (email: string) => {
    setSelectedUsers((prev) =>
      prev.includes(email) ? prev.filter((e) => e !== email) : [...prev, email]
    );
  };
  const handleNotification = (userName: string) => {
    toast(`Notification sent to ${userName}`);
  };
  const handleDeactivate = (userName: string) => {
    toast(`${userName} has been deactivated`);
  };
  return (
    <div className="w-full overflow-x-auto rounded-lg border border-gray-200">
      <table className="w-full table-auto border-collapse">
        <thead>
          <tr className="bg-[#fafafb] text-left text-sm font-medium text-gray-600 border-b border-gray-200">
            <th className="px-4 py-3 flex items-center gap-4">
              <input
                type="checkbox"
                className="w-4 h-4 rounded border-gray-300"
                onChange={(e) => handleSelectAll(e.target.checked)}
                checked={
                  selectedUsers.length === users.length && users.length > 0
                }
              />
              <span className="text-xs text-[#6B7280] font-medium uppercase">
                Name
              </span>
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Email
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Phone
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Address
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Company
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Plan
            </th>
            <th className="px-4 py-3 text-xs text-[#6B7280] font-medium uppercase">
              Status
            </th>
          </tr>
        </thead>
        <tbody>
          {loading ? (
            <tr>
              <td colSpan={7} className="text-center py-6">
                <Loader2 className="w-6 h-6 animate-spin mx-auto text-gray-400" />
              </td>
            </tr>
          ) : (
            users.map((user: any) => (
              <tr
                key={user.id}
                className="text-sm text-gray-700 border-b border-gray-200 hover:bg-gray-50"
              >
                <td className="px-4 py-4 flex items-center gap-4">
                  <input
                    type="checkbox"
                    className="w-4 h-4 rounded border-gray-300"
                    onChange={() => handleRowSelect(user.email)}
                    checked={selectedUsers.includes(user.email)}
                  />
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F0F3F4]">
                      <div className="relative w-full h-full">
                        <Image
                          src={
                            user.avatar ||
                            `https://api.dicebear.com/6.x/initials/svg?seed=${encodeURIComponent(
                              user.name
                            )}`
                          }
                          alt={`${user.name}'s avatar`}
                          fill
                          className="object-cover"
                          loading="lazy"
                          unoptimized
                        />
                      </div>
                    </div>
                    <span className="font-semibold text-[#303030]">
                      {user.name}
                    </span>
                  </div>
                </td>
                <td className="px-4 py-4 text-[#303030]">{user.email}</td>
                <td className="px-4 py-4 text-[#303030]">{user.phone}</td>
                <td className="px-4 py-4 text-[#303030]">{user.address}</td>
                <td className="px-4 py-4 text-[#303030]">
                  <a href="#" className="text-blue-600 hover:underline">
                    {user.company}
                  </a>
                </td>
                <td className="px-4 py-4 text-[#303030]">{user.plan}</td>
                <td className="px-4 py-4">
                  <div className="flex items-center justify-between">
                    <span
                      className={`px-3 py-1 text-xs rounded-full ${
                        user.status === "Active"
                          ? "bg-[#D8F5E9] text-[#0C5132]"
                          : "bg-red-100 text-red-800"
                      }`}
                    >
                      {user.status}
                    </span>
                    <DropdownMenu>
                      <DropdownMenuTrigger className="focus:outline-none">
                        <MoreVertical className="w-5 h-5 text-gray-400" />
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-48">
                        <DropdownMenuItem
                          onClick={() => handleNotification(user.name)}
                        >
                          Send Notification
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => handleDeactivate(user.name)}
                        >
                          Deactivate User
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default UserTable;
