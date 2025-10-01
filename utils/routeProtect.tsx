import Loader from "@/components/common/Loader";
import { useAuth } from "@/context/auth-context";
import { signOut } from "firebase/auth";
import { useRouter } from "next/router";
import { ReactElement, ReactNode } from "react";
import { auth } from "../firebaseConfig";
import SeoHead from "@/constants/utils/seoSignup";

type Props = {
  children: ReactNode;
};
const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

// Protect pages accessible only when not authenticated (e.g., login, signup)
export const withPublic = (Component: () => ReactElement) => {
  return function WithPublic(props: any) {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { callbackUrl, campaign } = router.query;

    if (loading)
      return (
        <>
          {" "}
          <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
          <Loader />
        </>
      );
    // change here we can comment out
    if (user && user.emailVerified) {
      if (router.pathname.includes("/auth/login")) {
        router.push(
          callbackUrl ? decodeURIComponent(callbackUrl as string) : "/"
        );
        return (
          <>
            <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
            <Loader />
          </>
        );
      }
    }

    if (user && !user.emailVerified) {
      // Allow navigation to login page explicitly

      if (router.pathname === "/auth/login" || router.pathname === "/") {
        if (router.pathname === "/") {
          // Sign out the user if they are not verified and the path is "/"
          localStorage.clear();
          signOut(auth)
            .then(() => {
              router.push("/");
            })
            .catch((error) => {});
          return (
            <>
              <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
              <Loader />
            </>
          );
        }
        return (
          <>
            <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
            <Component {...props} />
          </>
        );
      }
      // Redirect all other pages to verify-email

      if (router.pathname !== "/auth/verify-email") {
        router.push(
          callbackUrl
            ? `/auth/verify-email?callbackUrl=${encodeURIComponent(
                callbackUrl as string
              )}`
            : "/auth/verify-email"
        );
        return (
          <>
            <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
            <Loader />
          </>
        );
      }
    }

    // Redirect if user is logged in
    // if (user) {
    //     router.push('/video-creator-dashboard');

    //     return null;
    // }

    return (
      <>
        <SeoHead baseUrl={BaseUrl} campaignId={campaign} />
        <Component {...props} />
      </>
    );
  };
};

// Protect pages accessible only when authenticated
export const withPrivate = <P extends object>(
  Component: React.ComponentType<P>
) => {
  return function WithPrivate(props: P): ReactElement {
    const { user, loading } = useAuth();
    const router = useRouter();
    const { callbackUrl } = router.query;

    if (loading)
      return (
        <div>
          <Loader />
        </div>
      );

    if (!user) {
      router.push("/");
      return <Loader />;
    }

    if (!user.emailVerified) {
      // Allow navigation to login page explicitly
      if (router.pathname === "/auth/login" || router.pathname === "/") {
        return <Component {...props} />;
      }

      // Redirect all other pages to verify-email
      if (router.pathname !== "/auth/verify-email") {
        router.push(
          callbackUrl
            ? `/auth/verify-email?callbackUrl=${encodeURIComponent(
                callbackUrl as string
              )}`
            : "/auth/verify-email"
        );
        return (
          <div>
            <Loader />
          </div>
        );
      }
    }

    // Pass props down to the wrapped component
    return <Component {...props} />;
  };
};
