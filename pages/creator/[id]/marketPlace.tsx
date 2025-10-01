import MarketDiscCard from "@/components/cards-layout/MarketCard";
import React from "react";
export interface Course {
  id: string;
  instructor: {
    name: string;
    image: string;
  };
  title: string;
  type: "Bundle" | "Course" | "Workshop";
  price: number;
  stats: {
    purchases: number;
    timeAgo: string;
  };
}
export const courses: Course[] = [
  {
    id: "1",
    instructor: {
      name: "Andy William",
      image: "/lovable-uploads/b4d43f2d-315b-4225-afa9-0b0c122dc1a2.png",
    },
    title: "Basic how to convince your client comfortly",
    type: "Bundle",
    price: 180.99,
    stats: {
      purchases: 53000,
      timeAgo: "2 weeks ago",
    },
  },
  {
    id: "2",
    instructor: {
      name: "Sarah Chen",
      image: "/placeholder.svg",
    },
    title: "Advanced client negotiation tactics",
    type: "Course",
    price: 129.99,
    stats: {
      purchases: 32000,
      timeAgo: "3 days ago",
    },
  },
  {
    id: "3",
    instructor: {
      name: "Michael Rodriguez",
      image: "/placeholder.svg",
    },
    title: "Client communication masterclass 2024",
    type: "Bundle",
    price: 199.99,
    stats: {
      purchases: 41500,
      timeAgo: "1 week ago",
    },
  },
  {
    id: "4",
    instructor: {
      name: "Emma Thompson",
      image: "/placeholder.svg",
    },
    title: "Building long-term client relationships",
    type: "Workshop",
    price: 89.99,
    stats: {
      purchases: 28700,
      timeAgo: "5 days ago",
    },
  },
];
const MarketPlace = () => {
  return (
    <div className="bg-[#000000] w-full h-[290px] rounded-b-2xl py-8 sm:px-8 px-3 mt-2 hidden">
      <div className="text-[20px] font-medium tracking-[0.37px] mb-4">
        Marketplace
      </div>
      <div className="overflow-x-auto flex flex-row gap-6 no-scrollbar">
        {courses.map((card, index) => (
          <MarketDiscCard card={card} key={index}/>
        ))}
      </div>
    </div>
  );
};

export default MarketPlace;
