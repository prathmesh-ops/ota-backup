import { useEffect, useState, useMemo } from "react";
import { useRouter } from "next/router";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import ScrollToTopOnRouteChange from "@/constants/utils/scrollToTOp";

interface RouteGuardProps {
  children: React.ReactNode;
}

const authRoutes = [
  "/auth/login",
  "/admin/login",
  "/auth/signup",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/email-action",
  "/verify-email",
];

const publicRoutes = [
  "/",
  "/auth/login",
  "/admin/login",
  "/auth/signup",
  "/view_more",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/email-action",
  "/verify-email",
  "/auth/verify-email",
  /^\/channel\/[^/]+$/,
  /^\/creator\/[^/]+$/,
  /^\/creator\/[^/]+\/channel\/[^/]+$/,
  /^\/creator\/[^/]+\/channel\/[^/]+\/video\/[^/]+$/,
  /^\/video\/[^/]+$/,
  /^\/channel\/[^/]+\/video\/[^/]+$/,
  /^\/channel\/[^/]+\/live-video-stream\/[^/]+$/,
  "/search_result",
  "/payments/success",
  /^\/channel\/[^/]+\/playlist\/[^/]+$/,
  "/channel/[id]/playlist/[playListId]",
  "/faq",
  "/terms-service",
  "/live-streams",
  "/privacy",
  "/find-trainer",
  "/about-us",
  "/contact-us",
  "/blogs",
  "/blogs/new",
  "/blogs/[id]",
  "/blogs/edit/[id]",
  "/pricing",
  "/auth/verify-email-change"
];

const watcherRoutes = [
  "/watcher-profile",
  "/verify-email",
  "/auth/verify-email",
  /^\/payments\/channel\/[^/]+\/\d+$/,
  /^\/payments\/video\/[^/]+\/\d+$/,
  "/payments/video/[slug]/[id]",
  "/payments/channel/[slug]/[id]",
  "/terms-conditions",
  "/faq/watcher",
  "/",
  "/auth/login",
  "/auth/signup",
  "/view_more",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/email-action",
  "/verify-email",
  "/auth/verify-email",
  /^\/channel\/[^/]+$/,
  /^\/creator\/[^/]+$/,
  /^\/creator\/[^/]+\/channel\/[^/]+$/,
  /^\/creator\/[^/]+\/channel\/[^/]+\/video\/[^/]+$/,
  /^\/channel\/[^/]+\/live-video-stream\/[^/]+$/,
  /^\/video\/[^/]+$/,
  /^\/channel\/[^/]+\/video\/[^/]+$/,
  "/search_result",
  "/payments/success",
  "/my_library",
  /^\/channel\/[^/]+\/playlist\/[^/]+$/,
  "/channel/[id]/playlist/[playListId]",
  "/find-trainer",
  "/faq",
  "/terms-service",
  "/privacy",
  "/about-us",
  "/contact-us",
  "/pricing",
  "/blogs",
  "/blogs/new",
  "/blogs/[id]",
  "/blogs/edit/[id]",
  "/pricing",
  "/live-streams",
  "/live-video-stream/[slug]",
  "/auth/verify-email-change"
];

const adminRoutes = [
  "/admin/accounts",
  "/channel",
  "/admin/login",
  "/admin/channel",
  "/plans",
  /^\/admin\/channel\/[^/]+$/,
  /^\/admin\/video\/[^/]+$/,
  /^\/admin\/channel\/[^/]+\/video\/[^/]+$/,
  /^\/admin\/channel\/[^/]+\/playlist\/[^/]+$/,
  /^\/admin\/creator-details\/[^/]+$/,
  /^\/admin\/watcher-details\/[^/]+$/,
  /^\/admin\/creator-details\/[^/]+\/channels$/,
  /^\/admin\/creator-details\/[^/]+\/channels\/[^/]+$/,
  /^\/admin\/creator-details\/[^/]+\/channels\/[^/]+\/video\/[^/]+$/,
  /^\/admin\/creator-details\/[^/]+\/channels\/[^/]+\/playlist\/[^/]+$/,
  "/blogs",
  "/blogs/new",
  "/blogs/[id]",
  "/blogs/edit/[id]",
  "/pricing",
];

const creatorRoutes = [
  "/auth/login",
  "/admin/login",
  "/auth/signup",
  "/view_more",
  "/auth/verify-email",
  "/auth/forgot-password",
  "/auth/reset-password",
  "/auth/email-action",
  "/verify-email",
  "/video-creator-dashboard",
  "/channel",
  "/update-profile",
  "/profile",
  "/auth/verify-email",
  /^\/channel\/[^/]+$/,
  "/terms-conditions",
  /^\/channel\/[^/]+\/video\/[^/]+$/,
  /^\/channel\/[^/]+\/live-video\/[^/]+$/,
  /^\/channel\/[^/]+\/live-video-stream\/[^/]+$/,
  "/faq/creator",
  "/payments/[slug]/[id]",
  "/payments/complete-payment/[slug]/[id]",
  /^\/payments\/(?:[a-zA-Z0-9%]+(?:%20[a-zA-Z0-9%]+)*)\/\d+$/,
  "/payments/video/[slug]/[id]",
  "/payments/channel/[slug]/[id]",
  "/payments/success",
  /^\/channel\/[^/]+\/playlist\/[^/]+$/,
  "/payments/update-payments",
  /^\/payments\/upload-minutes(?:\?channel_id=[^&]+)?$/,
  "/blogs",
  "/blogs/new",
  "/blogs/[id]",
  "/blogs/edit/[id]",
  "/pricing",
  "/payouts/[id]",
  "/contact-us",
  "/payments/upgrade/[slug]/[id]",
  "/payments/enterprise/[slug]/[id]",
  "/help-desk",
  "/help-desk/video/[slug]",
  "/auth/verify-email-change"
];

const isRouteAccessible = (
  routes: (string | RegExp)[],
  pathname: string,
  userData: any
) => {
  // If user is not logged in, allow certain auth routes directly
  if (
    (!userData && pathname.includes("/auth/signup")) ||
    pathname.includes("/auth/login") ||
    pathname.includes("/auth/email-action")
  ) {
    return true;
  }

  // Default route match check
  return routes.some((route) =>
    typeof route === "string" ? route === pathname : route.test(pathname)
  );
};

const RouteGuard: React.FC<RouteGuardProps> = ({ children }) => {
  const router = useRouter();
  const { pathname } = router;

  // Read localStorage synchronously before render
  const getStoredUserType = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("account_type") || null;
    }
    return null; // Fallback to 'watcher'
  };

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";

  const [isRouting, setIsRouting] = useState(true);

  const storedUserType = getStoredUserType();

  const allowedRoutes = useMemo(() => {
    let routes = publicRoutes;

    if (storedUserType === ACCOUNT_TYPE?.WATCHER) routes = watcherRoutes;
    else if (storedUserType === ACCOUNT_TYPE?.CREATOR) routes = creatorRoutes;
    else if (storedUserType === ACCOUNT_TYPE?.ADMIN) routes = adminRoutes;

    // If user is logged in, filter out auth-related routes
    if (userData) {
      routes = routes.filter((route: any) => {
        return !authRoutes.includes(route);
      });
    }

    return routes;
  }, [storedUserType, userData]);

  useEffect(() => {
    // Force redirect based on storedUserType, regardless of current route
    if (storedUserType) {
      // If user has a specific account type, enforce appropriate landing page
      if (!isRouteAccessible(allowedRoutes, pathname, userData)) {
        let redirectTo = "/";

        if (storedUserType === ACCOUNT_TYPE?.CREATOR && userData) {
          redirectTo = "/video-creator-dashboard";
        } else if (storedUserType === ACCOUNT_TYPE?.ADMIN) {
          redirectTo = "/admin/accounts";
        } else if (storedUserType === ACCOUNT_TYPE?.WATCHER && userData) {
          redirectTo = "/";
        }

        router.push(redirectTo);
        return;
      }
    } else if (
      storedUserType === null &&
      isRouteAccessible(publicRoutes, pathname, userData)
    ) {
      const targetPath = router.asPath.includes("?")
        ? router.asPath
        : router.pathname;
      router.push(targetPath);
      return;
    }

    // Check if there's an intended redirect from login
    const intendedRedirect =
      typeof window !== "undefined"
        ? localStorage.getItem("intendedRedirect")
        : null;
    // If we're already on the intended redirect page, clear it
    if (intendedRedirect && router.asPath === intendedRedirect) {
      localStorage.removeItem("intendedRedirect");
      setIsRouting(false);
      return;
    }

    // If we have an intended redirect and we're on a different page, go there
    if (intendedRedirect && pathname !== intendedRedirect) {
      // Check if the intended redirect is accessible with current storedUserType
      if (isRouteAccessible(allowedRoutes, intendedRedirect, userData)) {
        router.push(intendedRedirect);
        return;
      } else {
        console.warn(
          "RouteGuard - Intended redirect is not accessible, clearing it",
          {
            intendedRedirect,
            storedUserType,
          }
        );
        localStorage.removeItem("intendedRedirect");
      }
    }

    // Normal route access check
    if (isRouteAccessible(allowedRoutes, pathname, userData)) {
      setIsRouting(false);
    } else {
      // Determine where to redirect based on storedUserType
      let redirectTo = "/";

      if (storedUserType === ACCOUNT_TYPE?.CREATOR && userData) {
        redirectTo = "/video-creator-dashboard";
      } else if (storedUserType === ACCOUNT_TYPE?.ADMIN) {
        redirectTo = "/admin/accounts";
      } else if (storedUserType === ACCOUNT_TYPE?.CREATOR && !userData) {
        // Clear account type if creator has no data
        localStorage.removeItem("account_type");
      }

      router.push(redirectTo);
    }
  }, [pathname, allowedRoutes, storedUserType, userData]);

  return (
    <>
      <ScrollToTopOnRouteChange />
      {children}
    </>
  );
};

export default RouteGuard;
