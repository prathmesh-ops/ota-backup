import { useEffect, useState } from "react";
import {
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "../../firebaseConfig";
import Link from "next/link";
import { useRouter } from "next/router";
import Image from "next/image";
import { withPublic } from "@/utils/routeProtect";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import GoogleIcon from "@/assets/icons/icon-google.svg";
import { Eye, EyeOff } from "lucide-react";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import { useAuth } from "@/context/auth-context";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import DeactivatedUserPopup from "@/components/model/DeactivatedUserPopup";
import { MessageType, sendSyncMessage } from "@/utils/broadcastChannel";
// Zod validation schema
const loginSchema = z.object({
  email: z
    .string()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."), // Custom message for invalid email
  password: z.string().min(1, "Password is required."),
});

type LoginFormData = z.infer<typeof loginSchema>;

function Login() {
  const [error, setError] = useState("");
  const { setProfileStatus, setaccount_type } = useGlobal();
  const { user } = useAuth();
  const router = useRouter();
  const { callbackUrl } = router.query;

  const [accountType, setAccountType] = useState<string | null>(null);

  // useEffect(() => {
  //   const storedAccountType = localStorage.getItem("account_type");
  //   if (storedAccountType) {
  //     setAccountType(storedAccountType);
  //   }
  // }, []);

  const [formLoading, setFormLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showDeactivatedPopup, setShowDeactivatedPopup] = useState(false);
  const [deactivatedMessage, setDeactivatedMessage] = useState("");

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  // Use React Hook Form
  const form = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });
  useEffect(() => {}, [user]);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  const handleUserAuthentication = async (userCredential: any) => {
    try {
      // Add console log to track login flow

      let userInfo = await Api.authenticateUser(); // Call authenticateUser with access token
      if (userInfo.status !== true) {
        // Check if the error is due to deactivated user
        if (
          userInfo.data?.response?.status === 403 ||
          userInfo.data?.response?.data?.message
            ?.toLowerCase()
            .includes("deactivated") ||
          userInfo.data?.response?.data?.error
            ?.toLowerCase()
            .includes("deactivated")
        ) {
          const message =
            userInfo.data?.response?.data?.message ||
            userInfo.data?.response?.data?.error ||
            "Your account has been deactivated. Please contact support for assistance.";

          setDeactivatedMessage(message);
          setShowDeactivatedPopup(true);

          // Sign out the user
          await signOut(auth);
          return;
        }

        throw new Error("Authentication failed. Please try again.");
      }

      // Set default account type if not present
      if (!userInfo.data.account_type || userInfo.data.account_type === "") {
        userInfo = await Api.updateUserProfile({
          account_type: ACCOUNT_TYPE?.WATCHER,
        });
      }

      // Prepare user data
      const updatedUserData = {
        ...userInfo.data,
      };

      // Determine the appropriate account type based on callback URL
      const effectiveAccountType =
        callbackUrl && callbackUrl !== "/"
          ? ACCOUNT_TYPE?.WATCHER // Force watcher role for callback URLs
          : updatedUserData.account_type;

      // Update profile status in global context
      setProfileStatus(updatedUserData.user_profile?.profile_completion);

      // Update localStorage and global context together to keep them in sync
      localStorage.setItem("userInfo", JSON.stringify(updatedUserData));
      localStorage.setItem("account_type", effectiveAccountType);
      localStorage.setItem("signupName", updatedUserData?.name);

      // Update global context
      setaccount_type(effectiveAccountType);

      // Determine where to redirect the user
      let redirectUrl = "";

      // Check email verification first
      if (!user?.emailVerified && !userCredential?.user?.emailVerified) {
        redirectUrl = "/auth/verify-email";
      } else {
        // For verified users, determine redirect based on role and callback
        if (effectiveAccountType === ACCOUNT_TYPE?.CREATOR) {
          // For creators, check if terms are accepted
          redirectUrl = !userInfo.data?.user_profile?.terms_accepted
            ? "/profile" // Redirect to profile if terms not accepted
            : "/video-creator-dashboard"; // Otherwise to dashboard

          // Override with callback URL if provided
          if (callbackUrl && callbackUrl !== "/") {
            redirectUrl = String(callbackUrl);
          }
        } else {
          // For watchers and admins
          redirectUrl =
            callbackUrl && callbackUrl !== "/"
              ? String(callbackUrl)
              : effectiveAccountType === ACCOUNT_TYPE?.ADMIN
              ? "/admin/accounts"
              : "/";
        }
      }

      // Store the intended redirect in localStorage to help RouteGuard
      // Make sure this value is preserved by marking it as important
      localStorage.setItem("intendedRedirect", redirectUrl);

      // Perform the redirect
      router.push(redirectUrl);
    } catch (err: any) {
      console.error("Login flow - Error:", err);
      throw err; // Rethrow the error to be handled by the calling function
    }
  };

  const handleUserAuthenticationWithGoogle = async (userCredential: any) => {
    try {
      // Reuse the same authentication flow for consistency
      await handleUserAuthentication(userCredential);
    } catch (err: any) {
      console.error("Google login flow - Error:", err);
      throw err; // Rethrow the error to be handled by the calling function
    }
  };

  const handleLogin = async (data: LoginFormData) => {
    const { email, password } = data;
    setFormLoading(true);
    const response = await Api.checkIsDeleted(email);
    if (response?.data?.is_deactivated ==="true") {
      setShowDeactivatedPopup(true);
      setFormLoading(false);
      return;
    }
    try {
      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      await handleUserAuthentication(userCredential);
      sendSyncMessage(MessageType.USER_LOGGED_IN);

      setFormLoading(false);
    } catch (err: any) {
      // Don't show error if deactivated popup is shown
      if (!showDeactivatedPopup) {
        toast.error("Invalid email or password. Please check and try again.");
      }
      setFormLoading(false);
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);
    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      
      const response = await Api.checkIsDeleted(userCredential?.user?.email);
      if (response?.data?.is_deactivated ==="true") {
        setShowDeactivatedPopup(true);
        setFormLoading(false);
        return;
      }
      await handleUserAuthenticationWithGoogle(userCredential);
      sendSyncMessage(MessageType.USER_LOGGED_IN);
    } catch (err: any) {
      // Don't show error if deactivated popup is shown
      if (!showDeactivatedPopup) {
        toast.error("Failed to sign in with Google. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <div className="flex min-h-[calc(100vh-64px)] h-full">
      <div className="flex-1 flex items-start justify-center bg-white px-6 relative">
        <div className="w-full 2xl:max-w-md max-w-sm 2xl:mt-[20vh] mt-16 mb-5">
          <h1 className="2xl:text-largeHeading text-[28px] mb-1 text-gray-800 font-extrabold ">
            Login to Account
          </h1>
          <p className="text-[15px] text-text-[#4B5563] 2xl:mb-6 mb-4 ">
            <p>
              Don&apos;t have an account ?{" "}
              <span
                onClick={async (e: any) => {
                  const callback = callbackUrl
                    ? `/auth/signup?callbackUrl=${encodeURIComponent(
                        callbackUrl as string
                      )}`
                    : `/auth/signup?callbackUrl=${encodeURIComponent(
                        router.asPath
                      )}`;

                  // Save intended redirect
                  localStorage.setItem("intendedRedirect", callback);

                  if (user && !user.emailVerified) {
                    // Sign out and preserve account_type
                    const accountType = localStorage.getItem("account_type");

                    await signOut(auth);
                    localStorage.clear();

                    if (accountType) {
                      localStorage.setItem("account_type", accountType);
                    }

                    router.push("/auth/signup");
                  } else {
                    // Normal redirect to signup with callback
                    router.push(callback);
                  }
                }}
                className="text-primary-default font-bold cursor-pointer hover:underline"
              >
                Sign up
              </span>
            </p>
          </p>
          <Form {...form}>
            <form
              onSubmit={handleSubmit(handleLogin)}
              className="2xl:space-y-5 space-y-3"
              noValidate
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700"
                    >
                      Email Address
                    </FormLabel>
                    <FormControl>
                      <Input
                        id="email"
                        type="email"
                        placeholder="Email Address"
                        {...field}
                        className={`w-full 2xl:h-11 h-10 p-3 border ${
                          errors.email ? "border-red-500" : "border-[#D1D5DB]"
                        } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                      />
                    </FormControl>
                    <FormMessage>{errors.email?.message}</FormMessage>
                  </FormItem>
                )}
              />

              <div className="relative">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel
                        htmlFor="password"
                        className="block text-sm font-medium text-gray-700 "
                      >
                        Password
                      </FormLabel>
                      <FormControl>
                        <Input
                          id="password"
                          type={showPassword ? "text" : "password"}
                          placeholder="********"
                          {...field}
                          className={`w-full 2xl:h-11 h-10 p-3 border ${
                            errors.password
                              ? "border-red-500"
                              : "border-[#D1D5DB]"
                          } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input `}
                        />
                      </FormControl>
                      <FormMessage>{errors.password?.message}</FormMessage>

                      <button
                        type="button"
                        className="absolute right-3 2xl:top-[35px] top-[33px] cursor-pointer text-gray-500 hover:text-gray-700"
                        onClick={togglePasswordVisibility}
                        aria-label="Toggle password visibility"
                      >
                        {showPassword ? (
                          <EyeOff className="h-4 w-4" />
                        ) : (
                          <Eye className="h-4 w-4" />
                        )}
                      </button>
                    </FormItem>
                  )}
                />
              </div>

              {error && <FormMessage>{error}</FormMessage>}

              <div className="text-right">
                <Link
                  href="/auth/forgot-password"
                  className="text-red-600 text-sm hover:underline font-medium"
                >
                  Forgot your password?
                </Link>
              </div>

              <Button type="submit" disabled={formLoading} className="w-full">
                {formLoading ? "Logging in..." : "Login"}
              </Button>
            </form>
          </Form>

          <div className="flex items-center text-center my-3 justify-center">
            <div className="border-b border-gray-300 w-1/4"></div>
            <span className="mx-4 text-gray-500">Or</span>
            <div className="border-b border-gray-300 w-1/4"></div>
          </div>

          <div className="">
            <button
              type="button"
              onClick={handleGoogleLogin}
              className="relative text-sm flex 2xl:h-11 h-10 items-center justify-center w-full py-2 px-4 border border-gray-300 rounded-lg bg-white text-black hover:bg-gray-50 font-medium"
              disabled={googleLoading}
            >
              <div className="flex justify-start absolute left-3 ">
                <GoogleIcon className="mr-2 w-7 h-7" />
              </div>
              <span>
                {googleLoading
                  ? "Logging in with Google..."
                  : "Sign in with Google"}
              </span>
            </button>
          </div>
        </div>
      </div>

      <div className="flex-1 sm:flex hidden bg-gray-50 relative">
        <div className="absolute inset-0">
          <Image
            src="/images/auth-banner-watcher.png" // Replace with your image path
            alt="Visual for Login"
            layout="fill"
            objectFit="cover"
            priority
          />
        </div>
      </div>

      {/* Deactivated User Popup */}
      <DeactivatedUserPopup
        open={showDeactivatedPopup}
        onClose={() => setShowDeactivatedPopup(false)}
        message={deactivatedMessage}
      />
    </div>
  );
}

export default Login;
