import Link from "next/link";
import { useEffect, useState } from "react";

const FAQ = () => {
  const [openIndex, setOpenIndex] = useState(null);
const [mounted, setMounted] = useState(false);
  
  
     useEffect(() => {
        setMounted(true);
      }, []);
  if (!mounted) return null;
  const faqs = [
    {
      question: "Why should I join?",
      answer:
        "OnTrack Agent connects Real Estate Agents that are working on bettering their craft and best practices with qualified professional trainers who can help them do it. Each trainer is vetted by the staff at OnTrack Agent to ensure that only top quality trainers are part of our community. OnTrack Agent puts the power with the agents and demands excellence from our trainers. Only great content is rewarded. ",
    },
    {
      question: "How long does it take to sign up and start finding training?",
      answer: "It takes about a minute.  Once you register, you can immediately start exploring!",
    },
    {
      question: "Privacy Issues",
      answer: "OnTrack Agent does not sell or share any of your information with any other entities.  Your chosen trainer will have access to your information. Otherwise, all data is kept within the OnTrack Agent ecosystem.",
    },
    {
      question: "How do I delete my account?",
      answer: "If you would like your account to be fully deleted, then please Contact Us and let us know that you would like to have your account fully deleted.  We will email you to confirm before we delete your account. ",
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
        index!==3?(
          <div key={index} className="border-b border-[#E5E7EB]">
            <button
              onClick={() => toggleFAQ(index)}
              className="w-full text-left py-4 px-2 flex justify-between items-center focus:outline-none"
            >
              <span className="text-lg font-medium text-gray-700">
                {faq.question}
              </span>
              <svg
                className={`w-6 h-6 text-gray-500 transition-transform duration-200 ${openIndex === index ? "rotate-180" : ""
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
        ):(
            <div key={index} className="border-b border-[#E5E7EB]">
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full text-left py-4 px-2 flex justify-between items-center focus:outline-none"
              >
                <span className="text-lg font-medium text-gray-700">
                  {faq.question}
                </span>
                <svg
                  className={`w-6 h-6 text-gray-500 transition-transform duration-200 ${openIndex === index ? "rotate-180" : ""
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
                <div className="px-4 pb-4 text-gray-600">If you would like your account to be fully deleted, then please <Link target="_blank" className="text-blue-500" href="/contact-us">Contact Us</Link> and let us know that you would like to have your account fully deleted.  We will email you to confirm before we delete your account. </div>
              )}
            </div>
          ))}
      </div>
    </div>

  );
};

export default FAQ;
