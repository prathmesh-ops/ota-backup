export const PAYMENT_PACKAGES="/api/payments/packages";

export const ACCOUNT_TYPE={
    CREATOR:"creator",
    WATCHER:"watcher",
    ADMIN:"admin"
}
export const getAccountType = (): string => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("account_type") || "";
    }
    return "";
  };
  export const getAccountInfo = (): string => {
    if (typeof window !== "undefined" && localStorage.getItem("userInfo")) {
      return  JSON.parse(localStorage.getItem("userInfo") || "");
    }
    return "";
  };
  