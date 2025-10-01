import { ReactNode } from "react";
import Footer from "../Footer";
import PublicNav from "../PublicNav";
import BreadCrumb from "../custom/BreadCrumb";
import { useRouter } from "next/router";
import { useAuth } from "@/context/auth-context";
import Loader from "../common/Loader";
import AdminNav from "../AdminNav";

interface LayoutProps {
  children: ReactNode;
  modal: ReactNode; // Add modal as a prop
  handleOpenModal?: (content: ReactNode) => void;
  handleCloseModal: () => void;
}
export default function AdminLayout({
  children,
  modal,
  handleOpenModal,
  handleCloseModal,
}: LayoutProps) {
  const router = useRouter();
    const { loading } = useAuth();
  
if(loading){
  return <div><Loader/></div>;
}
  if (router.pathname === "/") {
    return (
      <div className="flex flex-col  h-screen relative overflow-y-auto">
        <AdminNav
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
        <BreadCrumb className="bg-black shadow-md text-white z-11 mt-16" /> 

        <main className="mx-auto max-w-full flex-1 mt-12 ">{children}</main>

        <Footer />
        {modal}
      </div>
    );
  } else {
    return (
      <div className="flex flex-col  h-screen relative">
        <AdminNav
          handleOpenModal={handleOpenModal}
          handleCloseModal={handleCloseModal}
        />
        {  (router.pathname !=="/admin/accounts"&& router.pathname !=="/admin/login" && router.pathname !=="/admin/channel"&& router.pathname !=="/blogs") &&<BreadCrumb className="bg-black shadow-md text-white z-11" /> }

        <div className={`pattern-bg flex-1  ${router.pathname ==="/admin/accounts" || router.pathname ==="/admin/channel"||router.pathname ==="/blogs"  ?"pt-0" :"pt-0"}`}>
          <main className="h-full flex justify-center bg-transparent">
            <div className={`w-full  ${router.pathname !=="/blogs"&&router.pathname !=="/blogs/[id]"?"mx-auto max-w-[1500px] p-4 sm:p-8 sm:pt-2":"mx-0 max-w-full p-0"}  bg-transparent z-10  h-fit`}>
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
