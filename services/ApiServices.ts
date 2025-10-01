// @ts-nocheck
import axios from "axios";
import { getAuth } from "firebase/auth";
import { headers } from "next/headers";
import { useRouter } from "next/router";
import { config } from "process";

const SERVER_URL = `${process.env.NEXT_PUBLIC_API_URL || ""}/${
  process.env.NEXT_PUBLIC_VERSION || ""
}`;
// Tesju mia
const auth = getAuth();
// const router=useRouter();
// Create an Axios instance
const apiClient = axios.create({
  baseURL: SERVER_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const apiPublic = axios.create({
  baseURL: SERVER_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

const refreshToken = async () => {
  const auth = getAuth();
  const currentUser = auth.currentUser;
  if (currentUser) {
    try {
      const token = await currentUser.getIdToken(true); // Force refresh
      if (typeof window !== "undefined") {
        localStorage.setItem("authToken", token);
      }
      return token;
    } catch (error) {
      console.error("Error refreshing token:", error);
      return null;
    }
  }
  return null;
};

// apiClient.interceptors.request.use(
//   async (config) => {
//     let token = localStorage.getItem("authToken");
//
//     if (!token) {
//       token = await refreshToken();
//
//     }
//     if (token) {
//       config.headers.Authorization = `Bearer ${token}`;
//
//     }
//     return config;
//   },
//   (error) => {
//     return Promise.reject(error);
//   }
// );

apiClient.interceptors.request.use(
  async (config) => {
    const auth = getAuth();
    const user = auth.currentUser;

    if (user) {
      const token = await user.getIdToken();
      typeof window!=="undefined" && localStorage.setItem("authToken", token);

      config.headers.Authorization = `Bearer ${token}`;
    } else {
      if(typeof window!=="undefined"){
        let token = localStorage.getItem("authToken");
        config.headers.Authorization = `Bearer ${token}`;
      }
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Add response interceptor to handle token expiration
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // If the error is 401 (Unauthorized) and the request hasn't been retried yet
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Refresh the token
        const newToken = await refreshToken();

        if (newToken) {
          // Update the Authorization header with the new token
          originalRequest.headers.Authorization = `Bearer ${newToken}`;

          // Retry the original request with the new token
          return apiClient(originalRequest);
        } else {
          // If refreshToken returns null, clear localStorage and reject
          if(typeof window !== "undefined") {
            // localStorage.clear();
          }
          return Promise.reject(error);
        }
      } catch (refreshError) {
        // If refreshing token fails, clear localStorage and reject
        if(typeof window !== "undefined") {
          // localStorage.clear();
        }
        return Promise.reject(refreshError);
      }
    }

    // For other errors, just reject the promise
    return Promise.reject(error);
  }
);
class Api {
  static authenticateUser = async () => {
    try {
      const response = await apiClient.get("/api/users/authenticate");
      return { status: true, data: response.data.data };
    } catch (error) {
      // IMPORTANT: Don't clear localStorage during signup process
      // Check if we're in the signup process by looking for specific localStorage items
      if (typeof window !== "undefined") {
        const isSignupProcess = localStorage.getItem("isSignupProcess") === "true";

        if (isSignupProcess) {
          // We're in signup process, don't clear account_type
          

          // Save the current account type
          const accountType = localStorage.getItem("account_type");

          // Clear other items but not account_type
          const keysToPreserve = ["account_type", "isSignupProcess"];
          const preservedValues = {};

          // Save values we want to keep
          keysToPreserve.forEach(key => {
            preservedValues[key] = localStorage.getItem(key);
          });

          // Clear localStorage
          localStorage.clear();

          // Restore preserved values
          Object.keys(preservedValues).forEach(key => {
            if (preservedValues[key]) {
              localStorage.setItem(key, preservedValues[key]);
            }
          });

          // Dispatch a storage event to notify other tabs about the change
          window.dispatchEvent(new Event('storage'));
        } else {
          // Normal flow - clear everything
          const { clearLocalStorage } = require('@/utils/localStorage');
          clearLocalStorage();
        }
      }
      return { status: false, data: error };
    }
  };

  static fetchPlans = async () => {
    try {
      const response = await apiPublic.get("/api/payments/packages");
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getEnterprisePlan = async (emailId) => {
    try {
      const response = await apiClient.get(
        `/api/payments/user-package/${emailId}`
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static fetchPlansAdmin = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    privacy_type?: boolean,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        privacy_type?: string | null;
        type?: string;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search_key = searchKey;
      }

      if (privacy_type !== null) {
        params.is_enterprise = privacy_type;
      }

      if (userType) {
        params.type = userType;
      }
      const response = await apiClient.get("/api/admin/packages", { params });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static fetchAccounts = async (searchQuery?: string) => {
    try {
      const response = await apiClient.get("/api/admin/users");
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static invoiceDownoad = async (paymentId?: string) => {
    try {
      const response = await apiClient.get(
        `/api/payments/invoice/${paymentId}`
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static fetchSubscriberlList = async (
    id: any,
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search_key?: string | null;
        statusType?: string;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search_key = searchKey;
      }

      if (statusType) {
        params.purchase_type = statusType;
      }

      const response = await apiClient.get(`/api/channels/${id}/subscribers`, {
        params,
      });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static fetchAccountslList = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    privacy_type?: string | null,
    userType?: string,
    sort_by?: string | null,
    order_by?: string | null
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        privacy_type?: string | null;
        type?: string;
        sort_by?: string | null;
        order_by?: string | null;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (privacy_type !== null) {
        params.package_id = privacy_type;
      }

      if (userType) {
        params.type = userType;
      }

      if (sort_by) {
        params.sort_by = sort_by;
      }

      if (order_by) {
        params.order_by = order_by;
      }

      const response = await apiClient.get("/api/admin/users", { params });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static creatorSubscriptionHistory = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        statusType?: string | null;
        type?: string;
      } = {};

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (statusType !== null) {
        params.type = statusType;
      }

      if (userType) {
        params.type = userType;
      }

      const response = await apiClient.get(
        "/api/payments/subscription-history",
        { params }
      );

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static creatorPaymentHistory = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        statusType?: string | null;
        type?: string;
      } = { page, limit };

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (statusType !== null) {
        params.type = statusType;
      }

      if (userType) {
        params.type = userType;
      }

      const response = await apiClient.get("/api/payments/creator-payments", {
        params,
      });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static PaymentTransactionHistory = async (
    id: any,
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        statusType?: string | null;
        type?: string;
      } = { page, limit };

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (statusType !== null) {
        params.type = statusType;
      }

      if (userType) {
        params.type = userType;
      }

      const response = await apiClient.get(
        `/api/payments/payouts/${id}/transactions`,
        {
          params,
        }
      );

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static PaymentHistory = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        statusType?: string | null;
        type?: string;
      } = { page, limit };

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (statusType !== null) {
        params.type = statusType;
      }

      if (userType) {
        params.type = userType;
      }

      const response = await apiClient.get("/api/payments/payouts/history", {
        params,
      });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static watcherPaymentHistory = async (
    page: number = 1,
    limit: number = 10,
    searchKey?: string | null,
    statusType?: string | null,
    userType?: string
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        statusType?: string | null;
        type?: string;
      } = {};

      if (searchKey !== null) {
        params.search = searchKey;
      }

      if (statusType !== null) {
        params.type = statusType;
      }

      if (userType) {
        params.type = userType;
      }

      const response = await apiClient.get("/api/payments/watcher-payments", {
        params,
      });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static fetchAdminChannelList = async (
    page: number,
    limit: number = 10,
    searchKey?: string | null,
    privacy_type?: string | null,
    creator_id?: any
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search?: string | null;
        privacy_type?: string | null;
        creator_id?: any;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search_key = searchKey;
      }

      if (privacy_type !== null) {
        params.privacy_type = privacy_type?.toLowerCase();
      }
      if (creator_id !== null) {
        params.creator_id = creator_id;
      }
      const response = await apiClient.get("/api/admin/channels", { params });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static fetchCreatorDetails = async (id: number = 1) => {
    try {
      // Define params with just the `id`
      const params = {
        id,
      };

      // Send the GET request with the params
      const response = await apiClient.get(`/api/admin/creator-profile/${id}`);

      // Return the response data
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static fetchWatcherDetails = async (id: number = 1) => {
    try {
      // Define params with just the `id`
      const params = {
        id,
      };

      // Send the GET request with the params
      const response = await apiClient.get(`/api/admin/watcher-profile/${id}`);

      // Return the response data
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static fetchWatcherDetailsChannels = async ({
    id = 1,
    page = 1,
    limit = 10,
    search_key = "",
  } = {}) => {
    try {
      const params = new URLSearchParams({
        id,
        page: page.toString(),
        limit: limit.toString(),
      });

      // Include search_key if it's provided
      if (search_key) {
        params.append("search_key", search_key);
      }

      const response = await apiClient.get(
        `/api/admin/watcher-channels/${id}?${params.toString()}`
      );

      return { status: true, data: response.data.data.channels }; // Returning only `channels`
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static fetchWatcherDetailsVideos = async ({
    id = 1,
    page = 1,
    limit = 10,
    search_key = "",
  } = {}) => {
    try {
      const params = new URLSearchParams({
        id,
        page: page.toString(),
        limit: limit.toString(),
      });

      // Include search_key if it's provided
      if (search_key) {
        params.append("search_key", search_key);
      }

      const response = await apiClient.get(
        `/api/admin/watcher-videos/${id}?${params.toString()}`
      );

      return { status: true, data: response.data.data }; // Returning only `channels`
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static setupStripe = async (stripePriceId) => {
    try {
      const response = await apiClient.get(
        `/api/payments/creator/setup?priceId=${stripePriceId}`
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getUploadMinutes = async (user_id) => {
    try {
      const response = await apiClient.get(
        `/api/mux/get-user-minutes-data?user_id=${user_id}`
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static subscription = async (stripePriceId, couponCode = null) => {
    try {
      const payload = { ...stripePriceId };
      if (couponCode) {
        payload.coupon_code = couponCode;
      }
      const response = await apiClient.post(
        `/api/payments/subscriptions`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static liveVideoUpstream = async (payload) => {
    try {
      const response = await apiClient.post(
        `/api/videos/live-stream`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createEnterprisePlan = async (payload) => {
    try {
      const response = await apiClient.post(`/api/admin/package`, payload);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static updateEnterprisePlan = async (id, payload) => {
    try {
      const response = await apiClient.put(`/api/admin/package/${id}`, payload);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static assignPlan = async (payload) => {
    try {
      const response = await apiClient.post(
        `/api/admin/package/assign-users`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static removeUserFromPlan = async (payload) => {
    try {
      const response = await apiClient.post(
        `/api/admin/package/remove-user`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };
  static upgradeSubscription = async (stripePriceId) => {
    try {
      const response = await apiClient.put(
        `/api/payments/subscriptions/upgrade`,
        stripePriceId
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static updateStrpeDetails = async (payload?: any) => {
    try {
      const response = await apiClient.post(
        `/api/payments/subscriptions/payment-method`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static submitContactUsForm = async (payload?: any) => {
    try {
      const response = await apiPublic.post(
        `/api/public/submitContactForm`,
        payload
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static submitEnterprisePlanForm = async (payload?: any) => {
    try {
      const response = await apiPublic.post(
        `/api/public/submitEnterpisePlanForm`,
        payload
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCardDetails = async () => {
    try {
      const response = await apiClient.get(
        `/api/payments/subscriptions/payment-method`
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static fcmMessage = async (stripePriceId) => {
    try {
      const response = await apiClient.post(
        `/api/users/user-fcm-token`,
        stripePriceId
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static channelSubscription = async (stripePriceId) => {
    try {
      const response = await apiClient.post(
        `/api/payments/purchase-channel/${stripePriceId}`,
        {}
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static uploadMinutesPurchase = async () => {
    try {
      const response = await apiClient.post(
        `/api/payments/purchase-minutes`,
        {}
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static videoPromotePurchase = async (stripePriceId, payload = {}) => {
    try {
      const response = await apiClient.post(
        `/api/payments/promote-video/${stripePriceId}`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static aiSuggestionForDisc = async (payload = {}) => {
    try {
      const response = await axios.post(
        `https://ai.ontrackagent.com/api/desc`,
        payload,
        {
          headers: {
            "Content-Type": "text/html",
          },
        }
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static aiSuggestionForBio = async (payload = {}) => {
    try {
      const response = await axios.post(
        `https://ai.ontrackagent.com/api/bio`,
        payload,
        {
          headers: {
            "Content-Type": "text/html",
          },
        }
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static VideoSubscription = async ({ payload }: any) => {
    try {
      const response = await apiClient.post(
        `/api/payments/purchase-video`,
        payload
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static updateUserProfile = async (profileData) => {
    try {
      const response = await apiClient.put("/api/users/update", profileData);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static requestEmailChangeOTP = async (newEmail: string) => {
    try {
      const response = await apiClient.post("/api/users/request-email-change", {
        new_email: newEmail,
      });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static verifyEmailChangeOTP = async (otp: string, newEmail: string) => {
    try {
      const response = await apiClient.post("/api/users/verify-email-change", {
        otp,
        new_email: newEmail,
      });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  // New API methods for email change token verification flow
  static verifyEmailChangeToken = async (token: string) => {
    try {
      const response = await apiClient.post("/api/EmailChange/verify-token", {
        token,
      });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static sendOTPToOldEmail = async (oldEmail: string) => {
    try {
      const response = await apiClient.post("/api/EmailChange/send-otp", {
        oldEmail,
      });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static verifyOTPFromOldEmail = async (oldEmail: string, otpCode: string) => {
    try {
      const response = await apiClient.post("/api/EmailChange/verify-otp", {
        oldEmail,
        otpCode,
      });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };
  static updateUserProfileAdmin = async (userId, profileData) => {
    try {
      const response = await apiClient.put(
        `/api/admin/user/${userId}`,
        profileData
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createChannel = async (channelData) => {
    try {
      const response = await apiClient.post("/api/channels", channelData);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error.response?.data };
    }
  };

  static updateChannel = async (id, channelData) => {
    try {
      const response = await apiClient.put(`/api/channels/${id}`, channelData);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.data?.response?.data };
    }
  };
  static updateChannelAdmin = async (id, channelData) => {
    try {
      const response = await apiClient.put(
        `/api/admin/channel/${id}`,
        channelData
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.data?.response?.data };
    }
  };
  static getChannelList = async (
    page: number = 1,
    limit: number = 10,
    searchKey: string | null = null,
    privacy_type: string | null = null
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search_key?: string | null;
        privacy_type?: string | null;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search_key = searchKey;
      }

      if (privacy_type !== null) {
        params.privacy_type = privacy_type;
      }

      const response = await apiClient.get("/api/channels/user-channels", {
        params,
      });

      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static getVideoList = async ({
    page,
    limit,
    search_key,
    statusKey,
    typeKey,
    channel_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type: string;
      channel_id: string;
    } = {
      page,
      limit,
      channel_id,
    };

    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiClient.get(`/api/videos/user-video`, {
        params,
      });
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static updateVideoDetails = async (
    data: any,
    id: string | number,
    creator_id?: any
  ) => {
    const params: {
      creator_id: string;
    } = {
      creator_id,
    };
    if (creator_id) {
      params.creator_id = creator_id;
    }
    try {
      const response = await apiClient.put(`/api/videos/${id}`, data, {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static createVideoDetails = async (data: any) => {
    try {
      const response = await apiClient.post(`/api/videos`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createPlayList = async (data: any) => {
    try {
      const response = await apiClient.post(`/api/videosSeries`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static sendNotificationLiveStream = async (streamKey:any) => {
    const params={
      streamKey:streamKey
    }
    try {
      const response = await apiClient.post(`/api/videos/sendNotificationForLive?streamKey=${streamKey}`,{});
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static validateCoupon = async (couponCode: string) => {
    try {
      const response = await apiClient.post(`/api/payments/validate-coupon`, { couponCode: couponCode });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error?.response?.data || error };
    }
  };
  static deletePlayList = async (id: any) => {
    try {
      const response = await apiClient.delete(`/api/videosSeries/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static updatePlayList = async (id, channelData) => {
    try {
      const response = await apiClient.put(
        `/api/videosSeries/${id}`,
        channelData
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.data?.response?.data };
    }
  };
  static updateTimeForLiveVideo = async (channelData) => {
    try {
      const response = await apiClient.put(
        `/api/videos/livestreams/update`,
        channelData
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.data?.response?.data };
    }
  };
  static getListSeries = async ({
    page,
    limit,
    search_key,
    statusKey,
    typeKey,
    channel_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type?: string;
      channel_id?: string;
    } = {
      page,
      limit,
      channel_id,
    };
    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiClient.get(
        `/api/videosSeries/group_videos_series`,
        { params }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getListSeriesList = async ({
    page,
    limit,
    search_key,
    statusKey,
    typeKey,
    channel_id,
    series_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type?: string;
      channel_id?: string;
      series_id?: any;
    } = {
      page,
      limit,
      channel_id,
      series_id,
    };
    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiClient.get(
        `/api/videosSeries/list_videos_series`,
        { params }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getListSeriesPublic = async ({
    page,
    limit,
    search_key,
    statusKey,
    typeKey,
    channel_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type?: string;
      channel_id?: string;
    } = {
      page,
      limit,
      channel_id,
    };
    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiPublic.get(
        `/api/videosSeries/group_videos_series`,
        { params }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getListSeriesListPublic = async ({
    page,
    limit = 100,
    search_key,
    statusKey,
    typeKey,
    channel_id,
    series_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type?: string;
      channel_id?: string;
      series_id?: any;
    } = {
      page,
      limit,
      channel_id,
      series_id,
    };
    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiPublic.get(
        `/api/videosSeries/list_videos_series`,
        { params }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getListSeriesListPublicByName = async ({
    page,
    limit = 100,
    search_key,
    statusKey,
    typeKey,
    channel_name,
    series_name,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      status?: string;
      access_type?: string;
      channel_name?: string;
      series_name?: any;
    } = {
      page,
      limit,
      channel_name,
      series_name,
    };
    if (search_key) {
      params.search_key = search_key;
    }
    if (statusKey) {
      params.status = statusKey;
    }
    if (typeKey) {
      params.access_type = typeKey;
    }
    try {
      const response = await apiPublic.get(
        `/api/videosSeries/list_videos_series-by-name`,
        { params }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getChannelDetailsById = async (id: string | number|any) => {
    try {
      const response = await apiPublic.get(`/api/channels/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getChannelDetailsByTitle = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/channels/by-name/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getChannelDetailsByIdForCreator = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/channels/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getChannelDetailsByTitleForCreator = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/channels/by-name/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCreatorDetailsById = async (id: string | number|any) => {

    try {
      const response = await apiPublic.get(`/api/users/creator-profile/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCreatorDetailsByName = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/users/creator-profile-by-name/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCreatorDetailsByIdPrivate = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/users/creator-profile/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCreatorDetailsByNamePrivate = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/users/creator-profile-by-name/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getCreatorChannelsById = async ({
    id,
    page,
    limit,
    search_key,
    privacy_type,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      privacy_type: string;
    } = {
      page,
      limit,
    };

    if (search_key) {
      params.search_key = search_key;
    }
    if (privacy_type) {
      params.privacy_type = privacy_type;
    }

    try {
      const response = await apiPublic.get(
        `/api/channels/creator-channels/${id}`,
        {
          params,
        }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getAllLiveStreams = async ({
    page,
    limit,
  }: any) => {
    const params: {
      page: number;
      limit: number;
    } = {
      page,
      limit,
    };
    try {
      const response = await apiClient.get(
        `/api/livestream/all-livestreams`,
        {
          params,
        }
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getVideoDetailsById = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/videos/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static getPublicVideoDetailsById = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/videos/get-public/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getLiveSTreamDetails = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/videos/livestreams/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPublicVideoDetailsByTitle = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/videos/get-public-by-title/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPublicVideoDetailsByIdPrivate = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/videos/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPublicVideoDetailsByTitlePrivate = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/videos/by-title/${id}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getRefreshStripeUrl = async () => {
    try {
      const response = await apiClient.get(`/api/payments/payments/refresh`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static managePayoutsUrl = async () => {
    try {
      const response = await apiClient.get(`/api/payments/creator/login`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getVideoUploadId = async (id?: string | number) => {
    try {
      const response = await apiClient.post(
        `/api/mux/create`,
        JSON.stringify({
          key: "value",
        })
      );
      return { status: true, data: response.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static getReviewsByChannelId = async (id: string | number) => {
    try {
      const response = await apiPublic.get(`/api/channels/${id}/reviews`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getReviewsByChannelPrivateId = async (id: string | number) => {
    try {
      const response = await apiClient.get(`/api/channels/${id}/reviews`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createReviewsForChannel = async (id: any, data: any) => {
    try {
      const response = await apiClient.post(
        `/api/channels/${id}/reviews`,
        data
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static hideReviewsForChannel = async (id: any, reviewID: any) => {
    const data = {
      reviewId: `${reviewID}`,
    };
    try {
      const response = await apiClient.put(
        `/api/channels/${id}/reviews/${reviewID}/hide`,
        data
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static showReviewsForChannel = async (id: any, reviewID: any) => {
    const data = {
      reviewId: `${reviewID}`,
    };
    try {
      const response = await apiClient.put(
        `/api/channels/${id}/reviews/${reviewID}/show`,
        data
      );
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static getCategoriesList = async (
    page: number = 1,
    limit: number = 50,
    searchKey: string | null = null,
    privacy_type: string | null = null
  ) => {
    try {
      const params: {
        page: number;
        limit: number;
        search_key?: string | null;
        privacy_type?: string | null;
      } = {
        page,
        limit,
      };

      if (searchKey !== null) {
        params.search_key = searchKey;
      }

      if (privacy_type !== null) {
        params.privacy_type = privacy_type;
      }

      const response = await apiPublic.get("/api/categories/list", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };

  static globalSearchResult = async (
    searchQuery: string,
    page: number,
    limit: number
  ) => {
    try {
      const response = await apiPublic.get(`/api/public/global-search`, {
        params: {
          search_key: searchQuery,
          page,
          limit,
        },
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error?.response?.data };
    }
  };
  static getPublicPromotedVideos = async ({
    page = 1,
    limit = 30,
    search_key = "",
    access_type = "",
    is_featured = null,
    channel_id = "",
    category_id = "",
    status = "published",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    access_type?: string;
    is_featured?: string | null;
    channel_id?: string;
    category_id?: string;
    status?: string;
  }) => {
    try {
      const params: {
        page?: number;
        limit?: number;
        search_key?: string;
        access_type?: string;
        is_featured?: string | null;
        channel_id?: string;
        category_id?: string;
        status?: "published";
      } = {
        status,
      };

      if (page) {
        params.page = page;
      }
      if (limit) {
        params.limit = limit;
      }
      if (search_key) {
        params.search_key = search_key;
      }
      if (access_type) {
        params.access_type = access_type;
      }
      if (is_featured) {
        params.is_featured = is_featured;
      }
      if (channel_id) {
        params.channel_id = channel_id;
      }
      if (category_id) {
        params.category_id = category_id;
      }

      const userData =
        typeof window !== "undefined" && localStorage.getItem("userInfo")
          ? JSON.parse(localStorage.getItem("userInfo") || "")
          : "";
      const response =
        userData?.account_type === undefined
          ? await apiPublic.get("/api/videos/get-promoted-videos", {
              params,
            })
          : await apiClient.get("/api/videos/get-promoted-videos", {
              params,
            });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPublicVideos = async ({
    page = 1,
    limit = 30,
    search_key = "",
    access_type = "",
    is_featured = null,
    channel_id = "",
    category_id = "",
    status = "published",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    access_type?: string;
    is_featured?: string | null;
    channel_id?: string;
    category_id?: string;
    status?: string;
  }) => {
    try {
      const params: {
        page?: number;
        limit?: number;
        search_key?: string;
        access_type?: string;
        is_featured?: string | null;
        channel_id?: string;
        category_id?: string;
        status?: "published";
      } = {
        status,
      };

      if (page) {
        params.page = page;
      }
      if (limit) {
        params.limit = limit;
      }
      if (search_key) {
        params.search_key = search_key;
      }
      if (access_type) {
        params.access_type = access_type;
      }
      if (is_featured) {
        params.is_featured = is_featured;
      }
      if (channel_id) {
        params.channel_id = channel_id;
      }
      if (category_id) {
        params.category_id = category_id;
      }

      const userData =
        typeof window !== "undefined" && localStorage.getItem("userInfo")
          ? JSON.parse(localStorage.getItem("userInfo") || "")
          : "";
      const response =
        userData?.account_type === undefined
          ? await apiPublic.get("/api/videos/get-public-videos", {
              params,
            })
          : await apiClient.get("/api/videos/get-public-videos", {
              params,
            });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getAdminVideos = async ({
    page = 1,
    limit = 30,
    search_key = "",
    access_type = "",
    channel_id = "",
    creator_id = "",
    status = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    access_type?: string;
    channel_id?: string;
    creator_id?: string;
    status?: string;
  }) => {
    try {
      const params: {
        page?: number;
        limit?: number;
        search_key?: string;
        access_type?: string;
        status?: string | null;
        channel_id?: string;
        creator_id?: string;
      } = {};

      if (page) {
        params.page = page;
      }
      if (limit) {
        params.limit = limit;
      }
      if (search_key) {
        params.search_key = search_key;
      }
      if (access_type) {
        params.access_type = access_type;
      }
      if (status) {
        params.status = status;
      }
      if (channel_id) {
        params.channel_id = channel_id;
      }
      if (creator_id) {
        params.creator_id = creator_id;
      }

      const response = await apiClient.get("/api/admin/video/user-video", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  // Other methods...

  static getCommentsByVideoId = async ({
    page,
    limit,
    search_key,
    replyPerPage,
    replyLimit,
    video_id,
    parent_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      replyPerPage?: number;
      replyLimit: number;
      video_id: string;
      parent_id: string;
    } = {
      page,
      limit,
      replyPerPage,
      replyLimit,
      video_id,
    };

    if (search_key) {
      params.search_key = search_key;
    }
    if (parent_id) {
      params.parent_id = parent_id;
    }

    try {
      const response = await apiPublic.get(`/api/comments/video-comments`, {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createCommentForVideo = async (data: any) => {
    try {
      const response = await apiClient.post(`/api/comments`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
static checkIsDeleted = async (data: any) => {
  const params={
    email:data
  }
    try {
      const response = await apiPublic.get(`/api/users/user-deactivated_check`, {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPopularChannels = async ({
    page = 1,
    limit = 20,
    search_key = "",
    privacy_type = "",
    category_id = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    privacy_type?: string;
    category_id?: string;
  } = {}) => {
    try {
      const params: { [key: string]: any } = {
        page,
        limit,
      };

      if (search_key) params.search_key = search_key;
      if (privacy_type) params.privacy_type = privacy_type;
      if (category_id) params.category_id = category_id;

      const response = await apiPublic.get("/api/channels/popular-channels", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static getCommentsByVideoId = async ({
    page,
    limit,
    search_key,
    replyPerPage,
    replyLimit,
    video_id,
    parent_id,
  }: any) => {
    const params: {
      page: number;
      limit: number;
      search_key?: string;
      replyPerPage?: number;
      replyLimit: number;
      video_id: string;
      parent_id: string;
    } = {
      page,
      limit,
      replyPerPage,
      replyLimit,
      video_id,
    };

    if (search_key) {
      params.search_key = search_key;
    }
    if (parent_id) {
      params.parent_id = parent_id;
    }

    try {
      const response = await apiPublic.get(`/api/comments/video-comments`, {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static setUpStripeAccount = async () => {
    try {
      const response = await apiClient.post(`/api/payments/creator/setup`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static setUpStripeAccountRefresh = async () => {
    try {
      const response = await apiClient.get(`/api/payments/payments/refresh`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createCommentForVideo = async (data: any) => {
    try {
      const response = await apiClient.post(`/api/comments`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static deleteVideo = async (videoId: number) => {
    try {
      const response = await apiClient.post("/api/data-transfer/video", { videoId });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static deleteChannel = async (channelId: number) => {
    try {
      const response = await apiClient.post("/api/data-transfer/channel", { channelId });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static deactivateUser = async (userId: number) => {
    try {
      const response = await apiClient.post("/api/data-transfer/", { userId });
      return { status: true, data: response.data.data };
    } catch (error) {
      return { status: false, data: error };
    }
  };

  static getCreatorList = async ({
    page = 1,
    limit = 10,
    search_key = "",
    category_id = "",
    is_video_uploaded
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    category_id?: string;
    is_video_uploaded?:any;
  } = {}) => {
    try {
      const params: {
        page?: number;
        limit?: number;
        search_key?: string;
        category_id?: string;
        is_video_uploaded?:any;
      } = {};

      if (page) params.page = page;
      if (is_video_uploaded) params.is_video_uploaded = is_video_uploaded;
      if (limit) params.limit = limit;
      if (search_key) params.search = search_key;
      if (category_id) params.category_id = category_id;

      const response = await apiPublic.get("/api/users/popular-creators", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };

  static getPurchasedChannels = async ({
    page = 1,
    limit = 20,
    search_key = "",
    privacy_type = "",
    category_id = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    privacy_type?: string;
    category_id?: string;
  } = {}) => {
    try {
      const params: { [key: string]: any } = {
        page,
        limit,
      };

      if (search_key) params.search_key = search_key;
      if (privacy_type) params.privacy_type = privacy_type;
      if (category_id) params.category_id = category_id;

      const response = await apiClient.get("/api/channels/purchased-channels", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPurchasedExclusiveVideos = async ({
    page = 1,
    limit = 20,
    search_key = "",
    channel_id = "",
    status = "",
    access_type = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    channel_id?: string;
    status?: string;
    access_type?: string;
  } = {}) => {
    try {
      const params: { [key: string]: any } = {
        page,
        limit,
      };

      if (search_key) params.search_key = search_key;
      if (channel_id) params.channel_id = channel_id;
      if (status) params.status = status;
      if (access_type) params.access_type = access_type;

      const response = await apiClient.get("/api/videos/purchased-videos", {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getAllPostPublic = async ({
    page = 1,
    limit = 20,
    search_key = "",
    category_id = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    category_id?: string;
  } = {}) => {
    try {
      const params: { [key: string]: any } = {
        page,
        limit,
      };

      if (search_key) params.search_key = search_key;
      if (category_id) params.category_id = category_id;
      const response = await apiPublic.get(`/api/blogs/public-user-blog`, {
        params,
      });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getAllPost = async ({
    page = 1,
    limit = 20,
    search_key = "",
    category_id = "",
  }: {
    page?: number;
    limit?: number;
    search_key?: string;
    category_id?: string;
  } = {}) => {
    try {
      const params: { [key: string]: any } = {
        page,
        limit,
      };

      if (search_key) params.search_key = search_key;
      if (category_id) params.category_id = category_id;
      const response = await apiClient.get(`/api/blogs/user-blog`, { params });
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static createNewBlog = async (data: any) => {
    try {
      const response = await apiClient.post(`/api/blogs`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static updateBlog = async (id: any, data: any) => {
    try {
      const response = await apiClient.put(`/api/blogs/${id}`, data);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPostById = async (blogId: any) => {
    try {
      const response = await apiPublic.get(`/api/blogs/${blogId}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
  static getPostByTitle = async (blogId: any) => {
    try {
      const response = await apiPublic.get(`/api/blogs/by-title/${blogId}`);
      return { status: true, data: response.data.data };
    } catch (error) {

      return { status: false, data: error };
    }
  };
}

export default Api;

export const fetchPresignedUrl = async (key: any) => {
  const response = await fetch(`${SERVER_URL}/api/storage/presigned-url`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ key }),
  });
  const data = await response.json();
  let url = data?.data?.presignedUrl;
  return url;
};
