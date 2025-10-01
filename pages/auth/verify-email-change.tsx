import { useState, useEffect } from "react";
import { useRouter } from "next/router";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "react-toastify";
import Loader from "@/components/common/Loader";
import Api from "@/services/ApiServices";
import { ArrowLeft, Mail, CheckCircle } from "lucide-react";

function VerifyEmailChange() {
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [remainingTime, setRemainingTime] = useState(0);
  const [isVerified, setIsVerified] = useState(false);
  const [tokenLoading, setTokenLoading] = useState(true);
  const router = useRouter();
  const { newEmail, currentEmail, token, old_email, old_emai } = router.query;

  // Handle both old_email and old_emai (typo in URL) for backward compatibility
  const oldEmailParam = old_email || old_emai;

  useEffect(() => {
    // Handle different flows based on URL parameters
    if (router.isReady) {
      // Debug: Log all query parameters
      
      
      
      
      

      if (token && oldEmailParam) {
        // New flow: verify token first
        
        verifyEmailChangeToken();
      } else if (newEmail && currentEmail) {
        // Old flow: direct OTP verification
        
        setTokenLoading(false);
        setRemainingTime(60);
      } else {
        // Missing required parameters
        
        router.push("/update-profile");
        return;
      }
    }
  }, [router.isReady, token, oldEmailParam, newEmail, currentEmail, router]);

  // Token verification function
  const verifyEmailChangeToken = async () => {
    setTokenLoading(true);
    try {
      const response = await Api.verifyEmailChangeToken(token as string);
      if (response.status) {
        // Send OTP to old email automatically
        await sendOTPToOldEmail();
        toast.success("Token verified! OTP sent to your old email address.");
      } else {
        toast.error("Invalid or expired token. Please request a new email change.");
        router.push("/update-profile");
      }
    } catch (error) {
      toast.error("Failed to verify token. Please try again.");
      router.push("/update-profile");
    } finally {
      setTokenLoading(false);
    }
  };

  // Send OTP to old email
  const sendOTPToOldEmail = async () => {
    try {
      const response = await Api.sendOTPToOldEmail(oldEmailParam as string);
      if (response.status) {
        setRemainingTime(60);
        return true;
      } else {
        toast.error("Failed to send OTP to old email.");
        return false;
      }
    } catch (error) {
      toast.error("Failed to send OTP to old email.");
      return false;
    }
  };

  useEffect(() => {
    // Timer countdown
    if (remainingTime > 0) {
      const timer = setTimeout(() => {
        setRemainingTime(remainingTime - 1);
      }, 1000);
      return () => clearTimeout(timer);
    }
  }, [remainingTime]);

  const handleVerifyOTP = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!otp.trim()) {
      toast.error("Please enter the OTP");
      return;
    }

    if (otp.length !== 6) {
      toast.error("OTP must be 6 digits");
      return;
    }

    setLoading(true);

    try {
      let response;

      if (token && oldEmailParam) {
        // New flow: verify OTP from old email
        response = await Api.verifyOTPFromOldEmail(oldEmailParam as string, otp);

        if (response.status) {
          setIsVerified(true);
          toast.success("OTP verified successfully!");

          // Redirect to reset password page after a short delay
          // setTimeout(() => {
          //   router.push("/auth/login");
          // }, 2000);
        } else {
          toast.error(response.data?.message || "Invalid or expired OTP. Please try again.");
        }
      } else {
        // Old flow: verify email change OTP
        response = await Api.verifyEmailChangeOTP(otp, newEmail as string);

        if (response.status) {
          setIsVerified(true);
          toast.success("Email updated successfully!");

          // Update localStorage if user info exists
          const userInfo = localStorage.getItem("userInfo");
          if (userInfo) {
            const userData = JSON.parse(userInfo);
            userData.email = newEmail;
            localStorage.setItem("userInfo", JSON.stringify(userData));
          }

          // Redirect after a short delay
          // setTimeout(() => {
          //   router.push("/update-profile");
          // }, 2000);
        } else {
          toast.error(response.data?.message || "Invalid or expired OTP. Please try again.");
        }
      }
    } catch (error: any) {
      toast.error("Failed to verify OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    if (remainingTime > 0) return;

    setResendLoading(true);

    try {
      let response;

      if (token && oldEmailParam) {
        // New flow: resend OTP to old email
        response = await Api.sendOTPToOldEmail(oldEmailParam as string);

        if (response.status) {
          toast.success("OTP sent successfully to your old email!");
          setRemainingTime(60);
        } else {
          toast.error("Failed to send OTP. Please try again.");
        }
      } else {
        // Old flow: resend email change OTP
        response = await Api.requestEmailChangeOTP(newEmail as string);

        if (response.status) {
          toast.success("OTP sent successfully to your current email!");
          setRemainingTime(60);
        } else {
          toast.error("Failed to send OTP. Please try again.");
        }
      }
    } catch (error) {
      toast.error("Failed to send OTP. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  const handleGoBack = () => {
    router.push("/update-profile");
  };

  if (!router.isReady || tokenLoading) {
    return <Loader />;
  }

  return (
    <div className="flex h-screen font-sans">
      {/* Left Section */}
      <div className="flex-1 flex items-center justify-center bg-white px-5">
        <div className="w-full max-w-md">
          <button
            onClick={handleGoBack}
            className="text-[15px] text-gray-600 mb-6 cursor-pointer flex items-center hover:text-gray-800"
          >
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back to Profile
          </button>

          {isVerified ? (
            <div className="text-center">
              <div className="rounded-full bg-green-100 p-3 mb-4 mx-auto w-fit">
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              {token && oldEmailParam ? (
                <>
                  <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Verification Successful!
                  </h1>
                  <p className="text-green-600 mb-6">
                    Your identity has been verified. You will be redirected to reset your password.
                  </p>
                  <Button
                    onClick={() => router.push("/auth/login")}
                    className="w-full"
                  >
                    Continue with login
                  </Button>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Email Updated Successfully!
                  </h1>
                  <p className="text-green-600 mb-6">
                    Your email has been changed to <strong>{newEmail}</strong>
                  </p>
                  <Button
                    onClick={() => router.push("/update-profile")}
                    className="w-full"
                  >
                    Continue to Profile
                  </Button>
                </>
              )}
            </div>
          ) : (
            <div>
              <div className="rounded-full bg-blue-100 p-3 mb-4 mx-auto w-fit">
                <Mail className="h-12 w-12 text-blue-600" />
              </div>
              {token && oldEmailParam ? (
                <>
                  <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Verify Your Identity
                  </h1>
                  <p className="text-gray-600 mb-6">
                    We've sent a 6-digit verification code to your old email address{" "}
                    <strong>{oldEmailParam}</strong>. Please enter it below to verify your identity.
                  </p>
                </>
              ) : (
                <>
                  <h1 className="text-2xl font-bold text-gray-800 mb-4">
                    Verify Email Change
                  </h1>
                  <p className="text-gray-600 mb-6">
                    We've sent a 6-digit verification code to your current email address{" "}
                    <strong>{currentEmail}</strong>. Please enter it below to confirm your email change.
                  </p>
                </>
              )}

              <form onSubmit={handleVerifyOTP} className="space-y-5">
                <div>
                  <label
                    htmlFor="otp"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Verification Code
                  </label>
                  <Input
                    id="otp"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={otp}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 6);
                      setOtp(value);
                    }}
                    className="w-full text-center text-lg tracking-widest"
                    maxLength={6}
                  />
                </div>

                <Button
                  type="submit"
                  disabled={loading || otp.length !== 6}
                  className="w-full"
                >
                  {loading ? "Verifying..." : "Verify Code"}
                </Button>

                <div className="text-center">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleResendOTP}
                    disabled={remainingTime > 0 || resendLoading}
                    className="text-sm"
                  >
                    {resendLoading
                      ? "Sending..."
                      : remainingTime > 0
                      ? `Resend code in ${remainingTime}s`
                      : token && oldEmailParam
                      ? "Resend verification code to old email"
                      : "Resend verification code"}
                  </Button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Right Section */}
      <div className="flex-1 sm:flex hidden bg-gray-50 relative">
        <div className="absolute inset-0">
          <Image
            src="/images/auth-banner-watcher.png"
            alt="Email Verification"
            layout="fill"
            objectFit="cover"
            priority
          />
        </div>
      </div>
    </div>
  );
}

export default VerifyEmailChange;
