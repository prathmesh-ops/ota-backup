import Link from "next/link";
import { useState } from "react";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);

  const faqs = [
    {
      question: "Why should I join?",
      answer:
        "OnTrack Agent unites trainers with highly engaged real estate agents looking for new ways to grow their business.  We have a large (and growing) group of dedicated real estate agents that are looking for the exact topic you train on, they just can’t find you.  Why spend time and money on marketing your products and services when you can find a qualified audience right here at OnTrack Agent? ",
    },
    {
      question: "Is there a cost to joining?",
      answer:
        "Yes, you have several affordable options to choose from. OnTrack takes a small royalty on the products and services that you sell in our Marketplace.  All trainers must agree to the Terms of Service prior to their profile being created.",
    },
    {
      question: "How do I sell my book on the Marketplace?",
      answer:
        "This is easy!  Once you set up your Trainer Profile, you will be brought to your Profile Page.  From your Profile Page, you can either click “My Store” from the dropdown menu or click the link under Marketplace.  From there, just follow the instructions for setting up your payment settings and store policies. After that, you can add your first Product.  Once your profile is approved by the OnTrack Agent staff, then your profile will go live and your products will be ready for purchase.  ",
    },
    {
      question: "Can anyone share my content?",
      answer:
        "All content videos are hosted and remain on OnTrack Agent. You retain the copyright. Our sole goal is to help you gain exposure and become known for your market segment. Digital Rights Management (DRM) is included in your subscription of OTA. Meaning, no one can share/save your content.  ",
    },
    {
      question: "How do I set the price on my product?",
      answer:
        "You determine the price! We do recommend uploading a free introduction video to entice the audience to learn more about you and what you are teaching! ",
    },
    {
      question: "How can watchers book one-on-one’s with me?",
      answer: "You may hyperlink a calendar button in your Profile Bio.  ",
    },
    {
      question: "How do I delete my account?",
      answer:
        "If you would like your account to be fully deleted, then ple ase Contact Us and let us know that you would like to have your account fully deleted.  We will email you to confirm before we delete your account.  ",
    },
    {
      question:
        "Can I create a Creator account if I don’t have anything to sell?",
      answer:
        "OnTrack Agent is meant to be a symbiotic relationship between you and the agent you want to influence. Without supporting materials or the opportunity to learn from you one on one, it’s unlikely you will achieve favorable results. ",
    },
  ];

  const toggleFAQ = (index: any) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="mt-16">
      <h1 className="text-2xl font-bold text-white mb-3">FAQs</h1>
      <div className="bg-[#F3F4F6] rounded-lg overflow-hidden w-full p-4 border flex flex-col gap-y-2 shadow-lightShadow">
        {faqs.map((faq, index) =>
          index !== 6 ? (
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
                <div className="px-4 pb-4 text-gray-600">{faq.answer}</div>
              )}
            </div>
          ) : (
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
                  If you would like your account to be fully deleted, then please 
                  {" "} <Link
                    target="_blank"
                    className="text-blue-500"
                    href="/contact-us"
                  >
                     Contact Us
                  </Link>{" "}
                  and let us know that you would like to have your account fully deleted.  We will email you to confirm before we delete your account. 
                </div>
              )}
            </div>
          )
        )}
      </div>
    </div>
  );
};

export default FAQ;
