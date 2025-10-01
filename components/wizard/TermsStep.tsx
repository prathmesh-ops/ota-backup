import { useEffect, useState, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useRouter } from "next/router";
import useUserData from "@/customHooks/useUserData";
import Api from "@/services/ApiServices";

interface TermsStepProps {
  onNext: () => void;
}

export const TermsStep = ({ onNext }: TermsStepProps) => {
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(false); // Add loading state
  const { userData } = useUserData();
  const router = useRouter();

  useEffect(() => {
    setAccepted(userData?.terms_accepted || false);
  }, [userData?.terms_accepted]);


  const handleAcceptChange = (e: boolean) => {
    setAccepted(e);
  };

  useEffect(() => {
  }, [accepted]);

  const handleTermsCancel = () => {
    setAccepted(false);
    router.push('/video-creator-dashboard');
  };

  const handleNext = useCallback(async () => {
    setLoading(true); // Set loading to true
    try {
      const updatedData = {
        ...userData,
        terms_accepted: true,
      };
      const { account_type, email, ...rest } = updatedData;

      const response = await Api.updateUserProfile(rest);
      const updatedUserData = {
        ...response.data,
      };

      localStorage.setItem("userInfo", JSON.stringify(updatedUserData));

      onNext();
    } catch (error) {
    } finally {
      setLoading(false); // Set loading to false
    }
  }, [userData, onNext]);

  return (
    <div className="animate-fade-in">
      <h2 className="text-2xl font-bold px-8 py-5">
        Accept Terms & Conditions
      </h2>
      <div className="h-fit w-full sm:p-8 p-2 pt-0 pb-4">
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">Terms of Service</h3>
          <p className="text-sm text-[#64748B]">
            These Terms of Service ("Terms") govern your access to and use of the OnTrack Agent website and application (collectively, the "Platform"). By accessing or using the Platform, you agree to be bound by these Terms. If you do not agree to these Terms, please do not use the Platform.
          </p>
          {/* <p className="text-sm text-[#64748B]">
            Use of the Service (including access to the Content) is subject to
            compliance with these Terms of Service which incorporate by
            reference our Privacy Policy available here (&apos;Privacy Policy&apos;). You
            agree that by accessing the Service, you have read, understood, and
            agree to be bound by all of these Terms of Service.
          </p>
          <p className="text-sm text-[#64748B]">
            Supplemental Terms of Service or documents that may be posted on our
            website from time to time are hereby expressly incorporated herein
            by reference. We reserve the right, in our sole discretion, to make
            changes or modifications to these Terms of Service at any time and
            for any reason.
          </p> */}
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">1. Service Description</h3>
          <p className="text-sm text-[#64748B]">
            OnTrack Agent is an online learning platform that provides real estate professionals with access to a variety of educational resources, including on-demand courses, real-time advice, and expert instructors. The Platform is designed to help real estate agents build and grow their businesses.
          </p>

        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">2. Eligibility</h3>
          <p className="text-sm text-[#64748B]">
            The Platform is available to individuals who are 18 years of age or older. By using the Platform, you represent and warrant that you meet these eligibility requirements.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">3. Account Registration</h3>
          <p className="text-sm text-[#64748B]">
            In order to access certain features of the Platform, you will be required to create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account. You agree to notify OnTrack Agent immediately of any unauthorized use of your account.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">4. Intellectual Property</h3>
          <p className="text-sm text-[#64748B]">
            The Platform and all content, materials, and other information contained therein are the property of OnTrack Agent or its licensors and are protected by applicable copyright, trademark, and other intellectual property laws. You may not reproduce, distribute, modify, transmit, or otherwise use any content from the Platform without prior written permission from OnTrack Agent.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">5. Use Restrictions</h3>
          <p className="text-sm text-[#64748B]">
            You may use the Platform only for lawful purposes and in accordance with these Terms. You agree not to:
            <ul>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to engage in any illegal or harmful activity;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to violate the rights of others, including their privacy rights;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to send unsolicited or spam emails;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to impersonate any person or entity;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to interfere with the operation of the Platform or any other website;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to collect or store personal information about others without their consent;
              </li>
              <li className="list-disc ml-5 mt-2">
                Use the Platform to engage in any other activity that OnTrack Agent deems to be inappropriate or harmful.
              </li>
            </ul>
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">Apple FairPlay Compliance</h3>
          <p className="text-sm text-[#64748B]">
            By using our platform, you agree to the terms of Apple FairPlay DRM. Any attempt to bypass its protections is a violation of these terms and may result in account termination and legal consequences.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">6. Termination</h3>
          <p className="text-sm text-[#64748B]">
            OnTrack Agent may terminate your access to the Platform at any time, without notice, for any reason, including violation of these Terms.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">7. Removal of Content</h3>
          <p className="text-sm text-[#64748B]">
            When a Content Creator (CC)'s subscription for OnTrack Agent (OTA) has expired or ended voluntarily (meaning they requested to cancel), we will take the following steps:
            <ul>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                No New Purchases: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">New purchases will not be allowed for the CC’s content. Depending on the size of storage, there may be a hold on the final payout or a cancellation fee.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Channel Tagging: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">On the same day the subscription ends, the CC’s Channel will be tagged as "Leaving Soon," with a note indicating the number of days until the content is removed.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Push Notification to Subscribers: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">A push notification will be sent to any current OnTrack Agent learner subscriber informing them that the Channel will be leaving in 30 days.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Email Notification to Subscribers: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">An email will also be sent to any current OnTrack Agent learner subscriber notifying them that the Channel will be leaving in 30 days.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Subscriber Access Hold: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">On the 30th day after the CC’s subscription ends, any current OnTrack Agent learner subscriber access to the Channel will be suspended, with the exception of those who have made a prior purchase, who will retain access until the official removal date.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Library Removal: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">On the 31st day after the CC’s OTA subscription expires, the content will be removed from all OnTrack Agent libraries.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Content Deletion: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">On the 35th day after the CC’s OTA subscription expires, the content will be deleted from the OTA platform.</span>
              </li>
              <li className="list-disc ml-5 mt-2 font-bold text-black">
                Delisting Non purchased Content: &nbsp;
                <span className="text-sm text-[#64748B] font-medium">If you have posted content that has not been purchased or consumed by a user, you may choose to delist it from the OnTrack Agent platform. However, if you have already been paid for that content, you cannot remove it from the platform. Once payment has been made for the content, it will remain accessible to users who have purchased or consumed it, even if you choose to delist it.</span>
              </li>
            </ul>
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">8. Disclaimer of Warranties</h3>
          <p className="text-sm text-[#64748B]">
            The Platform is provided "as is" and without any warranties, express or implied, including, but not limited to, warranties of merchantability, fitness for a particular purpose, and non-infringement. OnTrack Agent does not warrant that the Platform will be error-free, uninterrupted, or secure.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">9. Limitation of Liability</h3>
          <p className="text-sm text-[#64748B]">
            In no event shall OnTrack Agent be liable for any damages whatsoever, including, but not limited to, direct, indirect, incidental, special, consequential, or exemplary damages, arising from your use of or inability to use the Platform, even if OnTrack Agent has been advised of the possibility of such damages.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">10. Indemnification</h3>
          <p className="text-sm text-[#64748B]">
            You agree to indemnify and hold harmless OnTrack Agent and its affiliates, officers, directors, employees, agents, and licensors from any and all claims, losses, damages, liabilities, costs, and expenses, including reasonable attorneys' fees, arising from or related to your use of the Platform, your violation of these Terms, or your violation of any applicable laws or regulations.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">11. Governing Law</h3>
          <p className="text-sm text-[#64748B]">
            These Terms shall be governed by and construed in accordance with the laws of the State of Oregon, without giving effect to any principles of conflicts of law.
          </p>
        </div>
        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">12. Changes to Terms</h3>
          <p className="text-sm text-[#64748B]">
            OnTrack Agent may modify these Terms from time to time. Any changes will be posted on the Platform. Your continued use of the Platform after any changes are made will constitute your acceptance of those changes.
          </p>
        </div>

        <div className="space-y-3 mb-5">
          <h3 className="text-xl font-semibold">13. Contact Us</h3>
          <p className="text-sm text-[#64748B]">
            If you have any questions about these Terms, please contact us at info@ontrackagent.com.
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Checkbox
            className="w-6 h-6 rounded-lg"
            id="terms"
            checked={accepted}
            onCheckedChange={handleAcceptChange}
          />
          <label
            htmlFor="terms"
            className="text-[15px] text-black font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
          >
            Please Accept Terms & Conditions
          </label>
        </div>
      </div>
      <hr />
      <div className="flex justify-end flex-wrap gap-4 px-8 py-4">
        <Button variant="outline" onClick={handleTermsCancel}>Cancel</Button>
        <Button onClick={handleNext} disabled={!accepted || loading}>
          {loading ? 'Loading...' : 'Accept Terms & Conditions'}
        </Button>
      </div>
    </div>
  );
};
