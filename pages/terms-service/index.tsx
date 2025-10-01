import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import TermsOfService from "./termsOfService";
import Footer from "@/components/common/Footer";
import TermsOfServiceCreator from "./updatedTermsIfService";

const Terms = () => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);
  if (!mounted) return null;
  return (
    <>
      <div className="pattern-bg flex-1">
        <main className="h-full flex justify-center bg-transparent">
          <div className="w-full max-w-[1500px] p-4 sm:p-8 sm:pt-2 z-10 bg-white h-fit rounded-xl">
            {/* <TermsOfService /> */}
            <TermsOfServiceCreator/>
          </div>
        </main>
      </div>

      <Footer />
    </>
  );
};

export default Terms;
