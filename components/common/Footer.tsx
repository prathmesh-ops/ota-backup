import Link from "next/link";
import React, { useState } from "react";
import { Input } from "../ui/input";
import { Button } from "../ui/button";
import Image from "next/image";
import { Facebook, Instagram, Linkedin, Twitter } from "lucide-react";
import { useGlobal } from "@/context/gloabl-context";
import { useRouter } from "next/router";
import SwitchModal from "../model/SwitchModel";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
interface IndexProps {
  setShowModal: any;
  handleCloseModal: () => void;
}
const Footer = () => {
  const router = useRouter();
  const [modalOpen, setModalOpen] = useState(false); // State for modal
  const [isLoading, setIsLoading] = useState(false); // Add loading state
  const {
    setaccount_type,
    account_type,
    updateAccountType,
    setAccountTypeLoading,
    accountTypeLoading,
  } = useGlobal();
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const handleRedirection = (e: "Login" | "SignUP") => {
    // Don't clear all localStorage, just set the account_type
    // Use the utility function from apiUtils to ensure proper synchronization
    const { setAccountType } = require('@/constants/utils/apiUtils');

    // Set account type using the utility function that handles cross-tab sync
    setAccountType(ACCOUNT_TYPE?.CREATOR);

    // Set a flag to indicate we're in the signup process
    // This will be used to prevent clearing account_type during authentication
    localStorage.setItem("isSignupProcess", "true");

    // Store any other necessary information for signup
    localStorage.setItem("previousPage", router.asPath);

    const redirectPath = `/auth/signup`;
    router.push(redirectPath);
  };
   const confirmSwitchToCreator = async () => {
      // Set loading state to true
      setIsLoading(true);

      try {
        // Wait for account type update to complete
        await updateAccountType(ACCOUNT_TYPE?.CREATOR);

        // Only redirect after the update is complete
          router.push("/video-creator-dashboard"); // Redirect to creator dashboard if terms are accepted

      } catch (error) {
        // Handle any errors
        console.error("Error switching to creator mode:", error);
      } finally {
        // Always close the modal and reset loading state
        setModalOpen(false);
        setIsLoading(false);
      }
    };
  return (
    <div>
      <footer className="bg-[#252525] text-gray-300 pt-10 pb-6 px-4">
        <div className="max-w-7xl mx-auto">
          <Image
            alt="OnTrack Agent Logo"
            src="/images/logo.png"
            width={110}
            height={32}
            className="object-contain max-w-[110px] h-auto cursor-pointer mb-9"
          />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_2fr] gap-8 mb-8">
            <div>
              <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                SOLUTIONS
              </h3>
              <ul className="space-y-1 text-text_gray">
                <li>
                  <Button
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                    onClick={() => router.push("/")}
                  >
                    Home
                  </Button>
                </li>
                <li>
                  <Button
                    onClick={() => {
                      router.push("/find-trainer"); // Navigate first
                      setTimeout(() => {
                        typeof window !=="undefined" &&window.scrollTo({ top: 0, behavior: "smooth" }); // Scroll after a short delay
                      }, 100);
                    }}

                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Find a Creator
                  </Button>
                </li>
                <li>
                  <Button
                    onClick={() =>{userData ? setModalOpen(true):handleRedirection("SignUP")}}
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Become a Creator
                  </Button>
                </li>
                <li>
                  <Button
                    variant="link"
                    onClick={() => router.push("/faq")}
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    FAQ
                  </Button>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                COMPANY
              </h3>
              <ul className="space-y-1 text-text_gray">
                <li>
                  <Button
                    variant="link"
                    onClick={() => router.push("/about-us")}
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    About
                  </Button>
                </li>
                <li>
                  <Button
                    variant="link"
                    onClick={() => router.push("/pricing")}
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Pricing
                  </Button>
                </li>
                <li>
                  <Button
                    variant="link"
                    onClick={() => router.push("/blogs")}
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Blog
                  </Button>
                </li>
                <li>
                  <Button
                    onClick={() => router.push("/contact-us")}
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Contact Us
                  </Button>
                </li>
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                LEGAL
              </h3>
              <ul className="space-y-1 text-text_gray">
                <li>
                  <Button
                    onClick={() => router.push("/privacy")}
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Privacy
                  </Button>
                </li>
                <li>
                  <Button
                    onClick={() => router.push("/terms-service")}
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Terms
                  </Button>
                </li>
                {/* <li>
                  <Button
                    onClick={() => router.push("/live-videos")}
                    variant="link"
                    className="text-white hover:text-[#d62d3f] transition-colors text-base font-normal p-0"
                  >
                    Live Videos
                  </Button>
                </li> */}
              </ul>
            </div>
            <div>
              <h3 className="text-sm text-text_lightGray mb-4 font-semibold">
                SUBSCRIBE TO OUR NEWSLETTER
              </h3>
              <p className="mb-4 text-base text-text_gray">
                The latest news, articles, and resources, sent to your inbox
                weekly.
              </p>
              <div className="flex gap-x-3">
                <Input
                  type="email"
                  placeholder="Enter your email"
                  className="bg-white border-gray-600 text-black placeholder:text-gray-600"
                />
                <Button
                  type="submit"
                  className="bg-[#ea384c] hover:bg-[#d62d3f] text-white h-11 rounded-lg"
                >
                  Subscribe
                </Button>
              </div>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6 flex flex-col md:flex-row justify-between items-center">
            <p className="text-base font-normal mb-4 md:mb-0 text-text_lightGray">
              © 2025 OnTrackAgent. All rights reserved.
            </p>
            <div className="flex space-x-3">
              <Button
                onClick={() =>
                  typeof window !== "undefined" &&
                  window.open("https://www.facebook.com/ontrackagent", "_blank")
                }
                variant="link"
                className="text-white hover:text-blue-400 hover:bg-white p-2 h-8 rounded-full transition-colors"
              >
                <Facebook size={20} />
              </Button>
              <Button
                onClick={() =>
                  typeof window !== "undefined" &&
                  window.open(
                    "https://www.instagram.com/ontrack_agent/",
                    "_blank"
                  )
                }
                variant="link"
                className="text-white hover:text-red-400 hover:bg-white p-2 h-8 rounded-full transition-colors"
              >
                <Instagram size={20} />
              </Button>
              <Button
                onClick={() =>
                  typeof window !== "undefined" &&
                  window.open(
                    "https://www.twitter.com/ontrack_agent_/",
                    "_blank"
                  )
                }
                variant="link"
                className="text-white hover:text-blue-400 hover:bg-white p-2 h-8 rounded-full transition-colors"
              >
                <Twitter size={20} />
              </Button>
              <Button
                onClick={() =>
                  typeof window !== "undefined" &&
                  window.open(
                    "https://www.linkedin.com/company/ontrackagent",
                    "_blank"
                  )
                }
                variant="link"
                className="text-white hover:text-blue-400 hover:bg-white p-2 h-8 rounded-full transition-colors"
              >
                <Linkedin size={20} />
              </Button>
            </div>
          </div>
        </div>
      </footer>
      <SwitchModal
              isOpen={modalOpen}
              onClose={() => setModalOpen(false)}
              onConfirm={confirmSwitchToCreator}
              accountType={ACCOUNT_TYPE?.WATCHER}
              isLoading={isLoading || accountTypeLoading}
            />
    </div>
  );
};
export default Footer;
