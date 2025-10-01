import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useEffect, useState } from "react";
import Api from "@/services/ApiServices";
import DeactivateUserPopup from "@/components/model/DeactivateUserPopup";
import SendNotification from "@/components/model/SendNotificationPopup";
import CreatorTab from "./creatorTab";
import WatcherTab from "./watcherTab";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import { useRouter } from "next/router";

interface IndexProps {
  handleOpenModal: any;
  handleCloseModal: () => void;
}

const Accounts = ({ handleOpenModal, handleCloseModal }: IndexProps) => {
    // const router=useRouter();
    // const {callback}=router.query;

//     useEffect(()=>{
// if (typeof window !== "undefined") {
//     // window.location.reload();
//     }
//     },[])
  return (
    <>
      <h1 className="text-2xl font-semibold capitalize text-white mb-4">
        Accounts
      </h1>
      <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
        <Tabs defaultValue={ACCOUNT_TYPE?.CREATOR} className="relative">
          <div className="w-full px-4 border-b border-[#E5E7EB]">
            <TabsList className="grid grid-cols-2 w-fit h-fit gap-3 pb-0">
              <TabsTrigger
                value={ACCOUNT_TYPE?.CREATOR}
                className="text-sm font-medium pb-2"
              >
                Creator
              </TabsTrigger>
              <TabsTrigger
                value={ACCOUNT_TYPE?.WATCHER}
                className="text-sm font-medium pb-2"
              >
                Watcher
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value={ACCOUNT_TYPE?.CREATOR}>
            <CreatorTab
            // handleCloseModal={handleCloseModal}
            // handleOpenModal={handleOpenModal}
            />
          </TabsContent>

          <TabsContent value={ACCOUNT_TYPE?.WATCHER}>
            <WatcherTab
              handleCloseModal={handleCloseModal}
              handleOpenModal={handleOpenModal}
            />
          </TabsContent>
        </Tabs>
      </div>
    </>
  );
};

export default Accounts;
