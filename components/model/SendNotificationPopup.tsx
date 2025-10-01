import { useEffect, useRef } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { useRouter } from "next/router";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormItem,
    FormControl,
    FormMessage,
    FormField,
} from "@/components/ui/form";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import * as z from "zod";

interface IndexProps {
    closeIcon: () => void;
    method?: any;
}

const SendNotification = ({ closeIcon, method }: IndexProps) => {
    const router = useRouter();
    const modalRef = useRef<HTMLDivElement>(null);

    const handleClickOutside = (event: MouseEvent) => {
        if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
            closeIcon();
        }
    };

    useEffect(() => {
        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const schema = z.object({
        allowSeeReviews: z.boolean().optional(),
        searchTags: z.string().optional(),
    });

    const form = useForm({
        resolver: zodResolver(schema),
        defaultValues: {
            allowSeeReviews: false,
            searchTags: "",
        },
    });

    const onSubmit = (data: any) => {
        
        closeIcon(); // Optionally close the modal on submission
    };

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:max-w-xl mx-auto max-h-screen max-[500px]:max-h-[85vh] mt-11 text-black">
                <div className="bg-white rounded-lg shadow-[8px] w-full max-w-lg" ref={modalRef}>
                    <div className="p-4 border-b border-[#00000024]">
                        <h1 className="text-xl font-semibold text-[#111827]">
                            Send Notification (2 users)
                        </h1>
                    </div>
                    <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)}>
                            <div className="flex flex-col items-start gap-3 mb-4 p-4 border-b border-[#00000024]">
                                <FormField
                                    control={form.control}
                                    name="allowSeeReviews"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1 p-4 pt-1 w-full">
                                            <FormControl>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-base text-[#444444]">
                                                            Email Notification
                                                        </span>
                                                        <Switch
                                                            id="allowSeeReviews"
                                                            checked={!!field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </div>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />

                                <FormField
                                    control={form.control}
                                    name="allowSeeReviews"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1 p-4 pt-0 w-full">
                                            <FormControl>
                                                <div className="space-y-4">
                                                    <div className="flex items-center justify-between">
                                                        <span className="text-base text-[#444444]">
                                                        SMS Notification
                                                        </span>
                                                        <Switch
                                                            id="allowSeeReviews"
                                                            checked={!!field.value}
                                                            onCheckedChange={field.onChange}
                                                        />
                                                    </div>
                                                </div>
                                            </FormControl>
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                                {/* <hr className="border-t border-[#DBDBDB] mt-3" /> */}
                                <FormField
                                    control={form.control}
                                    name="searchTags"
                                    render={({ field }) => (
                                        <FormItem className="space-y-1 p-4 pt-0 w-full">
                                            <Label className="text-[13px] font-semibold text-[#374151]">
                                            Description
                                            </Label>
                                            
                                            <FormControl>
                                                <Textarea
                                                    id="searchTags"
                                                    placeholder="Enter keywords for search visibility"
                                                    className="mt-1 h-32 font-medium w=full"
                                                    {...field}
                                                />
                                            </FormControl>
                                            
                                            <FormMessage />
                                        </FormItem>
                                    )}
                                />
                            </div>
                            <div className="flex justify-end space-x-3 px-4 pb-4">
                                <Button
                                    type="button"
                                    variant={"outline"}
                                    onClick={closeIcon}
                                >
                                    Cancel
                                </Button>
                                <Button
                                    type="submit"
                                    className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
                                >
                                    Submit
                                </Button>
                            </div>
                        </form>
                    </Form>
                </div>
            </div>
        </div>
    );
};

export default SendNotification;
