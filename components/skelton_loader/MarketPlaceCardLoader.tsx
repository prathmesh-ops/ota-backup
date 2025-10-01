import React from 'react'

const MarketPlaceCardLoader = () => {
  return (
    <div className="bg-[#1A1A1A] w-[465px] h-[174px] flex flex-row items-start p-[11px] rounded-xl gap-4 relative">
    <div className="h-[152px] w-[152px] bg-gray-700 rounded-xl animate-pulse"></div>
    <div className="flex flex-col gap-[5px] w-[250px] mt-2">
      <div className="h-[13px] bg-gray-700 rounded animate-pulse"></div>
      <div className="h-[16px] bg-gray-700 rounded w-3/4 animate-pulse"></div>
      <div className="h-[12px] bg-gray-700 rounded w-1/2 animate-pulse"></div>
      <div className="h-[18px] bg-gray-700 rounded w-1/3 animate-pulse"></div>
    </div>
    <div className="absolute top-3 right-3 bg-gray-700 text-[11px] rounded-3xl px-2 py-1 animate-pulse"></div>
  </div>
  )
}

export default MarketPlaceCardLoader
