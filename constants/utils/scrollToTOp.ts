// utils/scrollToTop.tsx or constants/utils/scrollToTop.tsx

import { useEffect } from "react";
import { useRouter } from "next/router";

const ScrollToTopOnRouteChange = () => {
  const router = useRouter();

  useEffect(() => {
    const handleRouteChange = () => {
     typeof window!=="undefined" && window.scrollTo({ top: 0, behavior: "smooth" });
    };

    router.events.on("routeChangeComplete", handleRouteChange);

    return () => {
      router.events.off("routeChangeComplete", handleRouteChange);
    };
  }, [router]);

  return null;
};

export default ScrollToTopOnRouteChange;
