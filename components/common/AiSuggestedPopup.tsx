import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Send,
  RotateCcw,
  ThumbsUp,
  MessageSquare,
  Share2,
  Replace,
  Cross,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import DynamicHTML from "../channel/dynamicHtml";
import Image from "next/image";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import Api from "@/services/ApiServices";
import DynamicAIHTML from "../channel/dynamicAIHtml";
import { toast } from "react-toastify";
type RightSideDrawerProps = {
  isOpen?: boolean;
  onClose: () => void;
  aiSuggestion: string;
  onReplace: any;
  onRetry: () => void;
  title?: any;
  loadingAi?: any;
  isDisc?: any;
  setKeyWords?:any;
};
export const RightSideDrawer: React.FC<RightSideDrawerProps> = ({
  isOpen,
  onClose,
  aiSuggestion,
  onReplace,
  // onRetry,
  title,
  loadingAi,
  isDisc,
  setKeyWords
}) => {
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState<{ text: string; isAi: boolean }[]>(
    []
  );
  
  useEffect(() => {
    if (aiSuggestion !== undefined && aiSuggestion !== "") {
      setMessages((prev) => [
        ...prev,
        {
          text: aiSuggestion,
          isAi: true,
        },
      ]);
    }
  }, [aiSuggestion]);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim()) return;

    setMessages([...messages, { text: message, isAi: false }]);
    // Simulating AI respons
    const payload = {
      query: message,
    };
    try {
      if (isDisc) {
        const response = await Api.aiSuggestionForDisc(payload);
        if (response.status) {
          setMessages((prev) => [
            ...prev,
            {
              text: response.data.description,
              isAi: true,
            },
          ]);
          setKeyWords(response.data.keywords?.slice(0, 6));
        }
      } else {
        const response = await Api.aiSuggestionForBio(payload);
        if (response.status) {
          setMessages((prev) => [
            ...prev,
            {
              text: response.data,
              isAi: true,
            },
          ]);
        }
      }
      setMessage("");
    } catch {
      setMessage("");
    }
  };
  const Retry = async (payload: any) => {
    try {
      const response = await Api.aiSuggestionForBio(payload);
      if (response.status) {
        setMessages((prev) => [
          ...prev,
          {
            text: response.data,
            isAi: true,
          },
        ]);
      }
      setMessage("");
    } catch {
      setMessage("");
    }
  };
  
  const copyToClipboard = (text: any) => {
    navigator.clipboard
      .writeText(text)
      .then(() => toast.success("Copied to clipboard!"))

  };
  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  return (
    <>
      <div
        className={cn(
          "fixed inset-0 bg-black/20 backdrop-blur-support z-40 drawer-overlay-transition"
          //   isOpen ? "opacity-1" : "opacity-0 pointer-events-none"
        )}
        onClick={onClose}
      />
      <aside
        className={cn(
          "fixed right-0 top-0 bottom-[20px] w-1/3 bg-card border-l rounded-xl border-border z-40 drawer-content-transition",
          "shadow-xl shadow-black/5 overflow-hidden",
          "translate-x-0"
        )}
      >
        <div className="flex flex-col h-screen bg-[#1E1E1E]">
          {/* Header */}
          <header className="flex items-center justify-between px-4 py-3 border-b border-gray-800">
            <div className="flex items-center space-x-2">
              <span className="text-white/80">AI Assist</span>
            </div>
            <div className="cursor-pointer" onClick={onClose}>
              <span className="text-white/80 text-sm">
                <X />
              </span>
            </div>
          </header>

          {/* Messages */}
          {loadingAi ? (
            <div className="w-full h-full">
              <div className="w-full gap-x-2 flex justify-center items-center">
                <div className="w-5 bg-[#d991c2] animate-pulse h-5 rounded-full animate-bounce "></div>
                <div className="w-5 animate-pulse h-5 bg-[#9869b8] rounded-full animate-bounce [animation-delay:-.3s]"></div>
                <div className="w-5 h-5 animate-pulse bg-[#6756cc] rounded-full animate-bounce [animation-delay:-.5s]"></div>
              </div>
            </div>
          ) : (
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, index) => (
                <div
                  key={index}
                  className={cn(
                    " max-w-[100%]",
                    msg.isAi
                      ? "flex flex-col self-start pr-16"
                      : "flex flex-row w-full justify-between pl-16 gap-2"
                  )}
                >
                  <div
                    className={cn(
                      "rounded-lg p-3",
                      msg.isAi
                        ? " text-white"
                        : "bg-transparent text-[#ECECEC] font-inter font-semibold w-full items-center"
                    )}
                    style={{
                      background: msg.isAi
                        ? "linear-gradient(120.52deg, #E18063 8.84%, #B91425 81.62%)"
                        : "",
                      color: "white",
                    }}
                  >
                    {msg.isAi ? (
                      <DynamicAIHTML htmlContent={msg.text} />
                    ) : (
                      <div className="flex flex-row gap-1 justify-end">
                        {" "}
                        <div className="text-end font-normal text-[14px]">
                          {" "}
                          {msg.text}{" "}
                        </div>
                      </div>
                    )}
                  </div>
                  {msg.isAi && (
                    <div className="flex items-center space-x-2 mt-2">
                      {/* <Button
                        onClick={() => Retry(msg.text)}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                      >
                        <RotateCcw className="h-4 w-4 text-white/60" />
                      </Button> */}
                      {/* <Button onClick={() => copyToClipboard(msg.text)} variant="ghost" size="icon" className="h-8 w-8">
                        <MessageSquare className="h-4 w-4 text-white/60" />
                      </Button> */}
                      <Button
                        onClick={() => onReplace(msg.text)}
                        variant="ghost"
                        size="icon"
                        className="w-fit px-2 h-[26px] text-white hover:text-black bg-red-500 border border-gray-200 rounded-xl"
                      >
                        Replace{" "}
                        <Replace className="h-4 w-4 text-white/60 hover:text-black" />
                      </Button>
                    </div>
                  )}
                  {!msg.isAi && (
                    <div className="justify-end items-center h-full">
                      <Avatar className="w-8 h-8 cursor-pointer border-2 border-gray-500">
                        <AvatarImage
                          src={userData?.user_profile?.profile_picture}
                          alt={userData?.name}
                        />
                        <AvatarFallback className="capitalize">
                          {userData?.name?.[0] || "ABC"}
                        </AvatarFallback>
                      </Avatar>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Input */}
          <form onSubmit={handleSubmit} className="p-4 mb-6">
            <div className="flex items-center space-x-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Enter your bio"
                className="flex-1 bg-gray-800 border-none text-white placeholder:text-gray-400"
              />
              {/* <Button type="submit" className="bg-red-500 hover:bg-red-600">
                Insert
              </Button> */}
            </div>
          </form>
        </div>
      </aside>
    </>
  );
};
