import React, { useEffect, useState } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import Footer from "@/components/common/Footer";

const PrivacyPolicy = () => {
  const [mounted, setMounted] = useState(false);
    
    
       useEffect(() => {
          setMounted(true);
        }, []);
    if (!mounted) return null;
  return (
    <>
      <div className="pattern-bg flex-1">
        <main className="h-full flex justify-center bg-transparent">
          <div className="w-full max-w-[1500px] mx-auto p-4 sm:p-8 sm:pt-2 z-10 bg-transparent h-fit">
          <div className="w-full max-w-5xl mx-auto px-4 py-16 animate-in fade-in duration-700">
            <Card className="border border-neutral-200 shadow-sm bg-white ">
              <CardHeader className="space-y-2">
                <CardTitle className="text-3xl font-medium tracking-tight">
                  Video Watcher Privacy Policy
                </CardTitle>
                <div className="flex w-full justify-end space-x-2">
                  <span className="inline-flex h-6 items-center rounded-full bg-neutral-100 px-2.5 text-xs font-medium">
                    Last Updated: 1/17/2025
                  </span>
                </div>
                <CardDescription className="text-neutral-600">
                  Welcome to OnTrack Agent — the real estate education platform
                  designed to help you build and grow your business, on your
                  terms.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[62vh] pr-4 rounded-md">
                  <div className="space-y-8">
                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">Comments</h3>
                      <p className="text-neutral-600 leading-relaxed">
                        When visitors leave comments on the site we collect the
                        data shown in the comments form, and also the visitor's
                        IP address and browser user agent string to help spam
                        detection.
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        An anonymized string created from your email address
                        (also called a hash) may be provided to the Gravatar
                        service to see if you are using it. The Gravatar service
                        privacy policy is available here:{" "}
                        <a
                          href="https://automattic.com/privacy/"
                          className="text-blue-600 hover:text-blue-800 transition-colors underline-offset-4 hover:underline"
                        >
                          https://automattic.com/privacy/
                        </a>
                        . After approval of your comment, your profile picture
                        is visible to the public in the context of your comment.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">Media</h3>
                      <p className="text-neutral-600 leading-relaxed">
                        If you upload images to the website, you should avoid
                        uploading images with embedded location data (EXIF GPS)
                        included. Visitors to the website can download and
                        extract any location data from images on the website.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">Cookies</h3>
                      <p className="text-neutral-600 leading-relaxed">
                        If you leave a comment on our site you may opt-in to
                        saving your name, email address and website in cookies.
                        These are for your convenience so that you do not have
                        to fill in your details again when you leave another
                        comment. These cookies will last for one year.
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        If you visit our login page, we will set a temporary
                        cookie to determine if your browser accepts cookies.
                        This cookie contains no personal data and is discarded
                        when you close your browser.
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        When you log in, we will also set up several cookies to
                        save your login information and your screen display
                        choices. Login cookies last for two days, and screen
                        options cookies last for a year. If you select "Remember
                        Me", your login will persist for two weeks. If you log
                        out of your account, the login cookies will be removed.
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        If you edit or publish an article, an additional cookie
                        will be saved in your browser. This cookie includes no
                        personal data and simply indicates the post ID of the
                        article you just edited. It expires after 1 day.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">
                        Embedded content from other websites
                      </h3>
                      <p className="text-neutral-600 leading-relaxed">
                        Articles on this site may include embedded content (e.g.
                        videos, images, articles, etc.). Embedded content from
                        other websites behaves in the exact same way as if the
                        visitor has visited the other website.
                      </p>
                      <p className="text-neutral-600 leading-relaxed">
                        These websites may collect data about you, use cookies,
                        embed additional third-party tracking, and monitor your
                        interaction with that embedded content, including
                        tracking your interaction with the embedded content if
                        you have an account and are logged in to that website.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">
                        Who we share your data with
                      </h3>
                      <p className="text-neutral-600 leading-relaxed">
                        Subscribers first and last name, email, and mobile
                        number will be shared on a limited basis to Content
                        Creators IF you purchase a course or subscribe to their
                        channels.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">Your data</h3>
                      <p className="text-neutral-600 leading-relaxed">
                        For users that register on our platform, we also store
                        the personal information they provide in their user
                        profile. All users can see, edit, or delete their
                        personal information at any time. Website administrators
                        can also see and edit that information.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">
                        What rights you have over your data
                      </h3>
                      <p className="text-neutral-600 leading-relaxed">
                        If you have an account on this site, or have left
                        comments, you can request to receive an exported file of
                        the personal data we hold about you, including any data
                        you have provided to us. You can also request that we
                        erase any personal data we hold about you. This does not
                        include any data we are obliged to keep for
                        administrative, legal, or security purposes.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">
                        Where we send your data
                      </h3>
                      <p className="text-neutral-600 leading-relaxed">
                        Visitor comments may be checked through an automated
                        spam detection service.
                      </p>
                    </section>

                    <Separator className="my-4" />

                    <section className="space-y-3">
                      <h3 className="text-lg font-medium">European Users</h3>
                      <p className="text-neutral-600 leading-relaxed">
                        If you are a user in countries located in the European
                        Economic Area, Switzerland, or the United Kingdom
                        ("European User"), some special terms apply to you as
                        mentioned below.
                      </p>
                    </section>
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
          </div>
        </main>
      </div>
      <Footer/>
    </>
  );
};

export default PrivacyPolicy;
