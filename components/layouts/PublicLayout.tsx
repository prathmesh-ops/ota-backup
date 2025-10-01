import { ReactNode } from "react";
import Footer from "../Footer";
import PublicNav from "../PublicNav";
import BreadCrumb from "../custom/BreadCrumb";
import { useRouter } from "next/router";
import { useAuth } from "@/context/auth-context";
import Loader from "../common/Loader";
import AdminNav from "../AdminNav";
import { useGlobal } from "@/context/gloabl-context";

interface LayoutProps {
  children: ReactNode;
  modal: ReactNode; // Add modal as a prop
  handleOpenModal?: (content: ReactNode) => void;
  handleCloseModal: () => void;
}
export default function PublicLayout({
  children,
  modal,
  handleOpenModal,
  handleCloseModal,
}: LayoutProps) {
  const router = useRouter();
  const { loading } = useAuth();
  const { accountTypeLoading } = useGlobal();

  // if (loading || accountTypeLoading ) {
  //   return <div><Loader /></div>;
  // }
  const isPublicPage = (pathname:any) => {
    const publicPaths = [
      "/",
      "/find-trainer",
      "/faq",
      "/privacy",
      "/terms-service",
      "/live-videos",
      "/about-us",
      "/contact-us",
      "/pricing",
      "/blogs",
    ];
    return publicPaths.includes(pathname);
  };
  
  if (isPublicPage(router.pathname)) {
    return (
      <div className="flex flex-col  h-screen relative overflow-y-auto">
        <PublicNav
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />

        <main className="mx-auto max-w-full flex-1  w-full">{children}</main>

        <Footer />
        {modal}
      </div>
    );
  } else {
    return (
      <div className="flex flex-col  h-screen relative">
        <PublicNav
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
      { router.pathname !=="/admin/login" && <BreadCrumb className="bg-black shadow-md text-white z-11" />}

        <div className="pattern-bg flex-1 pt-2">
          <main className="h-full flex justify-center bg-transparent">
            <div className="w-full max-w-[1500px] mx-auto p-4 sm:p-8 sm:pt-2 bg-transparent z-10  h-fit">
              {children}
            </div>
          </main>
        </div>
        <Footer />
        {modal}
      </div>
    );
  }
}
