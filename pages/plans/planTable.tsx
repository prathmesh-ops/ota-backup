import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React from "react";
import DefaultTable from "./defaultTable";
import EnterpriseTable from "./enterPriseTable";

const PlansTable = () => {
  return (
    <div>
      <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
        <Tabs defaultValue="default" className="relative">
          <div className="w-full px-4 border-b border-[#E5E7EB]">
            <TabsList className="grid grid-cols-2 w-fit max-w-[300px] h-fit gap-3 pb-0">
              <TabsTrigger
                value="enterprise"
                className="text-sm font-medium pb-2"
              >
                Default Plans
              </TabsTrigger>
              <TabsTrigger value="default" className="text-sm font-medium pb-2">
              Enterprise Custom Plans
              </TabsTrigger>
            </TabsList>
          </div>
          <TabsContent value="default"><DefaultTable/></TabsContent>
          <TabsContent value="enterprise"><EnterpriseTable/></TabsContent>

        </Tabs>
      </div>
    </div>
  );
};

export default PlansTable;
