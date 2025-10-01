import React, { useEffect, useRef, useState } from "react";
import {
  Form,
  FormField,
  FormItem,
  FormControl,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

import { useForm } from "react-hook-form";
import useUserData from "@/customHooks/useUserData";
import ImageCropper from "@/components/custom/ImageCropper/ImageCropper";
import Image from "next/image";
import {
  dataURLtoBlob,
  fetchPresignedUrl,
  isDataURL,
  uploadFileToPresignedUrl,
} from "@/utils/imageUtils";
import { v4 as uuidv4 } from "uuid";
import Compressor from "compressorjs";
import { toast } from "react-toastify";
import Api from "@/services/ApiServices";
import { useRouter } from "next/router";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PaymentHistoryWatcher from "./paymentHistoryWatcher";
import EmailUpdateConfirmationDialog from "@/components/common/EmailUpdateConfirmationDialog";
import { Edit, Check, X } from "lucide-react";

const WatcherProfile = ({ watcher, onBack }: any) => {
  const router = useRouter();

  const userData =
    typeof window !== "undefined" && localStorage.getItem("userInfo")
      ? JSON.parse(localStorage.getItem("userInfo") || "")
      : "";
  const [imageSrc, setImageSrc] = useState(userData?.profile_picture || null);
  const [croppedImage, setCroppedImage] = useState<any>(null);
  const [isCropping, setIsCropping] = useState(false);
  const [loading, setLoading] = useState(false); // Add loading state
  const [uploadedImageUrl, setUploadedImageUrl] = useState<any>(null);
  const [isUploading, setIsUploading] = useState(false); // Add upload status state
  const fileInputRefWatcher = useRef<HTMLInputElement>(null);
  const [localUserData, setLocalUserData] = useState({ ...userData });
  const [errors, setErrors] = useState({
    profilePicture: "",
    name: "",
    phone: "",
  });
  const isMounted = useRef(false);

  // Email update states
  const [originalEmail, setOriginalEmail] = useState(userData?.email || "");
  const [showEmailConfirmDialog, setShowEmailConfirmDialog] = useState(false);
  const [emailChangeLoading, setEmailChangeLoading] = useState(false);
  const [isEmailEditing, setIsEmailEditing] = useState(false);
  const [tempEmail, setTempEmail] = useState(userData?.email || "");

useEffect(() => {
  if (!isMounted.current) {
    isMounted.current = true;
    const currentUserData = watcher || userData;
    setLocalUserData(currentUserData);
    setOriginalEmail(currentUserData?.email || "");
    setTempEmail(currentUserData?.email || "");
  }
}, [userData, watcher]);
  
  useEffect(() => {
    //
    //   setImageSrc(userData?.user_profile?.profile_picture);
    setCroppedImage(localUserData?.user_profile?.profile_picture);
    //   setLocalUserData(userData );
  }, [localUserData]);
  const formatPhoneNumber = (value: string) => {
    // Allow + at the beginning and - for formatting
    // Remove any characters that are not digits, +, or -
    const cleaned = value.replace(/[^\d+\-]/g, "");

    // Ensure we only have one + at the beginning
    let formatted = cleaned;
    if (cleaned.indexOf('+') > 0) {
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
      phone: "",
    };

    // Validate profile picture
    if (croppedImage?.startsWith("data:image")) {
      const blob = await dataURLtoBlob(croppedImage);
      if (blob.size > 5 * 1024 * 1024) {
        newErrors.profilePicture = "Profile picture size should be up to 5MB.";
      }
    }

    // Validate name
    if (!localUserData.name) {
      newErrors.name = "Name is required.";
    }

    // Validate phone
    const phoneRegex = /^[+]?[\d\-]{1,20}$/; // Up to 20 characters (plus sign, digits, and hyphens)

    if (!localUserData.phone) {
      newErrors.phone = "Phone number is required.";
    } else if (!phoneRegex.test(localUserData.phone) || localUserData.phone.length > 20) {
      newErrors.phone = "Please enter a valid phone number (max 20 characters including + and -).";
    }

    setErrors(newErrors);
    return Object.values(newErrors).every((error) => error === "");
  };
  const onSubmit = async (data: any) => {
    setLoading(true); // Set loading to true

    const isValid = await validateForm();
    if (!isValid) {
      // toast.error("Please fix the errors in the form.");
      setLoading(false); // Set loading to true

      return;
    }
    if (isUploading) {
      toast.warning("Image upload is in progress. Please wait.");
      setLoading(false); // Set loading to true

      return;
    }

    // Check if email has changed and show confirmation dialog
    if (localUserData.email !== originalEmail) {
      setLoading(false);
      setShowEmailConfirmDialog(true);
      return;
    }
    try {
      const updatedUserData = {
        ...localUserData,
        ...(uploadedImageUrl ? { profile_picture: uploadedImageUrl } : {}),
      };
      const { account_type, email, ...rest } = updatedUserData;
      let response;
      if (watcher) {
        response = await Api.updateUserProfileAdmin(localUserData?.id, rest);
      } else {
        response = await Api.updateUserProfile(rest);
      }

      const updatedUserDataFfter = {
        ...response.data,
        email: userData.email,
        user_profile: {
          ...response.data.user_profile,
          ...(uploadedImageUrl ? { profile_picture: uploadedImageUrl } : {}),
        },
      };
      toast.success("Profile updated successfully.");
      if (watcher) {
        router.reload();
      } else {
        router.push("/");
      }
      // updateUserData(updatedUserDataFfter);
      localStorage.setItem("userInfo", JSON.stringify(updatedUserDataFfter));
    } catch (e) {
      toast.error("Error uploading form");
    } finally {
      setLoading(false); // Set loading to false
    }
  };

  const handleEmailConfirmation = async () => {
    setEmailChangeLoading(true);
    const updatedUserData = {
        ...localUserData,
        ...(uploadedImageUrl ? { profile_picture: uploadedImageUrl } : {}),
      };
      const { account_type, ...rest } = updatedUserData;
      let response;

    try {
       if (watcher) {
        response = await Api.updateUserProfileAdmin(localUserData?.id, rest);
      } else {
        response = await Api.updateUserProfile(rest);
      }

      if (response.status) {
        setShowEmailConfirmDialog(false);
        toast.success("Email sent to new email address!");

        // Redirect to OTP verification page
        // router.push(`/auth/verify-email-change?newEmail=${encodeURIComponent(localUserData.email)}&currentEmail=${encodeURIComponent(originalEmail)}`);
      } else {
        toast.error(response.data?.message || "Failed to send OTP. Please try again.");
      }
    } catch (error) {
      toast.error("Failed to send OTP. Please try again.");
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
  };

  const handleEmailCancel = () => {
    setIsEmailEditing(false);
    setTempEmail(localUserData.email);
  };

  const handleEmailUpdate = () => {
    // Validate email
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!tempEmail) {
      toast.error("Email is required.");
      return;
    } else if (!emailRegex.test(tempEmail)) {
      toast.error("Please enter a valid email address.");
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
        error(err) {

        },
      });
    } else {

    }
    if (fileInputRefWatcher.current) {
      fileInputRefWatcher.current.value = ""; // Reset the input value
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

      setCroppedImage(s3Url);

      setIsUploading(false); // Set upload status to false
    }
  };

  const handleCloseCropper = () => {
    setIsCropping(false);
    setImageSrc(null);
  };
  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setLocalUserData((prev: any) => ({
      ...prev,
      [name]: value,
    }));
  };

  return (
    <div className="mt-16">
      <Tabs
        defaultValue="account"
        className="relative bg-white rounded-lg shadow-md pt-2"
      >
        <div className=" px-4 border-b border-[#E5E7EB]">
          <TabsList className={`grid grid-cols-2 h-fit gap-2 pb-0 w-[230px] ${watcher ? "hidden":""}`}>
            <TabsTrigger
              value="account"
              className="text-sm !max-w-[100px] font-medium pb-2"
            >
              <div>Profile</div>
            </TabsTrigger>
            <TabsTrigger
              value="about"
              className="text-sm font-medium pb-2 !max-w-[100px]"
            >
              Purchase History
            </TabsTrigger>
          </TabsList>
        </div>
        <TabsContent value="account">
          <div className="flex mt-10 justify-center w-full h-[650px]">
            <div className=" min-w-fit h-fit md:max-w-md max-w-full w-full sm:p-8 p-4">
              <div className="flex flex-col min-w-fit items-center">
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
                        loading="lazy"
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
                      ref={fileInputRefWatcher}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                    <button
                      className="absolute bottom-0 right-0 bg-red-500 text-white rounded-full p-2"
                      onClick={() => fileInputRefWatcher.current?.click()}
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
                        imageSrc={imageSrc || ""}
                        aspect={1}
                        shape="circle"
                        onCropComplete={handleCropComplete}
                        onClose={handleCloseCropper}
                      />
                    </div>
                  )}
                </div>

                <div className="mt-6 w-full">
                  <label
                    htmlFor="name"
                    className="block text-sm font-medium font-inter text-gray-700 mb-1"
                  >
                    Name
                  </label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Enter Your Name"
                    className={`sm:w-[472px] w-full 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring focus:ring-primary-default shadow-input`}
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
                  />
                  {errors.name && (
                    <p className="text-red-500 text-sm mt-1">{errors.name}</p>
                  )}
                </div>
                <div className="mt-6 w-full">
                  <label
                    htmlFor="email"
                    className="block text-sm font-medium font-inter text-gray-700 mb-1"
                  >
                    Email
                  </label>

                  <div className="flex items-center space-x-2">
                    {isEmailEditing ? (
                      <>
                        <Input
                          id="email"
                          type="email"
                          placeholder="Enter Your Email"
                          className="flex-1 2xl:h-11 h-10 p-3 border border-[#D1D5DB] rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-default shadow-input"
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
                </div>
                <div className="mt-6 w-full">
                  <label
                    htmlFor="phone-number"
                    className="block text-sm font-medium  text-gray-700 mb-1"
                  >
                    Phone Number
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
                                <p className="text-gray-500 text-xs mt-1">Format: +xx-xxx-xxx-xxxx (max 20 characters)</p>
                              )}
                </div>
                {/* Buttons */}
                <div className="flex w-full justify-end gap-4 mt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg"
                    onClick={() => (watcher ? onBack() : router.push("/"))}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="default"
                    onClick={onSubmit}
                    className="px-4 py-2 text-white bg-primary-default rounded-lg"
                    disabled={loading || isEmailEditing}
                  >
                    {loading ? "Saving..." : "Update Profile"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
        <TabsContent value="about">
          <PaymentHistoryWatcher />
        </TabsContent>
      </Tabs>

      {/* Email Update Confirmation Dialog */}
      <EmailUpdateConfirmationDialog
        isOpen={showEmailConfirmDialog}
        onClose={handleEmailConfirmationCancel}
        onConfirm={handleEmailConfirmation}
        currentEmail={originalEmail}
        newEmail={localUserData.email}
        loading={emailChangeLoading}
      />
    </div>
  );
};

export default WatcherProfile;
