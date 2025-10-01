//@ts-nocheck

import { useState } from "react";
import { sendPasswordResetEmail } from "firebase/auth";
import { auth } from "../../firebaseConfig"; // Adjust the path for firebaseConfig
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import Input from "@/components/InputField";
import Button from "@/components/Button";
import { withPublic } from "@/utils/routeProtect";
import axios from "axios";

function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const isValidEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setMessage("");
    if (!email) {
      setError("Email address is required.");
      return;
    }

    if (!isValidEmail(email)) {
      setError("Please enter a valid email address.");
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        process.env.NEXT_PUBLIC_CLOUD_FUNCTIONS_URL!,
        { email: email, type: "reset" }
      );
      if (response.status === 200) {
        setMessage(
          "A password reset email has been sent to your email address. Please check your inbox and follow the instructions."
        );
      } else {
        setError("An error occurred. Please try again later.");
      }
    } catch (error: any) {
      if (error.response) {
        setError("Email address not found. Please check and try again.");
      } else {
        setError("An error occurred. Please try again later.");

      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] h-full">
      {/* Left Section */}
      <div className="flex-1 flex items-start justify-center bg-white px-6">
        <div className="w-full 2xl:max-w-md max-w-sm 2xl:mt-[25vh] mt-28 mb-5">
          <p className="text-[15px] text-gray-600 mb-6">
            <Link href="/auth/login">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="40"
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
            </Link>
          </p>

          <h1 className="2xl:text-largeHeading text-[28px] font-extrabold mb-1 text-gray-800 ">
            Forgot Password?
          </h1>

          <p className="text-[15px] text-text-[#4B5563] mb-6">
            Enter your email to receive password reset link
          </p>
          <form onSubmit={handleForgotPassword} className="space-y-5">
            {/* Email Input */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-1"
              >
                Email Address
              </label>
              <input
                id="email"
                placeholder="Email Address"
                type="text"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-1 focus:ring-primary-default shadow-input"
              />
              {error && (
                <p className="text-primary-default text-sm mt-2">{error}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button type="submit" disabled={loading}>
              {loading ? "Sending..." : "Send Password Reset Email"}
            </Button>

            {/* Message */}
            {message && (
              <p className="text-[#0C5132] text-sm mt-2">{message}</p>
            )}
          </form>
        </div>
      </div>

      {/* Right Section */}
      <div className="flex-1 sm:flex hidden bg-gray-50 relative">
        {/* Background Image */}
        <div className="absolute inset-0">
          <Image
            src="/images/auth-banner-watcher.png" // Replace with your image path
            alt="Visual for Forgot Password"
            layout="fill"
            objectFit="cover"
            priority
          />
          {/* <div className="w-4/6 mx-auto text-center text-black absolute bottom-16 left-1/2 transform -translate-x-1/2">
                        <h1 className="text-3xl font-extrabold mb-3  text-[#111827]">Some heading goe here </h1>
                        <p className="text-lg font-medium text-[#666666">Lorem Ipsum is simply dummy text of the printing and typesetting industry. Lorem Ipsum has been the industry's standard dummy text ever since the 1500s,</p>
                    </div> */}
        </div>
      </div>
    </div>
  );
}

export default withPublic(ForgotPassword);
