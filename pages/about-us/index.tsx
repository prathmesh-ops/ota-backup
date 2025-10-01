"use client";

import Footer from "@/components/common/Footer";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";
import {
  Clock,
  FileCheck,
  Users,
  Award,
  HandshakeIcon,
  ShieldCheck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

export default function Home() {
  const [mounted, setMounted] = useState(false);

  const features = [
    {
      icon: "/images/about/1.svg",
      title: "Industry-First Digital Rights Management (DRM):",
      description:
        "Your content is your intellectual property. Unlike other platforms, we protect trainers' materials with bank-level security — no piracy, no screen recording, no unauthorized sharing. Create once, earn forever.",
    },
    {
      icon: "/images/about/2.svg",
      title: "On-Demand Courses:",
      description:
        "Choose from a variety of expertly designed courses that you can take at your own pace. No more rigid schedules or forced commitments. You pick what you want to learn, when you want to learn it.",
    },
    {
      icon: "/images/about/3.svg",
      title: "Live Broadcast:",
      description: "Creators can broadcast a live session to their audience",
    },
    {
      icon: "/images/about/4.svg",
      title: "Learn from Real Experts:",
      description:
        "All of our instructors are active real estate professionals who have successfully implemented the very tactics they teach. They’ve been in your shoes and know what works because they’ve done it themselves. When you learn from us, you’re learning from those who have walked the path and achieved success.",
    },
    {
      icon: "/images/about/5.svg",
      title: "Accessibility and Flexibility:",
      description:
        "OnTrack Agent gives you easy access to high-quality education that works around your busy schedule — all at a price that makes sense for your business.",
    },
  ];
  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;
  return (
    <>
      <div className="min-h-screen bg-[#0a0a0a] text-white ">
        {/* Hero Section */}
        <div className="absolute inset-0 bg-cover bg-center opacity-20" />

        <div className="relative">
          {/* About Us Header */}
          <section className="">
            <div className="relative overflow-hidden pb-36 pt-20">
              <div className="absolute inset-0 z-10 pointer-events-none before:absolute before:bottom-0 before:left-0 before:w-full before:h-1/2 before:bg-gradient-to-b before:from-transparent before:to-[#531922]/80"></div>
              <div className="absolute right-1/2 top-1/2 flex items-center justify-center">
                <div className="absolute w-[1400px] h-[1400px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slow">
                  <div className="bg-black w-full h-full rounded-full"></div>
                </div>
                <div className="absolute w-[1000px] h-[1000px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slower">
                  <div className="bg-black w-full h-full rounded-full"></div>
                </div>
                <div className="absolute w-[600px] h-[600px] border-[3px] border-red-500/20 bg-gradient-to-r from-red-500/20 to-black rounded-full animate-spin-slow" />
              </div>
              <div className="max-w-[1700px] mx-auto px-4">
                <div className="relative mx-auto container z-10">
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.8 }}
                    className="text-center"
                  >
                    <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl bg-clip-text text-transparent bg-gradient-to-r from-white to-gray-400 pb-2">
                      Welcome to OnTrack Agent
                    </h1>
                    <p className="mt-3 mx-auto text-xl text-[#B5B5B5] md:mt-5 ">
                      where real estate education meets innovation, and your
                      success story begins.
                    </p>
                  </motion.div>
                </div>
              </div>
            </div>
          </section>
          {/* Our Story */}
          <section className="py-16 bg-white md:px-20">
            <h2 className="text-[32px] font-bold max-w-[1700px] mx-auto px-4 bg-white mb-4 bg-clip-text text-black">
              From Vision to Reality:
            </h2>
            <div className="max-w-[1700px] mx-auto px-4">
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.8 }}
                className="lg:grid lg:grid-cols-2 lg:gap-12 items-center"
              >
                <div className="mb-8 lg:mb-0">
                  <h2 className="text-[32px] font-bold mb-4 bg-clip-text text-black">
                    Our Journey
                  </h2>
                  <p className="text-gray-500 text-lg leading-relaxed">
                    In 2021, industry veteran Shelley Zavitz saw a gap in real
                    estate education. Agents were drowning in overpriced
                    courses, celebrity trainers who hadn't sold a home in years,
                    and rigid programs that didn't fit real life. Her solution?
                    OnTrack Agent — the first streaming platform that delivers
                    real, actionable training from agents who actually practice
                    what they preach.
                  </p>
                  <p className="text-gray-500 text-lg leading-relaxed mt-4">
                    Fast forward to 2024: Enter{" "}
                    <Link
                      className="text-blue-600"
                      href="https://www.linkedin.com/in/eleni-sommerschield/"
                    >
                      Eleni Sommerschield
                    </Link>
                    , our visionary CEO. With her development team, Eleni didn't
                    just update OTA — she revolutionized it. The May 2025
                    relaunch transformed us from a simple learning platform to a
                    complete ecosystem where trainers protect their content,
                    agents accelerate their careers, and success becomes
                    scalable. Joining the leadership team is{" "}
                    <Link
                      className="text-blue-600"
                      href="https://www.linkedin.com/in/marcijames/"
                    >
                      Marci James
                    </Link>{" "}
                    as CMO, bringing fresh strategies to connect our community.
                  </p>
                </div>
                <div className="relative h-64 lg:h-96 rounded-xl overflow-hidden">
                  <div className="relative w-full h-full">
                    <Image
                      src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&q=80"
                      alt="Team collaboration"
                      fill
                      className="object-cover transform hover:scale-105 transition-transform duration-500"
                      loading="lazy"
                      unoptimized
                    />
                  </div>
                </div>
              </motion.div>
            </div>
          </section>

          {/* What We Offer Grid */}
          <section className="py-16 md:px-20 bg-[#F2F4F8]">
            <div className="max-w-[1700px] mx-auto px-4">
              <div className="text-[32px] font-semibold text-black font-inter mb-8">
                What Makes Us Different
              </div>
              <div className=" mx-auto">
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
                  {features.splice(0, 3).map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, scale: 1 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.01 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card className="p-6 h-full bg-[#FFFFFF] duration-500 backdrop-blur-sm  transition-colors">
                        <div className="flex items-center mb-4">
                          <div className="p-2 bg-white/10 rounded-lg text-white">
                            {feature.icon}
                            <Image
                              src={feature.icon}
                              width={94}
                              height={94}
                              alt="animate"
                            />
                          </div>
                        </div>
                        <h3 className="text-[24px] font-bold mb-2 text-[#21272A]">
                          {feature.title}
                        </h3>
                        <p className="text-[#21272A] text-[18px]">
                          {feature.description}
                        </p>
                      </Card>
                    </motion.div>
                  ))}
                </div>
                <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-2 mt-8">
                  {features.slice(-2).map((feature, index) => (
                    <motion.div
                      key={feature.title}
                      initial={{ opacity: 0, scale: 1 }}
                      whileInView={{ opacity: 1, scale: 1 }}
                      whileHover={{ scale: 1.01 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5 }}
                    >
                      <Card className="p-6 h-full bg-[#ffffff] duration-500 backdrop-blur-sm border-[#DDE1E6] transition-colors">
                        <div className="flex items-center mb-4">
                          <div className="p-2 bg-white/10 rounded-lg text-white">
                            {/* If feature.icon is a React component (e.g., an SVG) */}
                            {typeof feature.icon === "string" ? (
                              <Image
                                src={feature.icon}
                                width={94}
                                height={94}
                                alt="animate"
                              />
                            ) : (
                              feature.icon
                            )}
                          </div>
                        </div>
                        <h3 className="text-[24px] font-bold mb-2 text-[#21272A]">
                          {feature.title}
                        </h3>
                        <p className="text-[#21272A] text-[18px]">
                          {feature.description}
                        </p>
                      </Card>
                    </motion.div>
                  ))}
                </div>
              </div>
            </div>
          </section>

          {/* Our Commitment */}
          <section className="py-16 md:px-20 bg-white">
            <div className="max-w-[1700px] mx-auto px-4">
              <div className="text-[32px] font-semibold font-inter mb-8 text-black">
                Our Mission: Democratizing Real Estate Excellence
              </div>

              <div className=" mx-auto">
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 1 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8 }}
                  className="lg:grid lg:grid-cols-2 lg:gap-12 items-center"
                >
                  <div className="relative h-64 lg:min-h-full rounded-xl overflow-hidden mb-8 lg:mb-0">
                    <div className="relative w-full h-full">
                      <Image
                        src="https://images.unsplash.com/photo-1553877522-43269d4ea984?auto=format&fit=crop&q=80"
                        alt="Professional commitment"
                        fill
                        className="object-cover transform hover:scale-105 transition-transform duration-500"
                        loading="lazy"
                        unoptimized
                      />
                    </div>
                  </div>
                  <div className="lg:pl-8">
                    <p className="text-gray-500 text-lg leading-relaxed mb-8 w-4/5">
                      <div>
                        <p>
                          We're breaking down the barriers between you and
                          success. Whether you're with a boutique brokerage or a
                          national franchise, whether you're closing your first
                          deal or your thousandth,{" "}
                          <strong>OnTrack Agent</strong> brings world-class
                          training to your fingertips.
                        </p>

                        <p className="py-4">
                          <strong>Gone are the days of:</strong>
                        </p>
                        <ul className="list-disc pl-12">
                          <li>Flying across the country for a conference</li>
                          <li>Paying thousands for outdated DVDs</li>
                          <li>
                            Sitting through 8-hour seminars that could've been
                            an email
                          </li>
                          <li>Watching your training materials get pirated</li>
                        </ul>

                        <p className="py-4">
                          Welcome to the future of real estate education —{" "}
                          <strong>personalized, protected, and proven</strong>.
                        </p>

                        <p>
                          <strong>Ready to get on track?</strong> Join thousands
                          of agents and hundreds of trainers who are already
                          transforming their businesses with OnTrack Agent.
                        </p>
                      </div>
                    </p>
                  </div>
                </motion.div>
              </div>
            </div>
          </section>
        </div>
      </div>
      <Footer />
    </>
  );
}
