import { useAuth } from "@/context/auth-context";
import { ReactElement, ReactNode, useEffect, useState } from "react";
import Layout from "@/components/layouts/layout";
import PublicLayout from "@/components/layouts/PublicLayout";
import Modal from "@/components/model/Model";
import { useRouter } from "next/router";
import VCDashBoardLayout from "./layouts/VCDashBoardLayout";
import useUserData from "@/customHooks/useUserData";
import { useGlobal } from "@/context/gloabl-context";
import Loader from "./common/Loader";
import LoaderTwo from "./common/LoaderTwo";
import AdminLayout from "./layouts/AdminLayout";
import AdminBlankLayout from "./layouts/AdminBlankLav";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

interface LayoutWrapperProps {
  children: ReactNode;
  isModalOpen: boolean;
  modalContent: ReactNode | null;
  handleOpenModal: (content: ReactNode) => void;

  handleCloseModal: () => void;
}
interface UserData {
  id: number;
  uid: string;
  name: string;
  email: string;
  phone: string;
  company_name: string;
  company_website: string;
  onboarding_completed: boolean;
  account_type: string;
  deleted_at: string | null;
  created_at: string;
  updated_at: string;
  role_id: number;
  user_profile: {
    profile_picture: string;
    terms_accepted: boolean;
    bio: string;
    address: string;
    profile_completion: number;
  };
  user_social_links: {
    id: number;
    platform: string;
    url: string;
  }[];
}
const LayoutWrapper: React.FC<LayoutWrapperProps> = ({
  children,
  isModalOpen,
  modalContent,
  handleOpenModal,

  handleCloseModal,
}) => {
  const router = useRouter();
  const { user, userInfo, loading: authLoading } = useAuth();
  const { account_type, accountTypeLoading } = useGlobal();

  useEffect(() => {
    // Define paths restricted to creators

    // if (account_type === ACCOUNT_TYPE?.CREATOR) {
    //   if (creatorRestrictedPaths.some((path) => router.pathname.startsWith(path))) {
    //     router.push("/"); // Redirect to an unauthorized page
    //   }
    // }
    // if (account_type === ACCOUNT_TYPE?.ADMIN) {
    //   router.push("/admin/accounts");
    // }
  }, [router, account_type, user, accountTypeLoading]);
  if (accountTypeLoading) {
    return <Loader />;
  }


  const getLayout = () => {
    if (
      router.pathname.includes("/auth") ||
      router.pathname.includes("/payments")
    ) {
      return <Layout>{children}</Layout>;
    } else if (router.pathname.includes("/admin/login")) {
      return <AdminBlankLayout>{children}</AdminBlankLayout>;
    } 
    else {
      // if(router.pathname ==="/"){
      //   return(<PublicLayout
      //     modal={
      //       <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
      //         {modalContent}
      //       </Modal>
      //     }
      //     handleOpenModal={handleOpenModal}
      //     handleCloseModal={handleCloseModal}
      //   >
      //     {children}
      //   </PublicLayout>)
      // }
      // else{

      if (account_type && account_type === ACCOUNT_TYPE?.CREATOR) {
        return (
          <VCDashBoardLayout
            modal={
              <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
                {modalContent}
              </Modal>
            }
          >
            {children}
          </VCDashBoardLayout>
        );
      } else if (account_type && account_type === ACCOUNT_TYPE?.ADMIN) {
        return (
          <AdminLayout
            modal={
              <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
                {modalContent}
              </Modal>
            }
            handleOpenModal={handleOpenModal}
            handleCloseModal={handleCloseModal}
          >
            {children}
          </AdminLayout>
        );
      } else {
        return (
          <PublicLayout
            modal={
              <Modal isOpen={isModalOpen} onClose={handleCloseModal}>
                {modalContent}
              </Modal>
            }
            handleOpenModal={handleOpenModal}
            handleCloseModal={handleCloseModal}
          >
            {children}
          </PublicLayout>
        );
      }
    }
  };

  return getLayout();
};

export default LayoutWrapper;
