import Footer from "@/components/common/Footer";
import { Accordion, AccordionItem } from "@/components/ui/accordion";
import Link from "next/link";
import { useEffect, useState } from "react";

const faqs = [
  {
    category: "Agent FAQs",
    questions: [
      {
        question: "Why should I join?",
        answer:
          "OnTrack Agent connects Real Estate Agents that are working on bettering their craft and best practices with qualified professional trainers who can help them do it. Each trainer is vetted by the staff at OnTrack Agent to ensure that only top quality trainers are part of our community. OnTrack Agent puts the power with the agents and demands excellence from our trainers. Only great content is rewarded.",
      },
      {
        question:
          "How long does it take to sign up and start finding training?",
        answer:
          "It takes about a minute. Once you register, you can immediately start exploring!",
      },
      {
        question: "Privacy Issues",
        answer:
          "OnTrack Agent does not sell or share any of your information with any other entities. Your chosen trainer will have access to your information. Otherwise, all data is kept within the OnTrack Agent ecosystem.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "If you would like your account to be fully deleted, then please Contact Us and let us know that you would like to have your account fully deleted. We will email you to confirm before we delete your account.",
      },
    ],
  },
  {
    category: "Trainer FAQs",
    questions: [
      {
        question: "Why should I join?",
        answer:
          "OnTrack Agent unites trainers with highly engaged real estate agents looking for new ways to grow their business. We have a large (and growing) group of dedicated real estate agents that are looking for the exact topic you train on, they just can’t find you. Why spend time and money on marketing your products and services when you can find a qualified audience right here at OnTrack Agent?",
      },
      {
        question: "Is there a cost to joining?",
        answer:
          "Yes, you have several affordable options to choose from. OnTrack takes a small royalty on the products and services that you sell in our Marketplace. All trainers must agree to the Terms of Service prior to their profile being created.",
      },
      {
        question: "How do I sell my book on the Marketplace?",
        answer:
          "This is easy! Once you set up your Trainer Profile, you will be brought to your Profile Page. From your Profile Page, you can either click 'My Store' from the dropdown menu or click the link under Marketplace. From there, just follow the instructions for setting up your payment settings and store policies. After that, you can add your first Product. Once your profile is approved by the OnTrack Agent staff, then your profile will go live and your products will be ready for purchase.",
      },
      {
        question: "Can anyone share my content?",
        answer:
          "All content videos are hosted and remain on OnTrack Agent. You retain the copyright. Our sole goal is to help you gain exposure and become known for your market segment. Digital Rights Management (DRM) is included in your subscription of OTA. Meaning, no one can share/save your content.",
      },
      {
        question: "How do I set the price on my product?",
        answer:
          "You determine the price! We do recommend uploading a free introduction video to entice the audience to learn more about you and what you are teaching!",
      },
      {
        question: "How can watchers book one-on-one’s with me?",
        answer: "You may hyperlink a calendar button in your Profile Bio.",
      },
      {
        question: "How do I delete my account?",
        answer:
          "If you would like your account to be fully deleted, then please Contact Us and let us know that you would like to have your account fully deleted. We will email you to confirm before we delete your account.",
      },
      {
        question:
          "Can I create a Creator account if I don’t have anything to sell?",
        answer:
          "OnTrack Agent is meant to be a symbiotic relationship between you and the agent you want to influence. Without supporting materials or the opportunity to learn from you one-on-one, it’s unlikely you will achieve favorable results.",
      },
    ],
  },
];

export default function FAQs() {
  const [openIndex, setOpenIndex] = useState(null);
  const [mounted, setMounted] = useState(false);
    
    
       useEffect(() => {
          setMounted(true);
        }, []);
    if (!mounted) return null;
  const toggleFAQ = (index: any) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <>
      <div className="pattern-bg flex-1 pt-2">
        <main className="h-full flex justify-center bg-transparent">
          <div className="w-full max-w-[1500px] mx-auto p-4 bg-transparent z-10  h-fit">
            <div className="mt-2">
              <h1 className="text-2xl font-bold text-white mb-3">FAQs</h1>
              <div className="bg-[#F3F4F6] rounded-lg overflow-hidden w-full p-4 border flex flex-col gap-y-2 shadow-lightShadow">
                {faqs.map((section, index1) => (
                  <div key={index1} className="mb-6">
                    <h2 className="text-xl font-semibold mb-3">
                      {section.category}
                    </h2>
                    {section?.questions.map((faq, index) => {
                      let customAnswer: any = faq.answer;

                      // If index1 === 1, modify answer based on index 7
                      if (index1 === 1 && index === 6) {
                        customAnswer = (
                          <>
                            If you would like your account to be fully deleted,
                            then please{" "}
                            <Link
                              target="_blank"
                              className="text-blue-500"
                              href="/contact-us/"
                            >
                              Contact Us
                            </Link>{" "}
                            and let us know that you would like to have your
                            account fully deleted. We will email you to confirm
                            before we delete your account.
                          </>
                        );
                      }

                      // If index1 !== 1, modify answer based on index 3
                      if (index1 !== 1 && index === 3) {
                        customAnswer = (
                          <>
                            If you would like your account to be fully deleted,
                            then please{" "}
                            <Link
                              target="_blank"
                              className="text-blue-500"
                              href="/contact-us"
                            >
                              Contact Us
                            </Link>{" "}
                            and let us know that you would like to have your
                            account fully deleted. We will email you to confirm
                            before we delete your account.
                          </>
                        );
                      }

                      return (
                        <div key={index} className="border-b border-[#E5E7EB]">
                          <button
                            onClick={() => toggleFAQ(index)}
                            className="w-full text-left py-4 px-2 flex justify-between items-center focus:outline-none"
                          >
                            <span className="text-lg font-medium text-gray-700">
                              {faq.question}
                            </span>
                            <svg
                              className={`w-6 h-6 text-gray-500 transition-transform duration-200 ${
                                openIndex === index ? "rotate-180" : ""
                              }`}
                              fill="none"
                              stroke="currentColor"
                              viewBox="0 0 24 24"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth="2"
                                d="M19 9l-7 7-7-7"
                              ></path>
                            </svg>
                          </button>
                          {openIndex === index && (
                            <div className="px-4 pb-4 text-gray-600">
                              {customAnswer}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
      <Footer/>
    </>
  );
}
