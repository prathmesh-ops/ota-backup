/* eslint-disable */
import React, { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { AlertTriangle, X, CheckCircle2, AlertCircle } from "lucide-react";
import Loader from "../common/Loader";
import { useRouter } from "next/router";
import { useGlobal } from "@/context/gloabl-context";

interface ChannelPurchase {
  channel_id: number;
  channel_name: string;
  amount: number;
  updated_at: string;
}

interface ApiResponse {
  data: {
    success: boolean;
    message: string;
    errors?: string[];
    channelPurchases?: ChannelPurchase[];
  };
  statusCode: number;
  timestamp: string;
}

interface DeleteConfirmationDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<ApiResponse>;
  title: string;
  description: string;
  confirmText?: string;
  cancelText?: string;
  itemName?: string;
  itemType?: "video" | "channel" | "user" | "content";
}

const DeleteConfirmationDialog = ({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmText = "Delete",
  cancelText = "Cancel",
  itemName,
  itemType = "content",
}: DeleteConfirmationDialogProps) => {
  const [loading, setLoading] = useState<boolean>(false);
  const [apiResponse, setApiResponse] = useState<ApiResponse | null>(null);
  const [view, setView] = useState<"confirmation" | "result">("confirmation");
  const { setRefreshChannel } = useGlobal();

  // Reset state when dialog is opened/closed
  useEffect(() => {
    if (isOpen) {
      setView("confirmation");
      setApiResponse(null);
    }
  }, [isOpen]);

  // Handle confirm button click
  const handleConfirm = async (e: any) => {
    e.stopPropagation();
    e.preventDefault();
    setLoading(true);
    try {
      const response = await onConfirm();
      setApiResponse(response);
      setView("result");
    } catch (error) {
      setApiResponse({
        data: {
          success: false,
          message: "An unexpected error occurred",
        },
        statusCode: 500,
        timestamp: new Date().toISOString(),
      });
      setView("result");
    } finally {
      setLoading(false);
    }
  };

  // Format date for display
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  // Format currency for display
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(amount);
  };

  const renderConfirmationView = () => (
    <div onClick={(e: any) => {
          e.stopPropagation();
          e.preventDefault();
        }} className="max-w-[470px] w-full mt-[120px] overflow-y-auto absolute bg-white rounded-xl">
      <button
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          onClose();
        }}
        className="absolute right-4 top-3 hover:opacity-70 transition-opacity"
      >
        <X className="h-6 w-6 text-[#9CA3AF]" />
      </button>
      <div className="space-y-4 flex flex-col justify-center items-center mt-8 mb-3">
        <div className="flex justify-center mb-2">
          <AlertTriangle className="h-16 w-16 text-red-500" />
        </div>
        <div className="text-base font-semibold text-center line-clamp-2 text-ellipsis text-[#202020] capitalize px-6">
          {itemName}
        </div>
        <p className="text-2xl text-[#111827] text-center px-6 font-semibold">
          {title || `Do you want to delete this ${itemType}?`}
        </p>
        <p className="text-[14px] text-[#6B7280] px-8 text-center">
          {description}
        </p>
      </div>
      <div className="py-4 px-8 flex flex-row justify-between items-center mb-4">
        <Button
          variant="outline"
          className="w-[48%] text-gray-500 text-[15px] py-4"
          onClick={(e) => {
            e.stopPropagation();
            e.preventDefault();
            onClose();
          }}
        >
          {cancelText}
        </Button>
        <Button
          className="w-[48%] text-[15px] text-white py-4 bg-red-600 hover:bg-red-700"
          onClick={(e: any) => handleConfirm(e)}
        >
          {confirmText}
        </Button>
      </div>
    </div>
  );

  const renderResultView = () => {
    const router = useRouter();
    if (!apiResponse) return null;
    //@ts-ignore
    const { success, message, channelPurchases } = apiResponse;

    return (
      <div
        className={`max-w-[600px] w-full mt-[120px] overflow-y-auto absolute bg-white rounded-xl ${
          !success && channelPurchases?.length ? "max-h-[80vh]" : ""
        }`}
      >
        {/* <button
          onClick={onClose}
          className="absolute right-4 top-3 hover:opacity-70 transition-opacity"
        >
          <X className="h-6 w-6 text-[#9CA3AF]" />
        </button> */}
        <div className="space-y-4 flex flex-col justify-center items-center mt-8 mb-3">
          <div className="flex justify-center mb-2">
            {success ? (
              <CheckCircle2 className="h-16 w-16 text-green-500" />
            ) : (
              <AlertCircle className="h-16 w-16 text-red-500" />
            )}
          </div>
          <p className="text-2xl text-[#111827] text-center px-6 font-semibold">
            {success ? "Success" : "Action Cannot Be Completed"}
          </p>
          <p className="text-[16px] text-[#6B7280] px-8 text-center">
            {message}
          </p>

          {!success && channelPurchases && channelPurchases.length > 0 && (
            <div className="w-full px-6 mt-4">
              <p className="text-[16px] font-medium text-[#111827] mb-2">
                Active Channel Purchases:
              </p>
              <div className="max-h-[300px] overflow-y-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50 sticky top-0">
                    <tr>
                      <th
                        scope="col"
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Channel Name
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Purchase Date
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {channelPurchases.map((purchase: any) => (
                      <tr
                        key={purchase.channel_id}
                        className="hover:bg-gray-50"
                      >
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          <div
                            className="truncate max-w-[200px]"
                            title={purchase.channel_name}
                          >
                            {purchase.channel_name}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                          {formatCurrency(purchase.amount)}
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
                          {formatDate(purchase.updated_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
        <div className="py-4 px-8 flex flex-row justify-center items-center mb-4">
          <Button
            className={`w-[200px] text-[15px] text-white py-4 ${
              success
                ? "bg-green-600 hover:bg-green-700"
                : "bg-red-600 hover:bg-red-700"
            }`}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              if (router.pathname === "/channel/[id]" && itemType !== "video") {
                router.push("/channel");
                onClose();
              } else if (
                router.pathname === "/channel/[id]" &&
                itemType === "video"
              ) {
                //@ts-ignore
                setRefreshChannel((prev) => !prev);
                onClose();
              }
              if (router.pathname === "/channel") {
                router.push("/channel");
                //@ts-ignore
                setRefreshChannel((prev) => !prev);
                // typeof window !== "undefined" && window.location.reload();
                onClose();
              } else if (
                router.pathname ===
                  "/admin/creator-details/[id]/channels/[channelId]" &&
                itemType !== "video"
              ) {
                router.back();
                onClose();
              } else if (
                router.pathname ===
                  "/admin/creator-details/[id]/channels/[channelId]" &&
                itemType === "video"
              ) {
                router.back();
                onClose();
                //@ts-ignore
                setRefreshChannel((prev) => !prev);
              } else if (
                router.pathname === "/admin/creator-details/[id]/channels"
              ) {
                typeof window !== "undefined" && window.location.reload();
                onClose();
                // router.refresh()
              } else {
                onClose();
              }
            }}
          >
            Close
          </Button>
        </div>
      </div>
    );
  };

  return isOpen ? (
    <div>
      <div
        onClick={(e: any) => {
          e.stopPropagation();
          e.preventDefault();
        }}
        className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-70 w-full h-full !z-50 overflow-y-auto"
      >
        {loading ? (
          <Loader />
        ) : view === "confirmation" ? (
          renderConfirmationView()
        ) : (
          renderResultView()
        )}
      </div>
    </div>
  ) : (
    <></>
  );
};

export default DeleteConfirmationDialog;
