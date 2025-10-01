import { useState, useEffect } from "react";

// Define the interface for user data
interface UserData {
  name: string;
  email: string;
  phone: string;
  company_name: string;
  company_website: string;
  address: string;
  bio: string;
  profile_picture: string;
  terms_accepted: boolean;
  user_social_links: string[];
  account_type: string;
  profile_completion:any;

}

// Define the interface for user profile
interface UserProfile {
  address: string;
  bio: string;
  profile_picture: string;
  terms_accepted: boolean;
  profile_completion:any;
}

// Define the interface for stored user data
interface StoredUserData {
  name: string;
  email: string;
  phone: string;
  company_name: string;
  company_website: string;
  user_profile: UserProfile;
  user_social_links: string[];
  account_type: string;
  profile_completion:any;
}

const useUserData = () => {
  const [userData, setUserData] = useState<UserData>({
    name: "",
    email: "",
    phone: "",
    company_name: "",
    company_website: "",
    address: "",
    bio: "",
    profile_picture: "",
    terms_accepted: false,
    user_social_links: [],
    account_type: "",
    profile_completion:0
    
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const storedUserDataString = localStorage.getItem("userInfo");
    const storedUserData: StoredUserData | null = storedUserDataString
      ? JSON.parse(storedUserDataString)
      : null;
    if (storedUserData) {
      
      setUserData({
        name: storedUserData.name || "",
        email: storedUserData.email || "",
        phone: storedUserData.phone || "",
        company_name: storedUserData.company_name || "",
        company_website: storedUserData.company_website || "",
        address: storedUserData.user_profile?.address || "",
        bio: storedUserData.user_profile?.bio || "",
        profile_picture: storedUserData.user_profile?.profile_picture || "",
        terms_accepted: storedUserData.user_profile?.terms_accepted || false,
        user_social_links: storedUserData.user_social_links || [],
        account_type: storedUserData.account_type || "",
        profile_completion:storedUserData.user_profile?.profile_completion || 0
      });
    }
    setLoading(false);
  }, []);

  const updateUserData = (data: UserData) => {
    setUserData(data);
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUserData((prev:any) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSocialLinksChange = (links: string[]) => {
    setUserData((prev:any) => ({
      ...prev,
      user_social_links: links,
    }));
  };

  const handleTermsAccepted = (accepted: boolean) => {
    setUserData((prev:any) => ({
      ...prev,
      terms_accepted: accepted,
    }));
  };

  return {
    userData,
    loading,
    updateUserData,
    handleInputChange,
    handleSocialLinksChange,
    handleTermsAccepted,
  };
};

export default useUserData;
