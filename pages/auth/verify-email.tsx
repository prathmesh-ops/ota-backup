import { useState, useEffect, useRef } from "react";
import { getAuth, onAuthStateChanged, signOut } from "firebase/auth";
import { useRouter } from "next/router";
import Image from "next/image";
import { withPrivate, withPublic } from "@/utils/routeProtect";
import { useAuth } from "@/context/auth-context";
import axios from "axios";
import { auth } from "@/firebaseConfig";
import { Button } from "@/components/ui/button";
import { toast } from "react-toastify";
import Loader from "@/components/common/Loader";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";

function EmailVerification() {
  const { user, loading: LoadingAuth,reloadUser } = useAuth();
  const [emailSent, setEmailSent] = useState(false);
  const [isVerified, setIsVerified] = useState(false);
  const [accountType, setAccountType] = useState<string | null>(null);
  const [name, setName] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [loadingRedirections, setLoadingRedirections] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const [clearLoading, setclearLoading] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0); // New state for remaining time
  const router = useRouter();
  const { callbackUrl } = router.query;
  const [userInfo, setUser] = useState(null);
  let emailVerificationInProgress = false;

  const handleResendVerification = (user: any, accountType: any, name: any) => {
    if (emailVerificationInProgress || user.emailVerified) return;

    emailVerificationInProgress = true; // Prevent multiple executions
    setLoading(true);

    axios
      .post(process.env.NEXT_PUBLIC_CLOUD_FUNCTIONS_URL!, {
        email: user.email,
        type: "verification",
        account_type: accountType || ACCOUNT_TYPE?.CREATOR,
        user_name: name || user.displayName || user.email?.split("@")[0],
      })
      .then(() => {
        toast.success(`A verification email has been sent to ${user.email}.`, {
          position: "top-center",
          autoClose: 5000, // Auto close after 5 seconds
          style: { width: "350px" }, // Set custom width
        });

        setEmailSent(true);
        const now = new Date();
        const timestamp = now.getTime();
        localStorage.setItem(
          "emailVerificationTimestamp",
          timestamp.toString()
        ); // Store the timestamp
        setRemainingTime(60); // Set the timer to 60 seconds
      })
      .catch((error) => {
        toast.error(`Error sending verification email`, {
          position: "top-center",
        });

      })
      .finally(() => {
        setLoading(false);
        emailVerificationInProgress = false; // Reset flag
      });
  };

  useEffect(() => {
    const storedTimestamp = localStorage.getItem("emailVerificationTimestamp");
    if (storedTimestamp) {
      const now = new Date().getTime();
      const elapsedTime = now - parseInt(storedTimestamp, 10);
      const remaining = 60000 - elapsedTime; // 60 seconds in milliseconds
      if (remaining > 0) {
        setRemainingTime(Math.ceil(remaining / 1000));
      } else {
        localStorage.removeItem("emailVerificationTimestamp");
      }
    }

    if (remainingTime > 0) {
      const timer = setTimeout(() => {
        setRemainingTime((prevTime) => {
          const newTime = prevTime - 1;
          if (newTime <= 0) {
            localStorage.removeItem("emailVerificationTimestamp");
          }
          return newTime;
        });
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [remainingTime]);

  const handleRedirection = () => {
    setLoadingRedirections(() => true);

    if (user) {
      const allKeys = Object.keys(localStorage);

      allKeys.forEach((key) => {
        if (key !== "account_type" && key !== "emailVerificationTimestamp") {
          localStorage.removeItem(key);
        }
      });

      // signOut(auth)
      //   .then(() => {
      //     router.push("/auth/login");
      //   })
      //   .catch((error) => {

      //   });
      // localStorage.removeItem("emailVerificationTimestamp");
      if (window !== undefined) {
        router
          .push(
            callbackUrl
              ? `/auth/login?callbackUrl=${encodeURIComponent(
                  callbackUrl as string
                )}`
              : "/auth/login"
          )
          .then(() => {
            reloadUser()
          });
      }
    } else {
      setLoadingRedirections(false);
      router.push(
        callbackUrl
          ? `/?callbackUrl=${encodeURIComponent(callbackUrl as string)}`
          : "/"
      );
    }
  };

  useEffect(() => {
    const storedAccountType = localStorage.getItem("account_type");
    const storedName = localStorage.getItem("signupName");

    if (storedAccountType) {
      setAccountType(storedAccountType);
    }
    if (storedName) {
      setName(storedName);
    }

    if (user && user.emailVerified) {
      setIsVerified(true);
      router.push("/");
    }
    if (user && !user.emailVerified) {
      // Check if there is remaining time before calling the function
      const storedTimestamp = localStorage.getItem(
        "emailVerificationTimestamp"
      );
      if (!storedTimestamp) {
        handleResendVerification(
          user,
          storedAccountType || undefined,
          storedName || undefined
        );
      }
    }
  }, []);

  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible" && user) {
        setIsVerified(user.emailVerified);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, []);

  if (loadingRedirections) {
    return (
      <>
        <Loader />
      </>
    );
  }

  return (
    <div className="flex h-screen font-sans">
      {/* Left Section */}
      <div className="flex-1 flex items-center justify-center bg-white px-5">
        <div className="w-full max-w-md">
          <p
            onClick={handleRedirection}
            className="text-[15px] text-gray-600 mb-6 cursor-pointer"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="40"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="lucide lucide-move-left"
            >
              <path d="M6 8L2 12L6 16" />
              <path d="M2 12H22" />
            </svg>
          </p>
          <h1 className="text-2xl font-bold text-gray-800">
            Verify Your Email
          </h1>

          {isVerified ? (
            <div>
              <p className="text-green-500 my-2 ">
                Your email has been verified! You can now proceed.
              </p>
              <Button
                type="button"
                onClick={handleRedirection}
                className="w-full"
              >
                Go to Login
              </Button>
            </div>
          ) : (
            <div>
              {user && !user.emailVerified && (
                <div>
                  <p className="text-gray-500 my-3 mb-6">
                    Please verify your email address to continue.
                  </p>
                  <Button
                    type="submit"
                    disabled={loading || remainingTime > 0}
                    className={`w-full ${
                      loading || remainingTime > 0 ? "cursor-not-allowed" : ""
                    }`}
                    onClick={() => {
                      // Check if there is remaining time before calling the function
                      const storedTimestamp = localStorage.getItem(
                        "emailVerificationTimestamp"
                      );
                      if (!storedTimestamp) {
                        handleResendVerification(
                          user,
                          accountType || undefined,
                          name || undefined
                        );
                      }
                    }}
                  >
                    {loading
                      ? "Sending..."
                      : remainingTime > 0
                      ? `You can resend the verification email in ${remainingTime}s`
                      : "Resend Verification Email"}
                  </Button>
                </div>
              )}
              {!user && !LoadingAuth && (
                <Button
                  type="button"
                  onClick={handleRedirection}
                  className="w-full mt-3"
                >
                  Go to DashBoard
                </Button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Right Section */}
      <div className="flex-1 sm:flex hidden bg-gray-50 relative">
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
}

export default withPrivate(EmailVerification);
