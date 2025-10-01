//@ts-nocheck
import React, { useState, useRef, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import SocialInput from "../common/SocialInput";
import ImageCropper from "../custom/ImageCropper/ImageCropper";
import CommonDialog from "../common/Dialog";
import { PricingCard } from "../common/PricingCards";
import router from "next/router";
import { Slide, toast } from "react-toastify";
import Api from "@/services/ApiServices";
import useUserData from "@/customHooks/useUserData";
import { v4 as uuidv4 } from "uuid";
import {
  isDataURL,
  dataURLtoBlob,
  fetchPresignedUrl,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import Image from "next/image";
import Compressor from "compressorjs";
import { SocialLinks, TYPE_MOBILE } from "social-links";
import { CircleCheck, SquareArrowOutUpRight, Edit, Check, X } from "lucide-react";
import PlanCard from "../channel/PlanCard";
import { aiCode } from "/images/";
import { RichTextEditor } from "../channel/richTextEditor";
import { motion } from "framer-motion";
import { RightSideDrawer } from "../common/AiSuggestedPopup";
import EmailUpdateConfirmationDialog from "../common/EmailUpdateConfirmationDialog";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";
interface ProfileStepProps {
  onNext: () => void;
  onBack: () => void;
  updateProfile: boolean;
  planDetails: boolean;
  creator?: any;
  handleCloseModal?: any;
  handleOpenModal?: any;
}
export const ProfileStep = ({
  onNext,
  onBack,
  updateProfile = false,
  planDetails,
  creator,
  handleOpenModal,
  handleCloseModal,
}: ProfileStepProps) => {
  const { userData, updateUserData } = useUserData();
  const [localUserData, setLocalUserData] = useState({ ...userData });
  const [bioInfo, setBioInfo] = useState(userData?.bio);
  const userDataInfo =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  //@ts-ignore
  const [socialLinks, setSocialLinks] = useState<any>({
    facebook:
      userData.user_social_links?.find(
        (link: any) => link.platform === "facebook"
      )?.url || "",
    instagram:
      userData.user_social_links.find(
        (link: any) => link.platform === "instagram"
      )?.url || "",
    twitter:
      userData.user_social_links.find(
        (link: any) => link.platform === "twitter"
      )?.url || "",
    youtube:
      userData.user_social_links.find(
        (link: any) => link.platform === "youtube"
      )?.url || "",
    linkedin:
      userData.user_social_links.find(
        (link: any) => link.platform === "linkedin"
      )?.url || "",
  });
  const [imageSrc, setImageSrc] = useState(userData.profile_picture || null);
  const [croppedImage, setCroppedImage] = useState<any>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [loading, setLoading] = useState(false); // Add loading state
  const [loadingAi, setLoadingAi] = useState(false); // Add loading state
  const [errors, setErrors] = useState({
    profilePicture: "",
    name: "",
    email: "",
    phone: "",
    about: "",
    companyName: "",
    companyWebsite: "",
    socialLinks: "",
  });
  const [showEmailConfirmDialog, setShowEmailConfirmDialog] = useState(false);
  const [originalEmail, setOriginalEmail] = useState(userData.email);
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [isEmailEditing, setIsEmailEditing] = useState(false);
  const [tempEmail, setTempEmail] = useState(userData.email);
  const [charCounts, setCharCounts] = useState({
    name: localUserData.name.length,
    bio: bioInfo?.length || 0,
    companyName: localUserData.company_name?.length,
  });

  // State to track bio text length from RichTextEditor
  const [bioTextLength, setBioTextLength] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadedImageUrl, setUploadedImageUrl] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false); // Add upload status state
  const [isRightDrawerOpen, setIsRightDrawerOpen] = useState(false);
  const [aiSuggestion, setAiSuggestion] = useState(
    "This example showcases a beautiful, minimalist UI with both left and right-side drawers. The right drawer displays AI-generated content suggestions that you can replace or regenerate."
  );
  // Function to consistently calculate text length from HTML content
  const getTextLengthFromHtml = (html: string): number => {
    if (!html) return 0;
    const tempDiv = document.createElement("div");
    tempDiv.innerHTML = html;
    return tempDiv.textContent?.replace(/\s+/g, " ").trim().length || 0;
  };

  useEffect(() => {
    setBioInfo(localUserData?.bio);

    // Initialize bioTextLength when bioInfo changes
    if (localUserData?.bio) {
      const textLength = getTextLengthFromHtml(localUserData.bio);
      setBioTextLength(textLength);
    }
  }, [localUserData.bio]);
  useEffect(() => {
    if (creator) {
      setSocialLinks({
        facebook:
          creator.user_social_links?.find(
            (link: any) => link.platform === "facebook"
          )?.url || "",
        instagram:
          creator.user_social_links?.find(
            (link: any) => link.platform === "instagram"
          )?.url || "",
        twitter:
          creator.user_social_links?.find(
            (link: any) => link.platform === "twitter"
          )?.url || "",
        youtube:
          creator.user_social_links?.find(
            (link: any) => link.platform === "youtube"
          )?.url || "",
        linkedin:
          creator.user_social_links?.find(
            (link: any) => link.platform === "linkedin"
          )?.url || "",
      });
      setImageSrc(creator?.user_profile?.profile_picture);
      setCroppedImage(creator?.user_profile?.profile_picture);
      setLocalUserData((prev: any) => ({
        ...creator,
        address: creator?.user_profile?.address,
      }));
      setBioInfo(creator?.user_profile?.bio);
      setOriginalEmail(creator.email);
      setTempEmail(creator.email);
      setCharCounts({
        name: creator.name?.length,
        bio: creator.bio?.length,
        companyName: creator.company_name?.length,
      });
    } else {
      setSocialLinks({
        facebook:
          userData.user_social_links?.find(
            (link: any) => link.platform === "facebook"
          )?.url || "",
        instagram:
          userData.user_social_links?.find(
            (link: any) => link.platform === "instagram"
          )?.url || "",
        twitter:
          userData.user_social_links?.find(
            (link: any) => link.platform === "twitter"
          )?.url || "",
        youtube:
          userData.user_social_links?.find(
            (link: any) => link.platform === "youtube"
          )?.url || "",
        linkedin:
          userData.user_social_links?.find(
            (link: any) => link.platform === "linkedin"
          )?.url || "",
      });
      setImageSrc(userData.profile_picture);
      setCroppedImage(userData?.profile_picture);
      setLocalUserData({ ...userData });
      setBioInfo(userData?.bio);
      setOriginalEmail(userData.email);
      setTempEmail(userData.email);
      setCharCounts({
        name: userData.name.length,
        bio: userData.bio?.length,
        companyName: userData.company_name?.length,
      });
    }
  }, [userData]);

  const handleCloseDialog = () => setIsDialogOpen(false);

  const handleSocialChange = (platform: string) => (value: string) => {
    setSocialLinks((prevLinks: any) => ({
      ...prevLinks,
      [platform]: value,
    }));
    const updatedLinks = Object.keys(socialLinks).map((platform) => ({
      platform,
      url: socialLinks[platform],
    }));
    setLocalUserData((prev: any) => ({
      ...prev,
      user_social_links: updatedLinks,
    }));
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      new Compressor(file, {
        quality: 0.6,
        success(result) {
          const reader = new FileReader();
          reader.onloadend = () => {
            setImageSrc(reader.result as string);
            setIsCropping(true);
          };
          reader.readAsDataURL(result);
        },
        error(err) {},
      });
    } else {
    }
    if (fileInputRef.current) {
      fileInputRef.current.value = ""; // Reset the input value
    }
  };

  const handleCropComplete = async (croppedImageUrl: string) => {
    setCroppedImage(croppedImageUrl);
    setImageSrc(croppedImageUrl);
    setLocalUserData((prev: any) => ({
      ...prev,
      profile_picture: croppedImageUrl,
    }));
    setIsCropping(false);

    // Start image upload as soon as cropping is complete
    if (croppedImageUrl && isDataURL(croppedImageUrl)) {
      setIsUploading(true); // Set upload status to true
      const blob = await dataURLtoBlob(croppedImageUrl);
      const key = `public/${uuidv4()}.png`;
      const presignedUrl = await fetchPresignedUrl(key);
      const s3Url = await uploadFileToPresignedUrl(presignedUrl, blob);
      setUploadedImageUrl(s3Url);
      setIsUploading(false); // Set upload status to false
    }
  };

  const handleCloseCropper = () => {
    setIsCropping(false);
    setImageSrc(null);
  };

  const socialPlatforms = [
    {
      platform: "facebook", // Correct name for detection
      iconSrc: "/images/social-facebook.png",
      placeholder: "https://www.facebook.com/",
    },
    {
      platform: "instagram", // Correct name for detection
      iconSrc: "/images/social-instagram.png",
      placeholder: "https://www.instagram.com/",
    },
    {
      platform: "twitter", // Correct name for detection
      iconSrc: "/images/twitter-logo.png",
      placeholder: "https://www.twitter.com/",
    },
    {
      platform: "youtube", // Correct name for detection
      iconSrc: "/images/social-youtube.png",
      placeholder: "https://www.youtube.com/",
    },
    {
      platform: "linkedin", // Correct name for detection
      iconSrc: "/images/social-linkdin.png",
      placeholder: "https://www.linkedin.com/",
    },
  ];
  const formatPhoneNumber = (value: string) => {
    // Allow + at the beginning and - for formatting
    // Remove any characters that are not digits, +, or -
    const cleaned = value.replace(/[^\d+\-]/g, "");

    // Ensure we only have one + at the beginning
    let formatted = cleaned;
    if (cleaned.indexOf("+") > 0) {
      // If + is not at the beginning, remove it
      formatted = formatted.replace(/\+/g, "");
    }

    // Limit total length to 20 characters
    return formatted.slice(0, 20);
  };
  const validateForm = async () => {
    const newErrors = {
      profilePicture: "",
      name: "",
      email: "",
      phone: "",
      about: "",
      companyName: "",
      companyWebsite: "",
      socialLinks: "",
      bio: "",
    };

    // Validate profile picture

    if (croppedImage.startsWith("data:image")) {
      const blob = await dataURLtoBlob(croppedImage);
      if (blob.size > 5 * 1024 * 1024) {
        newErrors.profilePicture = "Profile picture size should be up to 5MB.";
      }
    }

    // Validate name
    if (!localUserData.name) {
      newErrors.name = "Name is required.";
    } else if (localUserData.name.length > 50) {
      newErrors.name = "Name should be up to 50 characters.";
    }

    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!localUserData.email) {
      newErrors.email = "Email is required.";
    } else if (!emailRegex.test(localUserData.email)) {
      newErrors.email = "Please enter a valid email address.";
    }

    // Validate phone
    const phoneRegex = /^[+]?[\d\-]{1,20}$/; // Up to 20 characters (plus sign, digits, and hyphens)

    if (!localUserData.phone) {
      newErrors.phone = "Phone number is required.";
    } else if (
      !phoneRegex.test(localUserData.phone) ||
      localUserData.phone.length > 20
    ) {
      newErrors.phone =
        "Please enter a valid phone number (max 20 characters including + and -).";
    }

    // Validate about using bioTextLength for accurate character count
    if (!bioInfo || getTextLengthFromHtml(bioInfo) === 0) {
      newErrors.about = "About is required.";
    } else if (bioTextLength > 5000) {
      newErrors.about = "Bio must be within 5000 characters.";
    }
    console.log(
      localUserData.company_name.length,
      "localUserData.company_name.length"
    );
    // Validate company name
    if (localUserData.company_name && localUserData.company_name.length > 250) {
      newErrors.companyName = "Company name should be up to 250 characters.";
    }

    // Regex to validate URLs
    const urlPattern =
      /^(https?:\/\/)?((?!-)[A-Za-z0-9-]+(?<!-)\.)+[A-Za-z]{2,63}(\/[\w\-.?%&=]*)?$/i;
    // Validate company website
    if (localUserData.company_website) {
      let website = localUserData.company_website.trim();

      if (!/^https?:\/\//i.test(website)) {
        website = `https://${website}`;
      }

      if (!urlPattern.test(website)) {
        newErrors.companyWebsite = "Invalid company website URL.";
      } else {
        localUserData.company_website = website;
      }
    }

    Object.keys(socialLinks).forEach((platform) => {
      let link = socialLinks[platform]?.trim();
      if (link) {
        // Ensure the link starts with "https://"
        if (!/^https?:\/\//i.test(link)) {
          link = `https://${link}`;
        }

        // Define the regex for validating URLs
        var re =
          /^(https?:\/\/)?(www\.)?([\w-]+\.)+[a-z]{2,6}(\/[\w-./?%&=@]*)?$/i;

        // Validate the URL using the regex
        if (!re.test(link)) {
          newErrors.socialLinks = `Invalid ${platform} URL.`;
        } else {
          // Update the socialLinks object with the validated URL
          socialLinks[platform] = link;
        }
      }
    });

    setErrors(newErrors);
    return Object.values(newErrors).every((error) => error === "");
  };

  const handleSubmit = async () => {
    setLoading(true); // Set loading to true

    // Check bio length before validation
    if (bioTextLength > 5000) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        about: "Bio must be within 5000 characters.",
      }));
      toast.error("Bio must be within 5000 characters.");
      setLoading(false);
      return;
    }

    const isValid = await validateForm();
    if (!isValid) {
      setLoading(false); // Set loading to false
      return;
    }

    if (isUploading) {
      toast.warning("Image upload is in progress. Please wait.");
      setLoading(false); // Set loading to false
      return;
    }
    
    // Check if email has changed and show confirmation dialog
    if (updateProfile && localUserData.email !== originalEmail) {
      setLoading(false);
      setShowEmailConfirmDialog(true);
      return;
    }

    try {
      const updatedLinks = Object.keys(socialLinks).map((platform) => ({
        platform,
        url: socialLinks[platform],
      }));
      const updatedUserData = {
        ...localUserData,
        bio: bioInfo,
        user_social_links: updatedLinks,
        ...(uploadedImageUrl ? { profile_picture: uploadedImageUrl } : {}),
      };
      const { account_type, email, ...rest } = updatedUserData;
      let response;
      if (creator) {
        response = await Api.updateUserProfileAdmin(localUserData?.id, rest);
      } else {
        response = await Api.updateUserProfile(rest);
      }
      if (response.status) {
        const updatedUserDataFfter = {
          ...response.data,

          email: userData.email,
        };

        // updateUserData(updatedUserDataFfter);
        localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
        if (updateProfile) {
          if (creator) {
            router.reload();
          } else {
            router.push("/video-creator-dashboard");
          }
          toast.success("Profile updated successfully.");
        } else {
          onNext();
        }
      } else {
        toast.error(response?.data?.response?.data?.message);
      }
    } catch (e) {
      toast.error("Error uploading form");
    } finally {
      setLoading(false); // Set loading to false
    }
  };

  const handleEmailConfirmation = async () => {
    setEmailChangeLoading(true);
    const updatedLinks = Object.keys(socialLinks).map((platform) => ({
      platform,
      url: socialLinks[platform],
    }));
    const updatedUserData = {
      ...localUserData,
      bio: bioInfo,
      user_social_links: updatedLinks,
      ...(uploadedImageUrl ? { profile_picture: uploadedImageUrl } : {}),
    };
    const { account_type, ...rest } = updatedUserData;
    try {
      let response;
      if (getAccountType() !== ACCOUNT_TYPE.CREATOR) {
        response = await Api.updateUserProfileAdmin(localUserData?.id, rest);
      } else {
        response = await Api.updateUserProfile(rest);
      }

      if (response.status) {
        const userInfo = await Api.authenticateUser();
        if (userInfo.status) {
          const updatedUserDataFfter = {
            ...userInfo.data,
          };
          localStorage.setItem(
            "userInfo",
            JSON.stringify(updatedUserDataFfter)
          );
          setEmailChangeLoading(false);
          setLocalUserData(updatedUserDataFfter);
          setShowEmailConfirmDialog(false);
        }
        toast.success("Email sent to new email address!");

        // Redirect to OTP verification page
        // router.push(`/auth/verify-email-change?newEmail=${encodeURIComponent(localUserData.email)}&currentEmail=${encodeURIComponent(originalEmail)}`);
      } else {
        toast.error(
          response?.data?.response?.data?.message ||
            "Failed to send email. Please try again."
        );
      }
    } catch (error) {
      
      toast.error("Failed to send email. Please try again.");
    } finally {
      setEmailChangeLoading(false);
    }
  };

  const handleEmailConfirmationCancel = () => {
    setShowEmailConfirmDialog(false);
    // Reset email to original value
    setLocalUserData((prev: any) => ({
      ...prev,
      email: originalEmail,
    }));
    setIsEmailEditing(false);
    setTempEmail(originalEmail);
  };

  const handleEmailEdit = () => {
    setIsEmailEditing(true);
    setTempEmail(localUserData.email);
    setErrors((prev) => ({ ...prev, email: "" }));
  };

  const handleEmailCancel = () => {
    setIsEmailEditing(false);
    setTempEmail(localUserData.email);
    setErrors((prev) => ({ ...prev, email: "" }));
  };

  const handleEmailUpdate = () => {
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!tempEmail) {
      setErrors((prev) => ({ ...prev, email: "Email is required." }));
      return;
    } else if (!emailRegex.test(tempEmail)) {
      setErrors((prev) => ({ ...prev, email: "Please enter a valid email address." }));
      return;
    }

    // If email hasn't changed, just exit edit mode
    if (tempEmail === originalEmail) {
      setIsEmailEditing(false);
      return;
    }

    // Update local user data and show confirmation dialog
    setLocalUserData((prev: any) => ({
      ...prev,
      email: tempEmail,
    }));
    setIsEmailEditing(false);
    setShowEmailConfirmDialog(true);
  };

  const handleTempEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setTempEmail(e.target.value);
    setErrors((prev) => ({ ...prev, email: "" }));
  };

  const handleSkip = () => {
    if (creator) {
      onBack();
    } else if (updateProfile) {
      router.push("/video-creator-dashboard");
    } else {
      router.push("/video-creator-dashboard");
    }
  };

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setLocalUserData((prev: any) => ({
      ...prev,
      [name]: value,
    }));

    // Update character counts
    setCharCounts((prevCounts) => ({
      ...prevCounts,
      [name]: value.length,
    }));

    // Real-time validation for text limits
    if (name === "name" && value.length >= 50) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        name: "Name should be up to 50 characters.",
      }));
    } else if (name === "name") {
      setErrors((prevErrors) => ({
        ...prevErrors,
        name: "",
      }));
    }

    // if (name === "bio" && value.length >= 3000) {
    //   setErrors((prevErrors) => ({
    //     ...prevErrors,
    //     about: "About should be up to 500 characters.",
    //   }));
    // } else if (name === "bio") {
    //   setErrors((prevErrors) => ({
    //     ...prevErrors,
    //     about: "",
    //   }));
    // }

    if (name === "company_name" && value.length > 250) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        companyName: "Company name should be up to 250 characters.",
      }));
    } else if (name === "company_name") {
      setErrors((prevErrors) => ({
        ...prevErrors,
        companyName: "",
      }));
    }
  };
  const handleProfile = async () => {
    if (userDataInfo?.user_profile?.profile_completion === 100) {
      const response = await Api.getRefreshStripeUrl();
      if (response?.data?.onboardingUrl) {
        window.location.replace(response.data.onboardingUrl);
      } else {
      }
    }
  };
  const manageProfile = async () => {
    if (userDataInfo?.user_profile?.profile_completion === 100) {
      const response = await Api.managePayoutsUrl();
      if (response?.data?.loginUrl) {
        window.open(response.data.loginUrl, "_blank");
      } else {
      }
    }
  };

  const openRightDrawer = (isailoading: boolean, aiSuggestionInfo: any) => {
    handleOpenModal(
      <RightSideDrawer
        title="Suggested Bio"
        isOpen={isRightDrawerOpen}
        onClose={() => {
          closeRightDrawer();
          handleCloseModal();
        }}
        aiSuggestion={aiSuggestionInfo}
        onReplace={(newText) => handleReplace(newText)}
        onRetry={handleRetry}
        loadingAi={isailoading}
        key={loadingAi}
      />
    );
  };
  const closeRightDrawer = () => {
    setIsRightDrawerOpen(false);
  };
  const handleReplace = (data: any) => {
    toast.success("Bio replaced", {
      position: "top-right",
      autoClose: 3000, // 3 seconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      transition: Slide,
    });

    // Update bioInfo with AI suggestion
    setBioInfo(data);

    // Calculate and update the text length for the new content using our consistent method
    const textLength = getTextLengthFromHtml(data);
    setBioTextLength(textLength);

    // Clear any error if the new content is within limits
    if (textLength <= 5000) {
      setErrors((prevErrors) => ({
        ...prevErrors,
        about: "",
      }));
    } else {
      setErrors((prevErrors) => ({
        ...prevErrors,
        about: "Bio must be within 5000 characters.",
      }));
    }

    closeRightDrawer();
    handleCloseModal();
  };

  const handleRetry = () => {
    toast.warn("Generating new suggestion. Please wait...", {
      position: "top-right",
      autoClose: 3000, // Closes after 3 seconds
      hideProgressBar: false,
      closeOnClick: true,
      pauseOnHover: true,
      draggable: true,
      progress: undefined,
      transition: Slide,
    });

    // In a real app, this would call an API to get a new suggestion
  };
  const aiSuggestedBio = async () => {
    setLoadingAi(() => !loadingAi);
    openRightDrawer(true);

    // const body={
    //   query:bioInfo
    // }
    try {
      const response = await Api.aiSuggestionForBio(bioInfo);
      if (response.status) {
        setAiSuggestion(response?.data);
        setLoadingAi(() => !loadingAi);
        openRightDrawer(false, response?.data);
      }
    } catch {
      setLoadingAi(!loadingAi);
    }
  };
  useEffect(() => {}, [loadingAi]);

  return (
    <>
      <div className="flex flex-col md:flex-row p-6 pt-7">
        <div className="flex flex-col w-full md:w-1/2 bg-white rounded-lg p-6 border border-[#E9E9E9]">
          <div className="flex flex-col items-center">
            <div
              className="relative border-2 border-white rounded-full p-1"
              style={{ boxShadow: "0px 0px 4px 0px #00000040" }}
            >
              {croppedImage ? (
                <Image
                  src={croppedImage}
                  alt="Profile"
                  className="rounded-full w-32 h-32 object-cover"
                  width={128} // Match the width specified in the class name
                  height={128} // Match the height specified in the class name
                />
              ) : (
                <Image
                  src="/images/profile-picture.png"
                  alt="Profile"
                  className="rounded-full w-32 h-32 object-cover"
                  width={128} // Match the width specified in the class name
                  height={128} // Match the height specified in the class name
                />
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                ref={fileInputRef}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
              <button
                className="absolute bottom-0 right-0 bg-red-500 text-white rounded-full p-2"
                onClick={() => fileInputRef.current?.click()}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="lucide lucide-camera"
                >
                  <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
                  <circle cx="12" cy="13" r="3" />
                </svg>
              </button>
            </div>
            {errors.profilePicture && (
              <p className="text-red-500 text-sm mt-1">
                {errors.profilePicture}
              </p>
            )}
            {isCropping && (
              <div className="crop-container border-2 border-red-700">
                <ImageCropper
                  imageSrc={imageSrc}
                  aspect={1}
                  shape="circle"
                  onCropComplete={handleCropComplete}
                  onClose={handleCloseCropper}
                />
              </div>
            )}
          </div>

          <div className="mt-6">
            <label
              htmlFor="name"
              className="block text-sm font-medium font-inter text-gray-700 mb-1"
            >
              Name<span className="text-red-500">*</span>
            </label>

            <Input
              id="name"
              type="text"
              placeholder="Enter Your Name..."
              className={`w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring focus:ring-primary-default shadow-input`}
              name="name"
              value={localUserData.name}
              onChange={(e) => {
                const value = e.target.value;

                // Regex to allow only alphabets (no spaces, numbers, or special characters)
                const regex = /^[a-zA-Z\s]+$/;
                if (regex.test(value) || value === "") {
                  handleInputChange(e);
                }
              }}
              maxLength={50}
            />
            {errors.name && (
              <p className="text-red-500 text-sm mt-1">{errors.name}</p>
            )}
            {/* {charCounts.name >= 50 && (
              <p className="text-red-500 text-sm mt-1">
                Name should be up to 50 characters.
              </p>
            )} */}
          </div>
          <div className="mt-6">
            <label
              htmlFor="email"
              className="block text-sm font-medium font-inter text-gray-700 mb-1"
            >
              Email<span className="text-red-500">*</span>
            </label>

            <div className="flex items-center space-x-2">
              {isEmailEditing ? (
                <>
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter Your Email"
                    className={`flex-1 2xl:h-11 h-10 p-3 border ${
                      errors.email ? "border-red-500" : "border-[#D1D5DB]"
                    } rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                    value={tempEmail}
                    onChange={handleTempEmailChange}
                  />
                  <Button
                    size="sm"
                    onClick={handleEmailUpdate}
                    disabled={emailChangeLoading || !tempEmail.trim()}
                    className="h-10 px-3 bg-green-600 hover:bg-green-700"
                  >
                    <Check className="h-4 w-4" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleEmailCancel}
                    disabled={emailChangeLoading}
                    className="h-10 px-3"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <>
                  <div className="flex-1 h-10 p-3 border border-[#D1D5DB] rounded-lg bg-gray-50 flex items-center text-gray-700">
                    {localUserData.email}
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleEmailEdit}
                    className="h-10 px-3"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </>
              )}
            </div>

            {errors.email && (
              <p className="text-red-500 text-sm mt-1">{errors.email}</p>
            )}
          </div>
          <div className="mt-6">
            <label
              htmlFor="phone-number"
              className="block text-sm font-medium  text-gray-700 mb-1"
            >
              Phone Number<span className="text-red-500">*</span>
            </label>

            <Input
              id="phone-number"
              type="text"
              placeholder="+1-123-456-7890"
              className={`w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
              name="phone"
              value={localUserData.phone}
              onChange={(e) => {
                const formattedValue = formatPhoneNumber(e.target.value);
                setLocalUserData((prev: any) => ({
                  ...prev,
                  phone: formattedValue,
                }));
              }}
              maxLength={20} // Allow for formatting characters
            />
            {errors.phone ? (
              <p className="text-red-500 text-sm mt-1">{errors.phone}</p>
            ) : (
              <p className="text-gray-500 text-xs mt-1">
                Format: +xx-xxx-xxx-xxxx (max 20 characters)
              </p>
            )}
          </div>
          <div className="mt-4">
            <label
              htmlFor="about"
              className="flex text-sm font-medium items-end  text-gray-700 mb-1 flex-row justify-between"
            >
              <div>
                About<span className="text-red-500">*</span>
                <span className="ml-2 text-xs text-gray-500">
                  (Max 5000 characters)
                </span>
              </div>{" "}
              <div
                onClick={aiSuggestedBio}
                className="text-[#3A20D5] text-[14px] font-semibold flex flex-row gap-1 mt-2 cursor-pointer"
              >
                <motion.div
                  initial={{ opacity: 0.7, y: 0 }}
                  animate={{
                    opacity: [0.4, 1, 0.7],
                    y: [0, 0, 0],
                    scale: [0.98, 1, 0.98], // Slight floating effect
                  }}
                  transition={{
                    duration: 1.5,
                    repeat: Infinity,
                    ease: "easeInOut",
                  }}
                >
                  <Button className="w-[55px] h-[26px] flex justify-center bg-[radial-gradient(137.5%_137.5%_at_50.91%_114.29%,#FDCED5_0%,#D71E3A_43.9%)] text-white text-[12px] border-[#D71E3A66] border-2">
                    <Image
                      src="/images/common-img/aiLogo.svg"
                      width={20}
                      height={20}
                      alt="aiLogo"
                      className="!w-[25px] !h-[23px] object-contain"
                    />
                    <div>Ai</div>
                  </Button>
                </motion.div>
              </div>
            </label>
            <div className="max-h-[300px] overflow-y-auto border-b rounded-lg">
              <RichTextEditor
                value={bioInfo}
                onChange={(newValue) => {
                  setBioInfo(newValue);
                }}
                maxLength={5000}
                placeholder="Enter your bio"
                setVcDiscTextLength={setBioTextLength}
                onLimitExceeded={() => {
                  setErrors((prevErrors) => ({
                    ...prevErrors,
                    about: "Bio must be within 5000 characters.",
                  }));
                }}
              />

              {/* Character counter */}
              {/* <div className="text-xs text-gray-500 mt-1 flex justify-end">
                <span
                  className={
                    bioTextLength > 5000 ? "text-red-500 font-semibold" : ""
                  }
                >
                  Character count: {bioTextLength}/5000
                  {bioTextLength > 5000 && " - Limit exceeded"}
                </span>
              </div> */}
            </div>
            {/* <Textarea
              id="about"
              maxLength={500}
              placeholder="Enter your bio"
              rows={10}
              name="bio"
              value={localUserData.bio}
              onChange={handleInputChange}
              className="mt-1 w-full resize-none border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input"
            /> */}
            {bioTextLength > 5000 && errors.about && (
              <p className="text-red-500 text-sm mt-1">{errors.about}</p>
            )}
            {/* {charCounts.bio >= 500 && (
              <p className="text-red-500 text-sm mt-1">
                Bio should be up to 500 characters.
              </p>
            )} */}
          </div>
        </div>

        <div className="flex flex-col w-full md:w-1/2 bg-white rounded-lg sm:px-5 px-0 sm:py-1 py-3">
          {/* {planDetails && (
            <div className="sm:p-4 p-4 bg-yellow-light border border-yellow-soft rounded-[8px] shadow-lightShadow mb-4">
              <div className="flex md:items-center items-end justify-between  md:flex-row flex-col gap-4">
                <div className="flex sm:items-center items-start sm:gap-5 gap-4">
                  <div className="min-w-14 min-h-14 max-w-14 max-h-14 bg-white rounded-xl border border-yellow-muted flex items-center justify-center">
                    <Image className="w-9 h-7" src="/images/vc-dashboard/premium.png" alt="" height={7} width={9} />
                  </div>
                  <div>
                    <h3 className="font-semibold text-[#303030] mb-0 ">
                      Unlock Premium Features
                    </h3>
                    <p className="text-xs text-[#64748B] leading-4">
                      Create your channel, upload videos and sell your products
                    </p>
                  </div>
                </div>
                <Button
                  className="sm:w-fit w-full"
                  onClick={() => setIsDialogOpen(true)}
                >
                  Upgrade
                </Button>
              </div>
            </div>
          )} */}
          <div>
            {userDataInfo?.user_profile?.profile_completion >= 80 &&
              !creator && (
                <div>
                  <PlanCard
                    planName={userDataInfo?.plan_name}
                    nextBilling={userDataInfo?.updated_at}
                    onCancel={() => console.log('first')}
                    onChange={() => router.push("/pricing?upgrade=true")}
                  />
                </div>
              )}
            <h3 className="text-xl font-semibold  text-gray-700">
              Company Details
            </h3>
            <div className="w-full flex sm:flex-row flex-col sm:gap-3 gap-1">
              <div className="w-full mt-3">
                <div className="flex flex-row justify-between">
                  <label
                    htmlFor="Company-name"
                    className="block text-sm font-medium  text-gray-700 mb-1"
                  >
                    Company Name (if any)
                  </label>
                </div>
                <Input
                  id="company-name"
                  maxLength={250}
                  type="text"
                  placeholder="Enter Company Name"
                  className={`w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                  name="company_name"
                  value={localUserData.company_name}
                  onChange={handleInputChange}
                />
                <div className="text-gray-500 text-xs items-end mt-1 flex justify-end">
                  ({localUserData.company_name?.length}/250)
                </div>

                {errors.companyName && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.companyName}
                  </p>
                )}
                {/* {charCounts.companyName >= 50 && (
                  <p className="text-red-500 text-sm mt-1">
                    Company name should be up to 50 characters.
                  </p>
                )} */}
              </div>
              <div className="w-full mt-3">
                <label
                  htmlFor="company-website"
                  className="block text-sm font-medium  text-gray-700 mb-1"
                >
                  Company Website (if any)
                </label>
                <Input
                  id="company-website"
                  maxLength={250}
                  type="text"
                  placeholder="Enter Company Website"
                  className={`w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                  name="company_website"
                  value={localUserData.company_website}
                  onChange={handleInputChange}
                />
                <div className="text-gray-500 text-xs items-end mt-1 flex justify-end">
                  ({localUserData.company_website?.length}/250)
                </div>
                {errors.companyWebsite && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.companyWebsite}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-4">
              <label
                htmlFor="address"
                className="block text-sm font-medium  text-gray-700 mb-1"
              >
                Address
              </label>
              <Input
                id="address"
                maxLength={200}
                type="text"
                placeholder="City, Country "
                className={`w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input`}
                name="address"
                value={localUserData.address}
                onChange={handleInputChange}
              />
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-xl font-semibold  text-gray-700">
              Social Details
            </h3>
            <div>
              <div className="mt-4">
                {socialPlatforms.map(({ platform, iconSrc, placeholder }) => (
                  <SocialInput
                    key={platform}
                    value={socialLinks[platform]}
                    onChange={handleSocialChange(platform)}
                    iconSrc={iconSrc}
                    placeholder={placeholder}
                  />
                ))}
                {errors.socialLinks && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.socialLinks}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
      <hr />
      <div className="flex justify-end flex-wrap gap-4 px-8 py-4 pb-6">
        <Button variant="outline" onClick={handleSkip}>
          {updateProfile ? "Cancel" : "Skip"}
        </Button>
        <Button onClick={handleSubmit} disabled={loading || isEmailEditing}>
          {loading
            ? "Loading..."
            : updateProfile
            ? "Update Profile"
            : "Save & Continue"}
        </Button>
      </div>

      {/* Email Update Confirmation Dialog */}
      <EmailUpdateConfirmationDialog
        isOpen={showEmailConfirmDialog}
        onClose={handleEmailConfirmationCancel}
        onConfirm={handleEmailConfirmation}
        currentEmail={originalEmail}
        newEmail={localUserData.email}
        loading={emailChangeLoading}
      />
    </>
  );
};
