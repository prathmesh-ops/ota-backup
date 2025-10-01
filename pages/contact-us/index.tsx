import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Instagram, Facebook, Linkedin, Twitter, Check } from "lucide-react";
import { toast } from "react-toastify";
import Api from "@/services/ApiServices";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import Footer from "@/components/common/Footer";
import { usePathname } from "next/navigation";
import { ACCOUNT_TYPE, getAccountType } from "@/constants/utils/apiUtils";

const ContactForm = () => {
     const [mounted, setMounted] = useState(false);
     const pathname = usePathname(); 
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    message: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showModal, setShowModal] = useState(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  const [errors, setErrors] = useState<any>({});

  const validForm = () => {
    let newErrors:any = {}; // Store validation errors
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/; // Basic email format validation
    const phoneRegex = /^[0-9]{10}$/; // Ensures phone is exactly 10 digits
  
    if (!formData.name) newErrors.name = "Name is required";
  
    if (!formData.email) {
      newErrors.email = "Email is required";
    } else if (!emailRegex.test(formData.email)) {
      newErrors.email = "Invalid email format";
    }
  
    if (formData.phone) {
       if (!phoneRegex.test(formData.phone)) {
      newErrors.phone = "Phone number must be 10 digits";
    }
}
  
    if (!formData.message) newErrors.message = "Message is required";
  
    setErrors(newErrors); // Update state with errors
  
    return Object.keys(newErrors).length === 0; // Return true if no errors
  };
  
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (validForm()) {
    setIsSubmitting(true);

    // Simulate form submission
    try {
      // Reset form
      const payload = {
        name: formData.name,
        email: formData.email,
        phoneNumber: formData.phone,
        message: formData.message,
      };
      const response = await Api.submitContactUsForm(payload);
      setShowModal(true);
    //   if (response.status) {
        setFormData({
          name: "",
          email: "",
          phone: "",
          message: "",
        });
        toast.success("Message sent successfully!");
    //   }
    } catch (error) {
      toast.error("Failed to send message. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
}
  };
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return (
    <>
      <div className="w-full min-h-screen bg-gray-900 flex items-center justify-center py-16 px-4">
        <div className="absolute top-0 left-0 w-full h-1/2 bg-[radial-gradient(circle,_#700617_0%,_rgba(0,0,0,1)_80%)]"></div>
        <div className="w-full max-w-4xl">
          {/* <h1 className="text-[56px] md:text-[64px] mb-8 text-center tracking-wide font-semibold animate-fade-in text-white">
            Get in <span className="">touch</span>
          </h1> */}

          <div
            className=" rounded-lg shadow-xl overflow-hidden animate-slide-up bg-[#4D454571] backdrop-blur-[380px] md:p-6 p-4"
            style={{ animationDelay: "0.2s" }}
          >
            <div className=" md:grid md:grid-cols-2 w-full">
              <div className="w-full relative flex flex-col justify-between rounded-lg overflow-hidden p-8 bg-[linear-gradient(0deg,_rgba(17,17,17,0.5),_rgba(17,17,17,0.5)),linear-gradient(180deg,_rgba(0,0,0,0)_0%,_#000_100%)] text-white">
                <div className="absolute right-0 bottom-10 flex items-center justify-center">
                  <div className="absolute w-[600px] h-[600px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slow">
                    <div className="bg-black w-full h-full rounded-full"></div>
                  </div>
                  <div className="absolute w-[450px] h-[450px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slower">
                    <div className="bg-black w-full h-full rounded-full"></div>
                  </div>
                  <div className="absolute w-[300px] h-[300px] border-[3px] border-red-500/20 bg-gradient-to-r bg-red-500/20  rounded-full animate-spin-slow" />
                </div>
                <div className="relative">
                  <h2 className="text-[30px] font-medium mb-6 font-inter text-white ">
                    Contact us
                  </h2>

                  <p className="text-gray-400 text-sm mb-8">
                    Whether you have a question, need support, or are interested
                    in a collaboration, we’d love to hear from you. Our team is
                    always ready to assist you with any inquiries.
                  </p>
                </div>

                <div className="flex gap-4 z-30">
                  <Button
                    onClick={() =>
                      typeof window !== "undefined" &&
                      window.open(
                        "https://www.facebook.com/ontrackagent",
                        "_blank"
                      )
                    }
                    variant="ghost"
                    className="text-white p-0"
                  >
                    <Facebook size={20} />
                  </Button>
                  <Button
                    onClick={() =>
                      typeof window !== "undefined" &&
                      window.open(
                        "https://www.instagram.com/ontrack_agent/",
                        "_blank"
                      )
                    }
                    variant="link"
                    className="text-white p-0"
                  >
                    <Instagram size={20} />
                  </Button>
                  <Button
                    onClick={() =>
                      typeof window !== "undefined" &&
                      window.open(
                        "https://www.twitter.com/ontrack_agent_/",
                        "_blank"
                      )
                    }
                    variant="link"
                    className="text-white p-0"
                  >
                    <Twitter size={20} />
                  </Button>
                  <Button
                    onClick={() =>
                      typeof window !== "undefined" &&
                      window.open(
                        "https://www.linkedin.com/company/ontrackagent",
                        "_blank"
                      )
                    }
                    variant="link"
                    className="text-white p-0"
                  >
                    <Linkedin size={20} />
                  </Button>
                </div>
              </div>

              <div className="w-full bg-contact-card py-8 md:px-8 px-0 text-white">
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label
                      htmlFor="name"
                      className="block text-sm text-gray-400 mb-1"
                    >
                      Name<span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="name"
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      placeholder="John Doe"
                      className="w-full bg-[#FFFFFF1A] border-0 focus:ring-contact-accent focus-visible:ring-contact-accent text-white border-1 border-solid border-[#D1D5DB33]"
                    />
                    <div> {errors.name && <p className="text-red-500 text-[12px]">{errors?.name}</p>}</div>
                  </div>

                  <div>
                    <label
                      htmlFor="email"
                      className="block text-sm text-gray-400 mb-1"
                    >
                      Email Address<span className="text-red-500">*</span>
                    </label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="you@example.com"
                      className="w-full bg-[#ffffff1a] border-0 focus:ring-contact-accent focus-visible:ring-contact-accent text-white border-1 border-solid border-[#D1D5DB33]"
                    />
                    <div>{errors.email && <p className="text-red-500  text-[12px]">{errors.email}</p>}</div> 
                  </div>

                  <div>
                    <label
                      htmlFor="phone"
                      className="block text-sm text-gray-400 mb-1"
                    >
                      Phone Number
                    </label>
                    <Input
                      id="phone"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="+1 (123) 456-7890"
                      className="w-full bg-[#ffffff1a] border-0 focus:ring-contact-accent focus-visible:ring-contact-accent text-white border-1 border-solid border-[#D1D5DB33]"
                    />
                   <div> {errors.phone && <p className="text-red-500 text-[12px]">{errors.phone}</p>}</div>
                  </div>

                  <div>
                    <label
                      htmlFor="message"
                      className="block text-sm text-gray-400 mb-1"
                    >
                      Message<span className="text-red-500">*</span>
                    </label>
                    <Textarea
                      id="message"
                      name="message"
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Your message here..."
                      className="w-full transition-colors contact-us h-28 bg-[#ffffff1a] border-0 focus:ring-contact-accent focus-visible:ring-contact-accent text-white border-1 border-solid border-[#D1D5DB33]"
                    />
                    <div>{errors.message && <p className="text-red-500 text-[12px]">{errors.message}</p>}</div>
                  </div>

                  <Button
                    type="submit"
                    className="w-full transition-colors text-white py-6"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? "Submitting..." : "Submit"}
                  </Button>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
      <Dialog open={showModal} onOpenChange={() => setShowModal(false)}>
        <DialogContent className="sm:max-w-[370px] p-6 backdrop-blur-sm  border border-border/40 shadow-lg animate-fade-in">
          <div className="flex flex-col items-center justify-center py-10 scale-fade-in">
            <div className="h-16 w-16 rounded-full bg-[rgb(28,112,69,1)] flex items-center justify-center mb-6">
              <Check className="h-10 w-10 text-white" />
            </div>
            <h3 className="text-2xl font-medium text-center mb-2">
              Thank You!
            </h3>
            <p className="text-center text-gray-800 mb-6">
              Your request has been submitted successfully. We'll get back to
              you soon.
            </p>
          </div>
        </DialogContent>
      </Dialog>
    {getAccountType()!==ACCOUNT_TYPE.CREATOR&&  <Footer/>}

    </>
  );
};

export default ContactForm;
