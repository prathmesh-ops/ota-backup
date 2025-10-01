import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { useState } from "react";
import {
  Video,
  Users,
  Tv,
  HardDrive,
  Store,
  UserCheck,
  Link,
  DollarSign,
  Shield,
  Award,
  BarChart3,
  Check,
  Info,
} from "lucide-react";
import ConfirmationDialog from "@/components/ui/confirmation-dialog";
import { cn } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Slider } from "@/components/ui/slider";
import { Toggle } from "@/components/ui/toggle";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { toast } from "@/hooks/use-toast";
import FeatureRow from "./featureRow";
import { formDataToPayload } from "@/constants/utils/enterPriseUtils";
import Api from "@/services/ApiServices";

// Import formDataToPayload and Api from where they exist in your project
// For this example, I'm assuming they're imported correctly

const formSchema = z.object({
  name: z.string().min(2, {
    message: "Plan name must be at least 2 characters.",
  }),
  price: z.string().refine(
    (val) => {
      return /^(\d+(\.\d{1,2})?|unlimited)$/.test(val);
    },
    {
      message: "Price must be a number",
    }
  ),
  videoMinutes: z.union([
    z.number().min(1, { message: "Minutes must be at least 1" }),
    z.literal("unlimited"),
  ]),
  videoMinutesEnabled: z.boolean(),
  channels: z.union([
    z.number().min(1, { message: "Channels must be at least 1" }),
    z.literal("unlimited"),
  ]),
  channelsEnabled: z.boolean(),
  liveVideos: z.boolean(),
  liveVideoCount: z.union([
    z.number().min(1, { message: "Live video count must be at least 1" }),
    z.literal("unlimited"),
  ]),
  storage: z.union([
    z.number().min(1, { message: "Storage must be at least 1" }),
    z.literal("unlimited"),
  ]),
  storageEnabled: z.boolean(),
  marketplace: z.boolean(),
  marketplaceProducts: z.union([
    z.number().min(1, { message: "Marketplace products must be at least 1" }),
    z.literal("unlimited"),
  ]),
  membersPerChannel: z.union([
    z.number().min(1, { message: "Members per channel must be at least 1" }),
    z.literal("unlimited"),
  ]),
  membersPerChannelEnabled: z.boolean(),
  publicProfile: z.boolean(),
  publicProfileCount: z.union([
    z.number().min(1, { message: "Public profile count must be at least 1" }),
    z.literal("unlimited"),
  ]),
  revenuePercentage: z
    .number()
    .min(10, {
      message: "Revenue percentage must be at least 1",
    })
    .max(100),
  revenuePercentageEnabled: z.boolean(),
  drmProtection: z.boolean(),
  drmProtectionCount: z.union([
    z.number().min(1, { message: "DRM protection count must be at least 1" }),
    z.literal("unlimited"),
  ]),
  promoteVideo: z.boolean(),
  promoteVideoCount: z.union([
    z.number().min(1, { message: "Highlight video count must be at least 1" }),
    z.literal("unlimited"),
  ]),
  analytics: z.boolean(),
  analyticsCount: z.union([
    z.number().min(1, { message: "Analytics count must be at least 1" }),
    z.literal("unlimited"),
  ]),
});

export type FormData = z.infer<typeof formSchema>;

export interface FeatureField {
  id: keyof FormData;
  enabledId?: keyof FormData;
  label: string;
  type: "number" | "checkbox" | "text" | "slider" | "toggle";
  suffix?: string;
  showInput?: boolean;
  hide?: boolean;
  icon: JSX.Element;
  isDisabled: boolean;
  tooltip?: string;
  unlimitedAllowed?: boolean;
}

interface EnterpriseFormProps {
  onSubmit?: (data: FormData) => void;
  isSubmitting?: boolean;
  onClose?: () => void;
  selectedPlan?: any;
  refetchPlans?: any;
}

const EnterpriseForm = ({
  onSubmit,
  isSubmitting = false,
  onClose,
  selectedPlan,
  refetchPlans,
}: EnterpriseFormProps) => {
  const [submitting, setSubmitting] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [formDataToSubmit, setFormDataToSubmit] = useState<FormData | null>(null);
  // This function helps convert string values to their correct types
  const processSelectedPlanData = (plan: any) => {
    if (!plan) return null;

    // Convert string values to appropriate types
    const processedFeatures = {
      monthly_upload_minutes: {
        value:
          plan.features.monthly_upload_minutes.value === "unlimited"
            ? "unlimited"
            : Number(plan.features.monthly_upload_minutes.value),
        enabled: Boolean(plan.features.monthly_upload_minutes.enabled),
      },
      channel_limit: {
        value:
          plan.features.channel_limit.value === "unlimited"
            ? "unlimited"
            : Number(plan.features.channel_limit.value),
        enabled: Boolean(plan.features.channel_limit.enabled),
      },
      live_streaming: {
        value:
          plan.features.live_streaming.value === "true" ||
          plan.features.live_streaming.value === true,
        enabled: Boolean(plan.features.live_streaming.enabled),
      },
      // ... keep existing code for other feature conversions
    };

    return {
      ...plan,
      features: processedFeatures,
    };
  };

  const form = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: selectedPlan ? selectedPlan.name : "",
      price: selectedPlan ? String(selectedPlan.price) : "",
      videoMinutes: selectedPlan
        ? selectedPlan.features.monthly_upload_minutes.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.monthly_upload_minutes.value)
        : 1,
      videoMinutesEnabled: selectedPlan
        ? Boolean(selectedPlan.features.monthly_upload_minutes.enabled)
        : true,
      channels: selectedPlan
        ? selectedPlan.features.channel_limit.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.channel_limit.value)
        : 1,
      channelsEnabled: selectedPlan
        ? Boolean(selectedPlan.features.channel_limit.enabled)
        : true,
      liveVideos: selectedPlan
        ? Boolean(selectedPlan.features.live_streaming.enabled)
        : true,
      liveVideoCount: selectedPlan
        ? selectedPlan.features.live_streaming.value === "unlimited"
          ? "unlimited"
          : 1
        : 1,
      storage: selectedPlan
        ? selectedPlan.features.storage_limit_minutes.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.storage_limit_minutes.value)
        : 1,
      storageEnabled: selectedPlan
        ? Boolean(selectedPlan.features.storage_limit_minutes.enabled)
        : true,
      marketplace: selectedPlan
        ? Boolean(selectedPlan.features.marketplace_products_limit.enabled)
        : true,
      marketplaceProducts: selectedPlan
        ? selectedPlan.features.marketplace_products_limit.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.marketplace_products_limit.value)
        : 1,
      membersPerChannel: selectedPlan
        ? selectedPlan.features.member_limit.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.member_limit.value)
        : 1,
      membersPerChannelEnabled: selectedPlan
        ? Boolean(selectedPlan.features.member_limit.enabled)
        : true,
      publicProfile: selectedPlan
        ? Boolean(selectedPlan.features.public_profile.enabled)
        : true,
      publicProfileCount: selectedPlan
        ? selectedPlan.features.public_profile.value === "unlimited"
          ? "unlimited"
          : 1
        : 1,
      revenuePercentage: selectedPlan
        ? Number(selectedPlan.features?.revenue_split.value)
        : 10,
      revenuePercentageEnabled: selectedPlan
        ? Boolean(selectedPlan.features?.revenue_split.enabled)
        : true,
      drmProtection: selectedPlan
        ? Boolean(selectedPlan.features.drm_protection.enabled)
        : true,
      drmProtectionCount: selectedPlan
        ? selectedPlan.features.drm_protection.value === "unlimited"
          ? "unlimited"
          : 1
        : 1,
      promoteVideo: selectedPlan
        ? Boolean(selectedPlan.features.promote_video.enabled)
        : true,
      promoteVideoCount: selectedPlan
        ? selectedPlan.features.promote_video_limit.value === "unlimited"
          ? "unlimited"
          : Number(selectedPlan.features.promote_video_limit.value)
        : 1,
      analytics: selectedPlan
        ? Boolean(selectedPlan.features.analytics.enabled)
        : true,
      analyticsCount: selectedPlan
        ? selectedPlan.features.analytics.value === "unlimited"
          ? "unlimited"
          : 1
        : 1,
    },
    mode: "onChange",
  });

  const features: FeatureField[] = [
    {
      id: "videoMinutes",
      enabledId: "videoMinutesEnabled",
      label: "Minutes of Upload",
      type: "number",
      suffix: "Minutes",
      icon: <Video className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Set the total minutes of video uploads allowed for this plan.",
      unlimitedAllowed: true,
    },
    // ... keep existing code for other features
    {
      id: "channels",
      enabledId: "channelsEnabled",
      label: "No. of Channels",
      type: "number",
      suffix: "Channels",
      icon: <Users className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Define how many channels users can create.",
      unlimitedAllowed: true,
    },
    {
      id: "liveVideos",
      label: "Live Videos",
      type: "checkbox",
      showInput: false,
      icon: <Tv className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Allow users to stream live videos when enabled.",
    },
    {
      id: "storage",
      enabledId: "storageEnabled",
      label: "Storage",
      type: "number",
      suffix: "Minutes",
      icon: <HardDrive className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Set the storage limit in minutes.",
      unlimitedAllowed: true,
    },
    // {
    //   id: "marketplace",
    //   label: "Marketplace",
    //   type: "checkbox",
    //   showInput: true,
    //   icon: <Store className="h-4 w-4" />,
    //   isDisabled: false,
    //   tooltip: "Enable marketplace functionality for selling products.",
    // },
    {
      id: "membersPerChannel",
      enabledId: "membersPerChannelEnabled",
      label: "Allowed Members per Channel",
      type: "number",
      suffix: "Members",
      icon: <UserCheck className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Set the maximum number of members allowed per channel.",
      unlimitedAllowed: true,
    },
    {
      id: "publicProfile",
      label: "Profile Public Link",
      type: "checkbox",
      showInput: false,
      icon: <Link className="h-4 w-4" />,
      isDisabled: true,
      tooltip: "Allow users to have public profile links.",
    },
    {
      id: "revenuePercentage",
      enabledId: "revenuePercentageEnabled",
      label: "Revenue Percentage",
      type: "slider",
      suffix: "%",
      icon: <DollarSign className="h-4 w-4" />,
      isDisabled: false,
      tooltip:
        "Set the percentage of revenue the platform shares with creators.",
    },
    {
      id: "drmProtection",
      label: "DRM Protection",
      type: "checkbox",
      showInput: false,
      icon: <Shield className="h-4 w-4" />,
      isDisabled: true,
      tooltip: "Enable DRM protection for content security.",
    },
    {
      id: "promoteVideo",
      label: "Highlight Video",
      type: "checkbox",
      showInput: true,
      icon: <Award className="h-4 w-4" />,
      isDisabled: false,
      tooltip: "Allow users to promote their videos for better visibility.",
    },
    {
      id: "analytics",
      label: "Analytics",
      type: "checkbox",
      showInput: false,
      icon: <BarChart3 className="h-4 w-4" />,
      isDisabled: true,
      tooltip: "Provide analytics and reporting features to users.",
    },
  ];

  // Function to handle the actual submission after confirmation
  const handleSubmitConfirmed = async (data: FormData) => {
    try {
      setSubmitting(true);

      const payload = formDataToPayload(data);

      if (selectedPlan) {
        const response = await Api.updateEnterprisePlan(
          selectedPlan.id,
          payload
        );

        if (response.status) {
          toast({
            title: "Success",
            description: "Custom plan updated successfully.",
          });
          if (onClose) onClose();

          // Don't reload the entire page, just reset the form
          form.reset();
          if (refetchPlans) refetchPlans();
        } else {
          toast({
            title: "Error",
            description: "Error while updating plan.",
            variant: "destructive",
          });
        }
      } else {
        const response = await Api.createEnterprisePlan(payload);

        if (response.status) {
          toast({
            title: "Success",
            description: "Custom plan created successfully.",
          });
          if (onClose) onClose();

          // Don't reload the entire page, just reset the form
          form.reset();
          if (refetchPlans) refetchPlans();
        } else {
          toast({
            title: "Error",
            description: "Error while creating plan.",
            variant: "destructive",
          });
        }
      }
    } catch (err) {
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
      setFormDataToSubmit(null);
    }
  };

  // Initial form submission handler
  const onSubmitForm = async (data: FormData) => {
    // Check if this is an update to an existing plan with multiple users
    if (selectedPlan && selectedPlan.user_data && selectedPlan.user_data.length > 1) {
      // Store the form data and show confirmation dialog
      setFormDataToSubmit(data);
      setShowConfirmDialog(true);
    } else {
      // Proceed with submission directly if no confirmation needed
      await handleSubmitConfirmed(data);
    }
  };
  const handlePriceChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    field: { onChange: (value: string) => void }
  ) => {
    let value = e.target.value;

    // Allow empty string so user can delete input
    if (value === "") {
      field.onChange("");
      return;
    }

    // Only allow digits (no decimal points, no letters)
    if (!/^\d+$/.test(value)) return;

    // Disallow values that are 0 or start with 0
    if (value.startsWith("0")) return;

    field.onChange(value);
  };
  return (
    <div className="bg-white rounded-lg shadow p-6 w-full">
      {/* Confirmation Dialog for multiple users */}
      <ConfirmationDialog
        isOpen={showConfirmDialog}
        onClose={() => setShowConfirmDialog(false)}
        onConfirm={() => {
          if (formDataToSubmit) {
            handleSubmitConfirmed(formDataToSubmit);
            setShowConfirmDialog(false);
          }
        }}
        title="Confirm Plan Update"
        description="Changes to this plan will be applied to all users. Do you want to proceed?"
        confirmText="Yes, Update Plan"
        cancelText="Cancel"
        variant="destructive"
      />

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmitForm)} noValidate>
          <div className="mb-4 flex justify-between w-full gap-8">
            <div className="w-2/3">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-sm font-medium">
                      Plan Name
                    </FormLabel>
                    <FormControl>
                      <Input
                        {...field}
                        disabled={selectedPlan ? true : false}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="w-1/3">
              <FormField
                control={form.control}
                name="price"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-1 text-sm font-medium">
                      Price
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Info className="h-3.5 w-3.5 text-muted-foreground cursor-help" />
                          </TooltipTrigger>
                          <TooltipContent>
                            <p className="max-w-xs">Enter a price</p>
                          </TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </FormLabel>
                    <FormControl>
                      <Input
                        disabled={!!selectedPlan}
                        value={field.value}
                        name={field.name}
                        onBlur={field.onBlur}
                        onChange={(e) => handlePriceChange(e, field)}
                        ref={field.ref}
                        className="w-full"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>

          <h3 className="font-medium mb-4">Manage your Features</h3>

          <div className="border rounded">
            <table className="w-full">
              <tbody>
                {features.map(
                  (feature) =>
                    !feature.hide && (
                      <FeatureRow
                        key={feature?.id}
                        feature={feature}
                        form={form}
                      />
                    )
                )}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end mt-6">
            <Button
              type="submit"
              disabled={submitting || isSubmitting}
              className="bg-red-500 hover:bg-red-600 text-white"
            >
              {submitting || isSubmitting
                ? `${selectedPlan ? "Updating..." : "Creating..."}`
                : `${selectedPlan ? "Update" : "Create"} and Save`}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
};

export default EnterpriseForm;
