import Loader from "@/components/common/Loader";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import React, { useEffect, useState } from "react";
import MarketPlace from "./marketPlace";
import About from "./about";
import ChannelCards from "./channelCrad";
import Api from "@/services/ApiServices";
import ChannelCard from "@/components/cards-layout/ChannelCard";
import ConfirmationPopup from "@/components/channel/ConfirmationPopup";
import LoginAsPopup from "@/components/model/LoginAsPopup";
import ChannelCardLoader from "@/components/skelton_loader/ChannelCardLoader";
import NodataImage from "@/components/common/NodataImage";

export const channelCards: any = [
  {
    title: "Fashion & Shopping Tips",
    videos: 11,
    members: 1500,
    price: "$19.99",
    category: "Fashion",
    rating: 4.8,
    thumbnailUrl: "https://picsum.photos/400/300?random=1",
  },
  {
    title: "Street Style Guide",
    videos: 15,
    members: 2200,
    price: "$24.99",
    category: "Fashion",
    rating: 4.5,
    thumbnailUrl: "https://picsum.photos/400/300?random=2",
  },
  {
    title: "Shopping Hauls",
    videos: 8,
    members: 1800,
    price: "$14.99",
    category: "Fashion",
    rating: 4.7,
    thumbnailUrl: "https://picsum.photos/400/300?random=3",
  },
  {
    title: "Business Fashion",
    videos: 12,
    members: 2500,
    price: "$29.99",
    category: "Fashion",
    rating: 4.9,
    thumbnailUrl: "https://picsum.photos/400/300?random=4",
  },
  {
    title: "Budget Shopping Guide",
    videos: 10,
    members: 1900,
    price: "$19.99",
    category: "Fashion",
    rating: 4.6,
    thumbnailUrl: "https://picsum.photos/400/300?random=5",
  },
  {
    title: "Seasonal Fashion Trends Seasonal Fashion Trends",
    videos: 14,
    members: 2100,
    price: "$24.99",
    category: "Fashion",
    rating: 4.7,
    thumbnailUrl: "https://picsum.photos/400/300?random=6",
  },
  {
    title: "Luxury Shopping Guide",
    videos: 9,
    members: 1700,
    price: "$34.99",
    category: "Fashion",
    rating: 4.8,
    thumbnailUrl: "https://picsum.photos/400/300?random=7",
  },
  {
    title: "Sustainable Fashion",
    videos: 13,
    members: 2300,
    price: "$29.99",
    category: "Fashion",
    rating: 4.9,
    thumbnailUrl: "https://picsum.photos/400/300?random=8",
  },
];

const ChannelList = ({ id, creator }: any) => {
  const [channels, setChannels] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [type, setType] = useState("");
  const [loading, setLoading] = useState(true); // Add loading state

  const fetchChannels = async () => {
    setLoading(true); // Set loading to true when API call starts
    const params = {
      id: creator.id,
      page: 1,
      limit: 8,
    };
    const channelsData = await Api.getCreatorChannelsById(params);
    setChannels(channelsData.data?.channels);
    
    
    setLoading(false); // Set loading to false when API call completes
  };

  useEffect(() => {
    fetchChannels();
  }, []);

  

  return (
    <div className="mx-auto relative bg-white pt-2 pb-4 rounded-lg">
      <Tabs defaultValue="account" className="relative">
        <div className="w-full px-4 border-b border-[#E5E7EB]">
          <TabsList className="grid grid-cols-2 w-fit h-fit gap-3 pb-0">
            <TabsTrigger value="account" className="text-sm font-medium pb-2">
              <div>Channels</div>
            </TabsTrigger>
            <TabsTrigger value="reviews" className="text-sm font-medium pb-2">
              About
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="account">
          {loading ? (
            <div className="flex gap-x-2 px-3 py-2">
              {Array.from({ length: 4 }, (_, index) => (
                <div key={index} className="w-[350px]">
                  <ChannelCardLoader height="303px" width="330px" />
                </div>
              ))}
            </div>
          ) : !channels || channels.length === 0 ? (
            <div className="h-[45vh] flex items-center justify-center">
              <NodataImage message="No channels available" />
            </div>
          ) : (
            <div className="flex justify-start px-8 items-center mt-6 mb-10">
              <div className="grid gap-6 w-full md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {channels.map((channel: any, index: any) => {
                  return (
                    <div key={index}>
                      <ChannelCard isComingFromProfile={true} channel={channel} />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          <MarketPlace />
        </TabsContent>
        <TabsContent value="reviews">
          <About creator={creator} />
        </TabsContent>
      </Tabs>
      
    </div>
  );
};

export default ChannelList;
