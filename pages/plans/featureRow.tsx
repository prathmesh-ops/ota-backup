"use client";

import { useEffect, useState } from "react";
import { Check, Info } from "lucide-react";
import { Toggle } from "@/components/ui/toggle";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { FeatureField } from "./enterPriseForm";

interface FeatureRowProps {
  feature: FeatureField;
  form?: any; // You can replace with UseFormReturn if using react-hook-form
}

const FeatureRow = ({ feature, form }: FeatureRowProps) => {
  const [inputValue, setInputValue] = useState<string>("");

  // Safe default values to avoid crashing in SSR
  const featureEnabled =
    form?.getValues && feature.enabledId
      ? form.getValues(feature.enabledId)
      : true;
  const featureValue = form?.getValues
    ? form.getValues(feature.id)
    : undefined;

  const isChecked = typeof featureValue === "boolean" ? featureValue : false;

  useEffect(() => {
    if (typeof featureValue === "number") {
      setInputValue(featureValue.toString());
    } else if (featureValue === "unlimited") {
      setInputValue("unlimited");
    } else {
      setInputValue("");
    }
  }, [featureValue]);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    fieldId: string
  ) => {
    const value = e.target.value;
    setInputValue(value);

    if (!form?.setValue) return;

    if (value.toLowerCase() === "unlimited") {
      form.setValue(fieldId, "unlimited", { shouldValidate: true });
    } else {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        form.setValue(fieldId, numValue, { shouldValidate: true });
      } else if (value === "") {
        form.setValue(fieldId, 0, { shouldValidate: true });
      }
    }
  };

  const shouldShowInput = (featureId: string): boolean => {
    const noInputFeatures = [
      "liveVideos",
      "publicProfile",
      "drmProtection",
      "analytics",
    ];
    if (noInputFeatures.includes(featureId)) return false;
    return feature.showInput === true && isChecked;
  };

  if (!form || !form.control) {
    return null;
  }

  return (
    <tr className="border-b last:border-b-0 h-16">
      <td className="pl-4 py-2 w-3/5">
        {feature.type === "checkbox" && (
          <div className="flex items-center">
            <FormField
              control={form.control}
              name={feature.id as string}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Toggle
                      pressed={field.value}
                      onPressedChange={field.onChange}
                      disabled={feature.isDisabled}
                      className="mr-2 data-[state=on]:bg-red-500 border border-red-600 data-[state=on]:text-white h-6 w-6 p-0"
                      size="sm"
                    >
                      <Check
                        className={`h-4 w-4 ${
                          field.value ? "opacity-100" : "opacity-30"
                        }`}
                      />
                    </Toggle>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center">
              {feature.icon}
              <span className="ml-2">{feature.label}</span>
              {feature.tooltip && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-muted-foreground ml-1.5 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{feature.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        )}

        {feature.type !== "checkbox" && feature.enabledId && (
          <div className="flex items-center">
            <FormField
              control={form.control}
              name={feature.enabledId as string}
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Toggle
                      pressed={field.value}
                      onPressedChange={field.onChange}
                      disabled={feature.isDisabled}
                      className="mr-2 data-[state=on]:bg-red-500 border border-red-600 data-[state=on]:text-white h-6 w-6 p-0"
                      size="sm"
                    >
                      <Check
                        className={`h-4 w-4 ${
                          field.value ? "opacity-100" : "opacity-30"
                        }`}
                      />
                    </Toggle>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="flex items-center">
              {feature.icon}
              <span className="ml-2">{feature.label}</span>
              {feature.tooltip && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-muted-foreground ml-1.5 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{feature.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        )}

        {feature.type !== "checkbox" && !feature.enabledId && (
          <div className="flex items-center">
            <Checkbox checked={true} className="mr-2" disabled />
            <div className="flex items-center">
              {feature.icon}
              <span className="ml-2">{feature.label}</span>
              {feature.tooltip && (
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Info className="h-3.5 w-3.5 text-muted-foreground ml-1.5 cursor-help" />
                    </TooltipTrigger>
                    <TooltipContent>
                      <p className="max-w-xs">{feature.tooltip}</p>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              )}
            </div>
          </div>
        )}
      </td>

      <td className="py-2 w-3/6">
        {feature.type === "number" && featureEnabled && (
          <div className="flex items-center space-x-2 justify-between">
            <FormField
              control={form.control}
              name={feature.id as string}
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <div className="flex items-center space-x-2">
                      <Input
                        value={inputValue}
                        onChange={(e) =>
                          handleInputChange(e, feature.id as string)
                        }
                        className="w-44"
                      />
                      <span className="text-gray-500">{feature.suffix}</span>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs mt-1" />
                </FormItem>
              )}
            />
          </div>
        )}

        {feature.type === "slider" && featureEnabled && (
          <div className="flex items-center space-x-2 justify-between">
            <FormField
              control={form.control}
              name={feature.id as string}
              render={({ field }) => (
                <FormItem className="w-full">
                  <FormControl>
                    <div className="flex items-center w-full space-x-2">
                      <Slider
                        value={[field.value]}
                        min={10}
                        max={100}
                        step={1}
                        onValueChange={(values) => field.onChange(values[0])}
                        className="flex-1 max-w-[160px]"
                      />
                      <Input
                        type="number"
                        value={field.value}
                        max={99}
                        onChange={(e) => {
                          const value = e.target.value;
                          if (value === "") {
                            field.onChange("");
                            return;
                          }
                          const numericValue = parseInt(value);
                          if (!isNaN(numericValue) && numericValue <= 99) {
                            field.onChange(numericValue);
                          }
                        }}
                        className="w-20"
                      />
                      <span className="text-gray-500">{feature.suffix}</span>
                    </div>
                  </FormControl>
                  <FormMessage className="text-xs mt-1" />
                </FormItem>
              )}
            />
          </div>
        )}

        {shouldShowInput(feature.id) && (
          <div className="flex items-center space-x-2 justify-between">
            {feature.id === "marketplace" && (
              <FormField
                control={form.control}
                name="marketplaceProducts"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Input
                          value={
                            typeof field.value === "number"
                              ? field.value
                              : field.value === "unlimited"
                              ? "unlimited"
                              : ""
                          }
                          onChange={(e) =>
                            handleInputChange(e, "marketplaceProducts")
                          }
                          className="w-44"
                        />
                        <span className="text-gray-500">Products</span>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs mt-1" />
                  </FormItem>
                )}
              />
            )}
            {feature.id === "promoteVideo" && (
              <FormField
                control={form.control}
                name="promoteVideoCount"
                render={({ field }) => (
                  <FormItem className="w-full">
                    <FormControl>
                      <div className="flex items-center space-x-2">
                        <Input
                          value={
                            typeof field.value === "number"
                              ? field.value
                              : field.value === "unlimited"
                              ? "unlimited"
                              : ""
                          }
                          onChange={(e) =>
                            handleInputChange(e, "promoteVideoCount")
                          }
                          className="w-44"
                        />
                        <span className="text-gray-500">Videos</span>
                      </div>
                    </FormControl>
                    <FormMessage className="text-xs mt-1" />
                  </FormItem>
                )}
              />
            )}
          </div>
        )}
      </td>

      <td className="pr-4 py-2 w-2/6 text-right">{/* Reserved */}</td>
    </tr>
  );
};

export default FeatureRow;
