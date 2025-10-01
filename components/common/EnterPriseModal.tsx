import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import * as z from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "react-toastify";
import Api from "@/services/ApiServices";

// Form validation schema
export const FormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z
    .string()
    .min(1, "Email address is required.")
    .regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."),
  companyName: z.string().min(1, "Company name is required"),
  phoneNumber: z
    .string()
    .length(10, "Phone number must be exactly 10 digits")
    .regex(/^[0-9]{10}$/, "Please enter a valid 10-digit phone number"),
  message: z.string().min(1, "Message is required"),
});

type FormValues = z.infer<typeof FormSchema>;

const EnterpriseModal = ({ open, setOpen, setIsDialogOpen }: any) => {
  const [loading, setLoading] = useState(false);
  // Initialize the form
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const accountType =
    typeof window !== "undefined" && localStorage.getItem("account_type")
      ? localStorage.getItem("account_type") || ""
      : "";
  const form = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      name: userData ? userData.name : "",
      email: userData ? userData.email : "",
      companyName: userData ? userData.company_name : "",
      phoneNumber: userData ? userData.phone : "",
      message: "",
    },
  });

  const onSubmit = async (data: FormValues) => {
    setLoading(true);
    // Simulate form submission
    try {
      
      const response = await Api.submitEnterprisePlanForm(data);
      if (response.status) {
        setOpen(false);
        form.reset();
        
        if (response.data?.data?.message === "User_exist") {
          toast.warn("This user is already exist ");
        } else if (response.data?.data?.message === "User_already_requested") {
          toast.warn("This user is already requested for enterprise plan.");
        } else if (
          response.data?.data?.message ===
          "User_already_requested_added_by_admin"
        ) {
          toast.warn(
            "This user is already assigned enterprise plan. Please check your mail."
          );
        } else {
          setIsDialogOpen(true);
        }
        setLoading(false);
      }
    } catch (err) {
      setLoading(false);
    }
    // Close the modal and reset the form
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="sm:max-w-4xl w-full p-0 overflow-y-auto rounded-xl border-none shadow-2xl animate-scale-in">
        <DialogTitle className="sr-only">Contact Us</DialogTitle>
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* Left side - dark section with info */}
          <div className="p-4 text-white h-full flex flex-col justify-between">
            <div className="space-y-4 h-full bg-[radial-gradient(239.34%_239.34%_at_57.1%_298.9%,_#EA384C_32.5%,_#1E1E1E_100%)] rounded-xl p-8">
              <h2 className="text-3xl font-bold tracking-tight animate-fade-in">
                Contact our sales team
              </h2>

              <p
                className="text-gray-300 mb-8 animate-fade-in"
                style={{ animationDelay: "50ms" }}
              >
                Our sales team is here to help you discover how OnTrack
                Enterprise can optimize your business operations with powerful,
                customizable features and flexible pricing.
              </p>
              <div>With OnTrack Enterprise, you get:</div>
              <div className="space-y-6">
                <div
                  className="check-item animate-fade-in flex flex-row items-center gap-3 w-full"
                  style={{ animationDelay: "100ms" }}
                >
                  <div className="!h-5 !w-5">
                    <Check className="check-icon" />
                  </div>
                  <p className="text-gray-300">
                    Scalable Solutions – Tailored to fit businesses of all sizes
                  </p>
                </div>

                <div
                  className="check-item animate-fade-in flex flex-row items-center gap-3 w-full"
                  style={{ animationDelay: "150ms" }}
                >
                  <div className="!h-5 !w-5">
                    <Check className="check-icon" />
                  </div>
                  <p className="text-gray-300">
                    Customizable Features – revenue share models, set member
                    registration limits, manage channel limits, and highlight
                    featured videos
                  </p>
                </div>

                <div
                  className="check-item animate-fade-in flex flex-row items-center gap-3 w-full"
                  style={{ animationDelay: "200ms" }}
                >
                  <div className="!h-5 !w-5">
                    <Check className="check-icon" />
                  </div>
                  <p className="text-gray-300">
                    Dedicated Support – Priority assistance and expert guidance
                  </p>
                </div>
                <div
                  className="check-item animate-fade-in flex flex-row items-center gap-3 w-full"
                  style={{ animationDelay: "200ms" }}
                >
                  <div className="!h-5 !w-5">
                    <Check className="check-icon" />
                  </div>
                  <p className="text-gray-300">
                    Flexible Pricing – Plans designed to match your business
                    requirements
                  </p>
                </div>
                <div>
                  Let’s discuss how OnTrack Enterprise can help your business
                  stay ahead. Contact our sales team today!
                </div>
              </div>
            </div>
          </div>

          {/* Right side - form section */}
          <div className="bg-white p-8">
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-4"
                noValidate
              >
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[12px] font-medium text-gray-700">
                        Name<span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} 
                         onChange={(e) => {
                          const value = e.target.value;
                          // Allow only letters and spaces
                          if (/^[A-Za-z\s]*$/.test(value)) {
                            field.onChange(value);
                          }
                        }}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[12px] font-medium text-gray-700">
                        Email Address<span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} type="email" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="companyName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[12px] font-medium text-gray-700">
                        Company Name<span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="phoneNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[12px] font-medium text-gray-700">
                        Phone Number<span className="text-red-500">*</span>
                      </FormLabel>
                      <FormControl>
                        <Input
                          {...field}
                          onChange={(e) => {
                            const value = e.target.value;
                            // Allow only digits
                            const numericValue = value.replace(/\D/g, "");
                            field.onChange(numericValue);
                          }}
                          maxLength={10}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="message"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="text-[12px] font-medium text-gray-700">
                        Message
                      </FormLabel>
                      <FormControl>
                        <Textarea
                          {...field}
                          className="form-input min-h-[100px] resize-none"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="pt-4">
                  <Button
                    type="submit"
                    className="w-full hover:bg-red-600 text-lg"
                    disabled={loading}
                  >
                    {loading ? "Submitting..." : "Submit"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default EnterpriseModal;
