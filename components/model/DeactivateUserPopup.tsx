import { X, ChevronRight } from "lucide-react";
import React, { useEffect, useRef } from "react";
import { useRouter } from "next/router";
import VideoIcon from "@/assets/icons/video.svg";
import EyeIcon from "@/assets/icons/eye.svg";
import { Button } from "@/components/ui/button";

interface IndexProps {
    closeIcon: () => void;
    method?: any;
}

const DeactivateUserPopup = ({ closeIcon, method }: IndexProps) => {
    const router = useRouter();
    const modalRef = useRef<HTMLDivElement>(null);

    const handleClick = (accountType: string) => {
        localStorage.clear();
        closeIcon(); // Close the modal
        localStorage.setItem("account_type", accountType); // Store account type in local storage
        router.push(method === "Login" ? "/auth/login" : "/auth/signup");
    };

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

    return (
        <div className="px-4 sm:px-6 lg:px-8">
            <div className="sm:max-w-xl mx-auto max-h-screen max-[500px]:max-h-[85vh] mt-11 text-black">
                <div className="bg-white rounded-lg shadow-[8px] p-6 w-full max-w-lg" ref={modalRef}>

                    <div className="flex items-start gap-3 mb-4">
                        <div className="w-10 h-10 min-w-10 rounded-full bg-[#FEE2E2] flex justify-center items-center">
                            <svg width="18" height="20" viewBox="0 0 20 18" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M10 7V9M10 13H10.01M3.07183 17H16.9282C18.4678 17 19.4301 15.3333 18.6603 14L11.7321 2C10.9623 0.666667 9.03778 0.666667 8.26798 2L1.33978 14C0.56998 15.3333 1.53223 17 3.07183 17Z" stroke="#DC2626" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
                            </svg>

                        </div>
                        <div>
                            <h2 className="text-lg font-medium text-[#111827]">Deactivate User?</h2>
                            <p className="text-sm font-normal text-[#6B7280] mb-4">
                                Are you sure you want to deactivate the user? This action can be undone by using the 3-dot menu to activate the user again.
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <Button
                            type="button"
                            variant={"outline"}
                        // onClick={onCancel}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            // onClick={onHide}
                            className="px-4 py-2 text-white bg-red-600 rounded-lg hover:bg-red-700"
                        >
                            Hide
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DeactivateUserPopup;
