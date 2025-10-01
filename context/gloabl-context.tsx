import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import Api from "@/services/ApiServices";
import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode,
  useRef,
} from "react";
import { sendSyncMessage, MessageType } from "@/utils/broadcastChannel";
import { setLocalStorageItem } from "@/utils/localStorage";

// Define the shape of the context
interface GlobalContextType {
  channelDetail: any;
  viedeoDetail: any[];
  userDetails: any;
  setChannelDetail: (channelDetail: any[]) => void;
  setViedeoDetail: (viedeoDetail: any[]) => void;
  setUserDetails: (userDetails: any) => void;
  refreshChannel: boolean;
  setRefreshChannel: (e: boolean) => void;
  profileStatus: any;
  setProfileStatus: (e: any) => void;
  account_type: string;
  setaccount_type: (type: string) => void;
  categories: any;
  setCategories: (e: any) => void;
  selectedCategory: any;
  setSelectedCategory: (e: any) => void;
  searchTitle: SearchTitle;
  setSearchTitle: (e: SearchTitle) => void;
  resetGlobalState: () => void; // Add the reset function
  updateAccountType: (type: string) => void; // Add the update function
  accountTypeLoading: boolean; // Add the loading state
  setAccountTypeLoading: (e: boolean) => void; // Add the loading state setter
  channelRefreshOnNotification: boolean;
  setLiveData?: any;
  liveData?: any;
  liveStreamStatus: LiveStreamStatus;
  setLiveStreamStatus: (status: LiveStreamStatus) => void;
}

interface LiveStreamStatus {
  isEnded: boolean;
  streamTitle?: string;
  streamName?: string;
  streamId?: string;
}

interface SearchTitle {
  heading: string;
  category: string;
  accessType?: string; // Optional, only needed if category is "videos"
}

// Create a context
const GlobalContext = createContext<GlobalContextType | null>(null);

// Provider Component
export const GlobalProvider = ({
  channelRefreshOnNotification,
  children,
}: {
  channelRefreshOnNotification: any;
  children: ReactNode;
}) => {
  const [channelDetail, setChannelDetail] = useState<any>([]);
  const [viedeoDetail, setViedeoDetail] = useState<any[]>([]);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [refreshChannel, setRefreshChannel] = useState<boolean>(false);
  const [profileStatus, setProfileStatus] = useState<any>(0);
  const [account_type, setaccount_type] = useState<any>("");

  // Custom setter for account_type that also sends sync message when needed

  const [categories, setCategories] = useState<any>();
  const [liveData, setLiveData] = useState<any>();
  const [selectedCategory, setSelectedCategory] = useState<any>();
  const [searchTitle, setSearchTitle] = useState<SearchTitle>({
    heading: "",
    category: "",
    accessType: "",
  });
  const [accountTypeLoading, setAccountTypeLoading] = useState<boolean>(false); // Add the loading state
  const [liveStreamStatus, setLiveStreamStatus] = useState<LiveStreamStatus>({
    isEnded: false,
    streamTitle: "",
    streamName: "",
    streamId: "",
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedAccountType = localStorage.getItem("account_type") || "";
      const updatedUserDataFfter = localStorage.getItem("userInfo") || "";
      const storedUserData = updatedUserDataFfter
        ? JSON.parse(updatedUserDataFfter)
        : null;
      setProfileStatus(storedUserData?.user_profile?.profile_completion);
      setaccount_type(savedAccountType);
    }
  }, []);

  const resetGlobalState = () => {
    setChannelDetail([]);
    setViedeoDetail([]);
    setUserDetails(null);
    setRefreshChannel(false);
    setProfileStatus(0);
    setaccount_type("");
    setCategories(null);
    setLiveData(null);
    setSelectedCategory(null);
    setSearchTitle({ heading: "", category: "", accessType: "" });
    setLiveStreamStatus({
      isEnded: false,
      streamTitle: "",
      streamName: "",
      streamId: "",
    });
  };

  const updateAccountType = async (type: string) => {
    setAccountTypeLoading(true);

    // Store the previous account type to detect changes
    const previousAccountType = account_type;

    try {
      const parsedUserInfo =
        typeof window !== "undefined" && localStorage.getItem("userInfo")
          ? JSON.parse(localStorage.getItem("userInfo") || "")
          : null;

      if (
        type === ACCOUNT_TYPE?.CREATOR &&
        parsedUserInfo?.account_type === ACCOUNT_TYPE?.WATCHER
      ) {
        const userInfo = await Api.updateUserProfile({ account_type: type });

        localStorage.setItem("account_type", type);
        localStorage.setItem("userInfo", JSON.stringify(userInfo.data));

        setaccount_type(type);
      } else {
        localStorage.setItem("account_type", type);
        setaccount_type(type);
      }

      // Send a sync message to other tabs when account type changes
      if (previousAccountType !== type) {
        // Skip sending messages during email verification flow
        if (typeof window !== 'undefined' &&
            !(window.location.pathname.includes('/auth/verify-email') ||
              window.location.pathname.includes('/auth/email-action'))) {
          sendSyncMessage(MessageType.ACCOUNT_TYPE_CHANGED);
        }
      }

      await new Promise((resolve) => setTimeout(resolve, 500));
    } catch (error) {
      // Handle error silently
    } finally {
      setAccountTypeLoading(false);
    }
  };

  return (
    <GlobalContext.Provider
      value={{
        channelDetail,
        viedeoDetail,
        userDetails,
        setChannelDetail,
        setViedeoDetail,
        setUserDetails,
        refreshChannel,
        setRefreshChannel,
        profileStatus,
        setProfileStatus,
        account_type,
        setaccount_type,
        categories,
        setCategories,
        selectedCategory,
        setSelectedCategory,
        searchTitle,
        setSearchTitle,
        resetGlobalState,
        updateAccountType, // Include the update function in the context value
        accountTypeLoading, // Include the loading state in the context value
        setAccountTypeLoading,
        channelRefreshOnNotification,
        setLiveData,
        liveData,
        liveStreamStatus,
        setLiveStreamStatus,
      }}
    >
      {children}
    </GlobalContext.Provider>
  );
};

// Custom hook to access the GlobalContext
export const useGlobal = () => {
  const context = useContext(GlobalContext);
  if (!context) throw new Error("useGlobal must be used within GlobalProvider");
  return context;
};
