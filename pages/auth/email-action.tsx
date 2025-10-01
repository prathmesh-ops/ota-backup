import { useEffect, useState } from "react";
import { useRouter } from "next/router";
import { auth } from "@/firebaseConfig";
import { applyActionCode, signOut } from "firebase/auth";
import Image from "next/image";
import Button from "@/components/Button";
import Loader from "@/components/common/Loader";

const EmailVerification = () => {
  const router = useRouter();
  const { mode, oobCode, continueUrl, lang } = router.query;
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(true); // Add loading state

  useEffect(() => {

    if (!router.isReady) return;


    if (mode && oobCode) {
      if (mode === "resetPassword") {
        router.push(`/auth/reset-password?oobCode=${oobCode}`);
      } else if (mode === "verifyEmail") {
        applyActionCode(auth, oobCode as string)
          .then(() => {
            setMessage("Email verified successfully!");
            if (continueUrl) {
              window.location.href = continueUrl as string;
            }
          })
          .catch((error) => {
            setMessage(
              "The email verification link is expired or invalid. Please request a new verification link to proceed."
            );
          })
          .finally(() => {
            setLoading(false); // Set loading to false after the check
          });
      }
    } else {
      setLoading(false); // Set loading to false if no mode or oobCode
    }
  }, [mode, oobCode, continueUrl, router]);

  if (loading) {
    return (
      <div>
        <Loader />
      </div>
    );
  }
  const handleRoute = async () => {
    const allKeys = Object.keys(localStorage);

    allKeys.forEach((key) => {
      if (key !== "account_type") {
        localStorage.removeItem(key);
      }
    });

    signOut(auth)
      .then(() => {
        router.push("/auth/login");
      })
      .catch((error) => {});
  };
  const handleRouteForSignUp = () => {
    router.push("/auth/verify-email");
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] font-sans">
      {/* Left Section */}
      <div className="flex-1 flex items-center justify-center bg-white">
        <div className="w-full max-w-md">
          <h1 className="text-2xl font-bold mb-4 text-gray-800">
            Email Verification
          </h1>
          <p className="text-gray-500 mb-8">{message}</p>
          {message.includes("successfully") ? (
            <Button type="button" onClick={() => handleRoute()}>
              Go to Login
            </Button>
          ) : (
            <Button type="button" onClick={() => handleRoute()}>
              Go to Login
            </Button>
          )}
        </div>
      </div>

      {/* Right Section */}
      <div className="flex-1 bg-gray-50 relative">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/images/auth-banner-watcher.png" // Replace with your image path
            alt="Visual for Email Verification"
            layout="fill"
            objectFit="cover"
            priority
          />
        </div>
      </div>
    </div>
  );
};

export default EmailVerification;
