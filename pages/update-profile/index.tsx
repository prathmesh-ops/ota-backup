//@ts-nocheck
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ProfileStep } from "@/components/wizard/ProfileStep";
import useUserData from "@/customHooks/useUserData";
import React, { useState } from "react";
import PaymentInfo from "./paymentInfo";
import PaymentHistory from "./paymentHistory";
import SubscriptionHistory from "./subScriptionHistory";

const UpdateProfile = ({ handleOpenModal, handleCloseModal }: IndexProps) => {
  const {
    userData,
    updateUserData,
    handleInputChange,
    handleSocialLinksChange,
    handleTermsAccepted,
  } = useUserData();

  const handleSubmit = (formData: any): void => {};
  const userDataInfo =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  return (
    <div>
      <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
        <Tabs defaultValue="account" className="relative">
          <div className="w-full px-4 border-b border-[#E5E7EB] !border-0 overflow-x-auto">
            <TabsList className=" w-[600px] h-fit gap-2 pb-0 ">
              <TabsTrigger value="account" className="text-sm font-medium pb-2">
                <div>Profile</div>
              </TabsTrigger>
              <TabsTrigger
                disabled={!userDataInfo?.hasOwnProperty("package")}
                value="reviews"
                className="text-sm font-medium pb-2"
              >
                Payment Information
              </TabsTrigger>
              <TabsTrigger
                value="reviews1"
                className="text-sm font-medium pb-2"
              >
                Payout History
              </TabsTrigger>
              <TabsTrigger
                value="reviews2"
                className="text-sm font-medium pb-2"
              >
                Subscription History
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="account">
            <div className="container max-w-full mx-auto min-h-fit max-h-full rounded-xl shadow-lg py-0">
              <div className="w-full bg-white rounded-xl shadow-lg min-h-fit h-full">
                <ProfileStep
                  onSubmit={handleSubmit}
                  planDetails={true}
                  updateProfile={true}
                  handleOpenModal={handleOpenModal}
                  handleCloseModal={handleCloseModal}
                />
              </div>
            </div>
          </TabsContent>
          <TabsContent value="reviews">
            <PaymentInfo />
          </TabsContent>
          <TabsContent value="reviews1">
            <PaymentHistory />
          </TabsContent>
          <TabsContent value="reviews2">
            <SubscriptionHistory />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default UpdateProfile;
