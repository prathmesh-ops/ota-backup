import { ReactNode } from "react";
import Nav from "../Nav";
import { useAuth } from "@/context/auth-context";
import BreadCrumb from "../custom/BreadCrumb";
import Loader from "../common/Loader";
import { useRouter } from "next/router";

interface LayoutProps {
  children: ReactNode;
  modal: ReactNode; // Add modal as a prop
}

const VCDashBoardLayout = ({ children, modal }: LayoutProps) => {
  const { user, loading: authLoading, userInfo } = useAuth();
  const router = useRouter();

  // if(authLoading){
  //   return <div><Loader/></div>;
  // }
  const marignAdd = [
    "/video-creator-dashboard",
    "/profile",
    "/terms-conditions",
    "/faq/creator",
    "/update-profile",
    "/blogs",
  ];
  const widthSize = ["/blogs/[id]", , "/blogs"];
  return (
    <div className="flex flex-col  h-screen relative overflow-y-auto">
      <Nav /> {/* Add z-index to Nav */}
      {router.pathname !== "/video-creator-dashboard" &&
        router.pathname !== "/blogs" && (
          <BreadCrumb className="bg-black shadow-md text-white z-11 " />
        )}
      <div
        className={`pattern-bg flex-1  ${
          marignAdd.includes(router.pathname) ? " " : " pt-2"
        } `}
      >
        <main className="h-full flex justify-center w-full bg-transparent">
          <div
            className={`w-full ${
              widthSize.includes(router.pathname)
                ? "max-w-full mx-0 !p-0"
                : "max-w-7xl mx-auto"
            }  p-4 sm:p-8 sm:pt-2 bg-transparent z-10  h-fit`}
          >
            {children}
          </div>
        </main>
      </div>
      {modal}
    </div>
  );
};

export default VCDashBoardLayout;
