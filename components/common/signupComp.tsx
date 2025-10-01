import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
} from "firebase/auth";
import { auth, googleProvider } from "../../firebaseConfig";
import { useRouter } from "next/router";
import Link from "next/link";
import Image from "next/image";
import { withPublic } from "@/utils/routeProtect";
import { useEffect, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import GoogleIcon from "@/assets/icons/icon-google.svg";
import { toast } from "react-toastify";
import { Button } from "@/components/ui/button";
import Api from "@/services/ApiServices";
import { useGlobal } from "@/context/gloabl-context";
import { useAuth } from "@/context/auth-context";
import Loader from "@/components/common/Loader";
import { ACCOUNT_TYPE } from "@/constants/utils/apiUtils";
import DeactivatedUserPopup from "@/components/model/DeactivatedUserPopup";
import Head from "next/head";
import SeoHead from "@/constants/utils/seoSignup";

const signupSchema = z.object({
  name: z
    .string()
    .min(1, "Name is required.")
    .regex(
      /^[a-zA-Z\s]+$/,
      "Name cannot contain numbers or special characters."
    ),
  email: z
    .string()
    .min(1, "Email address is required.")
    .email("Please enter a valid email address."),
  password: z
    .string()
    .min(1, "Password is required.")
    .regex(
      /^(?=.*[a-z])(?=.*[A-Z])(?=.*[.@$!%*?&#])[A-Za-z\d.@$!%*?&#]{8,}$/,
      "Password must be at least 8 characters and include uppercase, lowercase, and special characters."
    ),
});

type SignupFormValues = z.infer<typeof signupSchema>;

function Signup() {
  const router = useRouter();
  const { callbackUrl, acc_type, campaign } = router.query;
  const { user } = useAuth();
  const [error, setError] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const { setProfileStatus, account_type, setaccount_type } = useGlobal();
  const [accountType, setAccountType] = useState<any>(ACCOUNT_TYPE?.WATCHER); // Default to 'watcher'
  const [showDeactivatedPopup, setShowDeactivatedPopup] = useState(false);
  const [deactivatedMessage, setDeactivatedMessage] = useState("");
  let dataName: any = null;

  const getStoredUserType = () => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("account_type") || null; // Fallback to 'watcher'
    }
    return null; // Fallback to 'watcher'
  };

  useEffect(() => {
    const storedAccountType = getStoredUserType();
    if (storedAccountType && !acc_type) {
      setAccountType(storedAccountType);
    } else {
      //@ts-ignore
      localStorage.setItem("account_type", acc_type);
      //@ts-ignore
      setAccountType(acc_type);
    }
    if (campaign) {
      localStorage.setItem("campaign", campaign as string);
    } else {
      localStorage.setItem("campaign", null as any);
    }
  }, [acc_type, campaign]);
  
  const form = useForm<SignupFormValues>({
    resolver: zodResolver(signupSchema),
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    control,
  } = form;

  const [showPassword, setShowPassword] = useState(false);

  const togglePasswordVisibility = () => {
    setShowPassword((prev) => !prev);
  };

  const handleUserAuthenticationWithGoogle = async (userCredential: any) => {
    try {
      const userInfo = await Api.authenticateUser();
      if (userInfo.status !== true) {
        throw new Error("Authentication failed. Please try again.");
      }
      if (
        userInfo.data.account_type &&
        userInfo.data.account_type !== accountType
      ) {
        toast.error(
          `This email already exists in system as ${userInfo.data.account_type}`
        );
        await signOut(auth);

        return;
      }

      const response = await Api.updateUserProfile({
        account_type: accountType,
        campaign: campaign,
      });

      const updatedUserDataFfter = {
        ...response.data,
      };

      setProfileStatus(
        () => updatedUserDataFfter.user_profile?.profile_completion
      );
      setaccount_type(
        callbackUrl && callbackUrl !== "/"
          ? ACCOUNT_TYPE?.WATCHER
          : updatedUserDataFfter.account_type
      );

      // Clear the signup process flag since we're done with signup
      localStorage.removeItem("isSignupProcess");

      // Set user info and account type
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
      localStorage.setItem(
        "account_type",
        callbackUrl && callbackUrl !== "/"
          ? ACCOUNT_TYPE?.WATCHER
          : updatedUserDataFfter?.account_type
      );

      if (updatedUserDataFfter.account_type === ACCOUNT_TYPE?.CREATOR) {
        if (!userInfo.data?.user_profile?.terms_accepted) {
          router.push(
            callbackUrl && callbackUrl !== "/"
              ? String(callbackUrl)
              : "/profile"
          );
        } else {
          router.push(
            callbackUrl && callbackUrl !== "/"
              ? (callbackUrl as string)
              : "/video-creator-dashboard"
          );
        } // Redirect to creator dashboard if terms are accepted
      } else {
        router.push(
          callbackUrl && callbackUrl !== "/" ? (callbackUrl as string) : "/"
        );
      }
    } catch (err: any) {
      throw err;
    }
  };

  const handleUserAuthentication = async (userCredential: any) => {
    try {
      const userInfo = await Api.authenticateUser();
      if (userInfo.status !== true) {
        throw new Error("Authentication failed. Please try again.");
      }
      if (
        userInfo.data.account_type &&
        userInfo.data.account_type !== accountType
      ) {
        toast.error(
          `This email already exists in system as ${userInfo.data.account_type}`
        );
        await signOut(auth);

        return;
      }

      const updateUserProfileData: any = {
        account_type: accountType,
        campaign: campaign,
      };

      if (dataName) {
        updateUserProfileData.name = dataName;
      }

      const response = await Api.updateUserProfile(updateUserProfileData);
      const updatedUserDataFfter = {
        ...response.data,
      };

      // Clear the signup process flag since we're done with signup
      localStorage.removeItem("isSignupProcess");

      // Set user info and account type
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
      localStorage.setItem(
        "account_type",
        callbackUrl && callbackUrl !== "/"
          ? ACCOUNT_TYPE?.WATCHER
          : updatedUserDataFfter?.account_type
      );

      setProfileStatus(
        () => updatedUserDataFfter.user_profile?.profile_completion
      );
      setaccount_type(updatedUserDataFfter.account_type);
    } catch (err: any) {
      throw err;
    }
  };

  const onSubmit = async (data: SignupFormValues) => {
    setFormLoading(true);
    dataName = data.name;

    // Make sure isSignupProcess flag is set
    localStorage.setItem("isSignupProcess", "true");
    localStorage.setItem("signupName", data.name);
    localStorage.setItem("account_type", accountType as string);
    // if(accountType){
    // localStorage.setItem("account_type",accountType);
    // }
    const response = await Api.checkIsDeleted(data?.email);
    if (response?.data?.is_deactivated === "true") {
      setShowDeactivatedPopup(true);
      setFormLoading(false);
      return;
    }
    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        data.email,
        data.password
      );
      await handleUserAuthentication(userCredential);
      setFormLoading(false);
    } catch (err: any) {
      setFormLoading(false);

      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Email is already in use.");
          toast.error("This email already exists in system.");
          break;
        case "auth/invalid-email":
          setError("Invalid email address.");
          toast.error("Invalid email address.");
          break;
        case "auth/weak-password":
          setError("Password is too weak.");
          toast.error("Password is too weak.");
          break;
        default:
          setError("Failed to create account. Please try again.");
          toast.error("Failed to create account. Please try again.");
      }
    }
  };

  const handleGoogleLogin = async () => {
    setGoogleLoading(true);

    // Make sure isSignupProcess flag is set for Google signup too
    localStorage.setItem("isSignupProcess", "true");

    try {
      const userCredential = await signInWithPopup(auth, googleProvider);
      const response = await Api.checkIsDeleted(userCredential?.user?.email);
      if (response?.data?.is_deactivated === "true") {
        setShowDeactivatedPopup(true);
        setFormLoading(false);
        return;
      }
      await handleUserAuthenticationWithGoogle(userCredential);
    } catch (err: any) {
      switch (err.code) {
        case "auth/email-already-in-use":
          setError("Email is already in use.");
          toast.error("Email is already in use.");
          break;
        case "auth/invalid-email":
          setError("Invalid email address.");
          toast.error("Invalid email address.");
          break;
        case "auth/weak-password":
          setError("Password is too weak.");
          toast.error("Password is too weak.");
          break;
        default:
          setError("Failed to create account. Please try again.");
          toast.error("Failed to create account. Please try again.");
      }
    } finally {
      setGoogleLoading(false);
    }
  };
  const BaseUrl = process.env.NEXT_PUBLIC_CLIENT_URL;

  return (
    <>
      <SeoHead
        baseUrl={BaseUrl}
        campaignId={campaign}
      />
      <div className="flex min-h-[calc(100vh-64px)] h-full">
        <div className="flex-1 flex items-start justify-center bg-white px-5">
          <div className="w-full 2xl:max-w-md max-w-sm 2xl:mt-[18vh] mt-14 mb-5">
            <h1 className="2xl:text-largeHeading text-[28px] font-extrabold mb-1 text-gray-800 ">
              Create{" "}
              {accountType === ACCOUNT_TYPE?.CREATOR ? "Creator" : "Watcher"}{" "}
              Account
            </h1>
            <p className="text-[15px] text-text-[#4B5563] 2xl:mb-6 mb-4 ">
              <p>
                Already have an account?{" "}
                <span
                  onClick={(e: any) => {
                    router.push(
                      callbackUrl
                        ? `/auth/login?callbackUrl=${encodeURIComponent(
                            callbackUrl as string
                          )}`
                        : `/auth/login?callbackUrl=${encodeURIComponent(
                            router.asPath
                          )}`
                    );
                  }}
                  className="text-primary-default cursor-pointer font-bold hover:underline"
                >
                  Login
                </span>
              </p>
            </p>
            <Form {...form}>
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="2xl:space-y-5 space-y-3"
                noValidate
              >
                {/* Name Input */}
                <FormField
                  control={form.control}
                  name="name"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="block text-sm font-medium text-gray-700 mb-1">
                        Name
                      </Label>
                      <FormControl>
                        <Input
                          id="name"
                          type="text"
                          placeholder="Enter your name"
                          {...field}
                          className={`w-full p-3 border ${
                            errors.name
                              ? "border-primary-default"
                              : "border-[#d1d5db9c]"
                          } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                        />
                      </FormControl>
                      <FormMessage>{errors.name?.message}</FormMessage>
                    </FormItem>
                  )}
                />

                {/* Email Input */}
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="block text-sm font-medium text-gray-700 mb-1">
                        Email Address
                      </Label>
                      <FormControl>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter your email"
                          {...field}
                          className={`w-full p-3 border ${
                            errors.email
                              ? "border-primary-default"
                              : "border-[#d1d5db9c]"
                          } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                        />
                      </FormControl>
                      <FormMessage>{errors.email?.message}</FormMessage>
                    </FormItem>
                  )}
                />

                {/* Password Input */}
                <div className="relative">
                  <Label
                    htmlFor="password"
                    className="block text-sm font-medium text-gray-700 mb-1"
                  >
                    Password
                  </Label>
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="************"
                    {...register("password", {
                      required: "Password is required",
                    })}
                    className={`w-full p-3 border ${
                      errors.password
                        ? "border-primary-default"
                        : "border-[#d1d5db9c]"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 2xl:top-[38px] top-[35px] cursor-pointer text-gray-500 hover:text-gray-700"
                    onClick={togglePasswordVisibility}
                    aria-label="Toggle password visibility"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                  {errors.password && (
                    <FormMessage className="mt-1">
                      {errors.password.message}
                    </FormMessage>
                  )}
                </div>

                <Button
                  className="!mt-5 w-full"
                  type="submit"
                  disabled={formLoading}
                >
                  {formLoading ? "Creating Account..." : "Create Account"}
                </Button>
                <div className="flex items-center text-center !my-3 justify-center">
                  <div className=" border-b border-gray-300 w-1/4"></div>
                  <span className="mx-4 text-gray-500">Or</span>
                  <div className="border-b border-gray-300 w-1/4"></div>
                </div>
              </form>
            </Form>
            <div className="!mt-0">
              <button
                type="button"
                onClick={handleGoogleLogin}
                className="relative flex items-center justify-center w-full py-2 px-4 border border-gray-300 rounded-lg bg-white text-black hover:bg-gray-50 text-sm font-medium"
                disabled={googleLoading}
              >
                <div className="flex justify-start absolute left-3 ">
                  <GoogleIcon className="mr-2 w-7 h-7" />
                </div>
                <span>
                  {googleLoading
                    ? "Signing up with Google..."
                    : "Sign up with Google"}
                </span>
              </button>
            </div>
          </div>
        </div>
        <div className="flex-1 sm:flex hidden bg-gray-50 relative">
          <div className="absolute inset-0">
            <Image
              src="/images/auth-banner-watcher.png"
              alt="Visual for Signup"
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
    </>
  );
}

export default withPublic(Signup);
