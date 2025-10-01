import React from "react";
import { Check, Minus } from "lucide-react";
import { cn } from "@/lib/utils";

type PlanFeature = {
  name: string;
  protostar: React.ReactNode;
  superstar: React.ReactNode;
  supernova: React.ReactNode;
};

const PricingTable = () => {
  const features: PlanFeature[] = [
    {
      name: "Videos",
      protostar: "100 Minutes",
      superstar: "300 Minutes",
      supernova: "1000 Minutes",
    },
    {
      name: "Channels",
      protostar: "1 Channel",
      superstar: "3 Channel",
      supernova: "Unlimited",
    },
    {
      name: "Live videos",
      protostar: <Minus className="pricing-minus" size={16} />,
      superstar: <Check className="pricing-check" size={16} />,
      supernova: "Unlimited",
    },
    {
      name: "Storage",
      protostar: "100 Minutes",
      superstar: "300 Minutes",
      supernova: <Check className="pricing-check" size={16} />,
    },
    {
      name: "Marketplace",
      protostar: "1 Product",
      superstar: "3 Product",
      supernova: "Unlimited",
    },
    {
      name: "Allowed members per channel",
      protostar: "50 Members",
      superstar: "200 Members",
      supernova: "500 Members",
    },
    {
      name: "Profile public link",
      protostar: <Check className="pricing-check" size={16} />,
      superstar: <Check className="pricing-check" size={16} />,
      supernova: <Check className="pricing-check" size={16} />,
    },
    {
      name: "Revenue % age",
      protostar: "60%",
      superstar: "70%",
      supernova: "90%",
    },
    {
      name: "DRM protection",
      protostar: <Check className="pricing-check" size={16} />,
      superstar: <Check className="pricing-check" size={16} />,
      supernova: <Check className="pricing-check" size={16} />,
    },
    {
      name: "Promote Video",
      protostar: <Minus className="pricing-minus" size={16} />,
      superstar: "1 Video",
      supernova: "3 Videos",
    },
    {
      name: "Analyctis",
      protostar: <Minus className="pricing-minus" size={16} />,
      superstar: <Check className="pricing-check" size={16} />,
      supernova: <Check className="pricing-check" size={16} />,
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto px-4 py-6 animate-fade-in">
      <h1 className="text-4xl md:text-5xl font-bold text-center mb-12 tracking-tight">
        Compare Features
      </h1>
      
      <div className="w-full overflow-x-auto rounded-2xl">
        <table className="w-full border-collapse">
          <thead>
            <tr>
              <th className="w-1/4 text-left p-6 bg-white border-b-2 border-slate-100 font-normal">
                <p className="text-sm text-gray-500 mb-2">
                  Choose your workspace plan
                </p>
                <p className="text-sm text-gray-500">
                  according to your organisational plan
                </p>
              </th>
              
              {/* Protostar Plan */}
              <th className="w-1/4 border-2 border-gray-100 p-6 bg-white animate-scale-in" style={{ animationDelay: '0.1s' }}>
                <h3 className="text-lg font-medium mb-2 text-center">Protostar</h3>
                <div className="flex items-center justify-center">
                  <span className="text-3xl font-bold">$25</span>
                  <span className="text-gray-500 ml-2">Per Month</span>
                </div>
                <div className="mt-6">
                  <button className="pricing-button bg-pricing-red hover:bg-opacity-90 focus:ring-pricing-red">
                    Get Started
                  </button>
                </div>
              </th>
              
              {/* Super Star Plan */}
              <th className="w-1/4 border-2 border-gray-100 p-6 bg-white animate-scale-in" style={{ animationDelay: '0.2s' }}>
                <h3 className="text-lg font-medium mb-2 text-center">Super Star</h3>
                <div className="flex items-center justify-center">
                  <span className="text-3xl font-bold">$50</span>
                  <span className="text-gray-500 ml-2">Per Month</span>
                </div>
                <div className="mt-6">
                  <button className="pricing-button bg-pricing-red hover:bg-opacity-90 focus:ring-pricing-red">
                    Get Started
                  </button>
                </div>
              </th>
              
              {/* Supernova Star Plan */}
              <th className="w-1/4 border-2 border-gray-100 p-6 bg-white animate-scale-in" style={{ animationDelay: '0.3s' }}>
                <h3 className="text-lg font-medium mb-2 text-center">Supernova Star</h3>
                <div className="flex items-center justify-center">
                  <span className="text-3xl font-bold">$99</span>
                  <span className="text-gray-500 ml-2">Per Month</span>
                </div>
                <div className="mt-6">
                  <button className="pricing-button bg-pricing-red hover:bg-opacity-90 focus:ring-pricing-red">
                    Get Started
                  </button>
                </div>
              </th>
            </tr>
          </thead>
          
          <tbody>
            {features.map((feature, index) => (
              <tr 
                key={feature.name} 
                className={cn(
                  "pricing-row animate-slide-up",
                  index % 2 === 0 ? "bg-white" : "bg-gray-50"
                )}
                style={{ animationDelay: `${0.1 + index * 0.05}s` }}
              >
                <td className="p-6 border border-gray-100 font-medium">
                  {feature.name}
                </td>
                <td className="border border-gray-200 pricing-cell">{feature.protostar}</td>
                <td className="border border-gray-100 pricing-cell">{feature.superstar}</td>
                <td className="border border-gray-100 pricing-cell">{feature.supernova}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default PricingTable;
