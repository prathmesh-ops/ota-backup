import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, FileText, Shield } from "lucide-react";

const TermsOfServiceCreator = () => {
  const [accepted, setAccepted] = useState(false);
  const lastUpdated = "5/13/2025";

  return (
    <Card className="w-full max-w-4xl mx-auto border shadow-lg">
      <CardHeader className="bg-primary/5">
        <div className="flex items-center gap-2">
          <Shield className="h-6 w-6 text-primary" />
          <CardTitle className="text-2xl font-bold">OnTrack Agent Terms of Service</CardTitle>
        </div>
        <CardDescription className="text-sm">
          Last Updated {lastUpdated}
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6">
        <div className="mb-4">
          <p className="text-lg font-medium mb-2">
            OnTrack Agent helps real estate professionals learn and grow!
          </p>
          <p className="text-muted-foreground mb-4">
            These terms govern how we operate to provide the best experience possible while achieving the goals of our mission.
          </p>
        </div>

        <ScrollArea className="h-[60vh] pr-4 rounded-md border">
          <div className="p-4">
            <section className="mb-6">
              <h3 className="text-lg font-semibold mb-2">Agreement to Terms</h3>
              <p className="mb-3">
                These Terms of Service constitute a legally binding agreement made between you, whether personally or on behalf of an entity ("you") and OnTrack Agent LLC ("we," "us" or "our"), concerning your access to and use of the OnTrack Agent website and application, and the products, services, and features we make available to you (collectively, the "Platform").
              </p>
              <p className="mb-3">
                Use of the Service (including access to the Content) is subject to compliance with these Terms of Service which incorporate by reference our Privacy Policy available here: <a href="https://ontrackagent.com/privacy" className="text-primary hover:underline">https://ontrackagent.com/privacy</a>. You agree that by accessing the Service, you have read, understood, and agree to be bound by all of these Terms of Service.
              </p>
              <p className="mb-3">
                Supplemental Terms of Service or documents that may be posted on our website from time to time are hereby expressly incorporated herein by reference. We reserve the right, in our sole discretion, to make changes or modifications to these Terms of Service at any time and for any reason.
              </p>
              <p className="mb-3">
                We will alert you about any changes by updating the "Last updated" date of these Terms of Service, and you waive any right to receive specific notice of each such change.
              </p>
              <p className="mb-3">
                It is your responsibility to periodically review these Terms of Service to stay informed of updates. You will be subject to, and will be deemed to have been made aware of and to have accepted, the changes in any revised Terms of Service by your continued use of the Service after the date such revised Terms of Service are posted.
              </p>
              <p className="mb-3">
                We hope that you will continue using our Service, but if you do not agree to our updated Terms of Service and/or no longer want to be a part of the OnTrack Agent community, you can delete your account at any time by contacting us and requesting that we delete your account. You may send an email to: <a href="mailto:support@ontrackagent.com" className="text-primary hover:underline">support@ontrackagent.com</a>.
              </p>
            </section>

            <Separator className="my-6" />

            <Accordion type="multiple" className="w-full">
              <AccordionItem value="your-use">
                <AccordionTrigger className="text-lg font-semibold">Your Use of the Service</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-2">
                  <div>
                    <h4 className="font-medium">Accessing the Service</h4>
                    <p>To publish content on our platform you must create a "Creator" account.</p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium">User Registration</h4>
                    <p>
                      In order to use OnTrack Agent, you are required to register with the Service and create an account. In order to upload any training content to the Service or offer any consulting services through the Service, you will first need to sign up for a Creator Account. When you create an account with OnTrack Agent, we may ask you for information like your name, location, your email address, and phone number so that we can contact you or follow up with user questions. If you only wish to watch or interact with any Content through the Platform, you need to sign up for a Watcher Account. When signing up for a Creator account, you agree to provide accurate information about yourself, and create only one account. You also agree to keep your password confidential and will be responsible for all use of your account and password. We reserve the right to remove, reclaim, or change a Channel Name you select if we determine, in our sole discretion, that such name is inappropriate, obscene, or otherwise objectionable. You must be at least 18 years or older to use this site.
                    </p>
                  </div>
                  
                  <div>
                    <h4 className="font-medium">Prohibited Users</h4>
                    <p>We try to make OnTrack Agent broadly available to everyone, but you cannot use OnTrack Agent if:</p>
                    <ul className="list-disc pl-6 mt-2 space-y-1">
                      <li>You're under 18 years of age;</li>
                      <li>We've previously disabled your account for violations of our Terms or Policies;</li>
                      <li>You are prohibited from accessing or using the Service under applicable laws;</li>
                      <li>You have demonstrated fraudulent, discriminatory, or inflammatory behavior;</li>
                      <li>You upload Content that is found to be plagiarized or under copyright infringement;</li>
                      <li>You burden or impede OnTrack Agent's ability to deliver the intended user experience;</li>
                      <li>You collect data for sale to a third party, collect data of any kind without permission, use automation services to collect or access data; or</li>
                      <li>You upload Content that is misleading or fraudulent.</li>
                    </ul>
                  </div>

                  <div>
                    <h4 className="font-medium">Content on the Platform</h4>
                    <p>
                      The content on the Platform includes videos, audio, graphics, photos, text (such as comments and scripts), branding (including trade names, trademarks, service marks, or logos), interactive features, software, metrics, and other material whether provided by you or OnTrack Agent, (collectively, "Content"). The Content is the responsibility of the person or entity that provides it to OnTrack Agent. OnTrack Agent is under no obligation to host or serve Content that is found to be plagiarised, protected by copyright laws, found to demonstrate fraudulent, discriminatory, or inflammatory context;
                    </p>
                    <p className="mt-2">
                      If you see any Content you believe does not comply with these Terms of Service, including by violating the law, you can report it to us here or send an email to <a href="mailto:support@ontrackagent.com" className="text-primary hover:underline">support@ontrackagent.com</a>.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium">Viewing Content</h4>
                    <p>
                      Once you have signed up for an account to use the Platform as an Agent, you are granted a non-exclusive, limited, revocable license to access and use the Platform, including to access and view the Content on a streaming-only basis, to purchase event tickets, books, and other materials solely for your personal, non-commercial use.
                    </p>
                  </div>

                  <div>
                    <h4 className="font-medium">Uploading Content</h4>
                    <p>
                      As a Content Creator, you are solely responsible for ensuring that for all Content that you upload to the Platform, you either have the required ownership rights or license to be able to upload such Content for display and use on the Service. You agree not to upload, store, distribute, send, transmit, display, perform, share, or make available to the public any Content in which you are not the owner or hold the necessary rights. Any such infringement may result in termination of your access to the Service, and/or deletion of the content from the platform.
                    </p>
                    <p className="mt-2">
                      You will retain ownership rights in your Content. As a Content creator, you give OnTrack Agent permission, or license, to use your content that you upload. By uploading or providing content to us or the Service, you grant to (i) OnTrack Agent a worldwide, exclusive, royalty-free, sub- licensable, and transferable license to reproduce, display, perform, make available, and otherwise use such content in connection with the Platform, and (ii) each user of the Platform a worldwide, non-exclusive, limited license to access, display, use, and view your Content solely through the Platform. For clarity, this license does not grant any rights or permissions for a user to make use of your Content independent of the Service.
                    </p>
                    <p className="mt-2">
                      By uploading or posting your Content on the Platform, you initiate an automated process that allows your Content to be stored on our servers from which you control and authorize the use of your Content. You further agree that we may update and modify our Platform at any time as we see fit in order to improve the user experience.
                    </p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="removal">
                <AccordionTrigger className="text-lg font-semibold">Removal of Content</AccordionTrigger>
                <AccordionContent className="space-y-4 pt-2">
                  <p className="font-medium">When a Content Creator's subscription for OnTrack Agent has expired or ended due to a request to cancel your account, we will take the following steps:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>No New Purchases: The content of a Creator will no longer be allowed to be purchased by a Viewer. A hold may be placed on the final payout or a declined payment fee may apply.</li>
                    <li>Channel Tagging: The day your subscription ends, the Content Creator's Channel will be tagged as "Leaving Soon," with a note indicating the number of days until the content is removed.</li>
                    <li>Push Notification to Subscribers: A push notification will be sent to any current Viewer that has subscribed to your channel, informing them that the Channel will be leaving in 30 days.</li>
                    <li>Email Notification to Subscribers: An email will be sent to any current Viewer that has subscribed to your channel, informing them that the Channel will be leaving in 30 days.</li>
                    <li>Subscriber Access Hold: On the 30th day after the Creator's subscription ends, any current Viewer that has access to the Channel will have their access suspended, with the exception of those who have made a prior purchase, who will retain access until the official removal date.</li>
                    <li>Library Removal: The content that Viewers have purchased will be removed from their library 31 days upon lack of payment or cancellation.</li>
                    <li>Content Deletion: On the 35th day Creator's subscription expires, the content will be deleted from the OTA platform.</li>
                    <li>Delisting Non purchased Content: If you have posted content that has not been purchased or consumed by a user, you may choose to delist it from the OnTrack Agent platform. However, if you have already been paid for that content, you cannot remove it from the platform. Once payment has been made for the content, it will remain accessible to users who have purchased or consumed it, even if you choose to delist it.</li>
                  </ul>

                  <p className="font-medium mt-4">When a Content Creator's subscription for OnTrack Agent has expired or ended due to failure of payment, your account, we will take the following steps:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>No New Purchases: The content of a Creator will no longer be allowed to be purchased by a Viewer. A hold may be placed on the final payout or a declined payment fee may apply.</li>
                    <li>Channel Visibility: The Creator's Channel(s) will be hidden from the OTA platform.</li>
                    <li>Immediate Notification to VC: A push notification, email, and text message will be sent to the Creator informing them that their channel has been suspended due to delinquent payment and is at risk of removal.</li>
                    <li>Subscriber Notification: Four days after the payment failure, if the subscription remains unpaid, we will send an email and push notification to any current OnTrack Agent Viewers that have subscribed to the Creators Channel, informing them that the Channel will be leaving in 25 days.</li>
                    <li>Library Removal: On the 31st day of the Creator's expired OTA subscription, the content will be removed from all OnTrack Agent libraries.</li>
                    <li>Content Deletion: On the 35th day Creator's subscription expires, the content will be deleted from the OTA platform.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="responsibilities">
                <AccordionTrigger className="text-lg font-semibold">Your Responsibilities</AccordionTrigger>
                <AccordionContent className="space-y-2 pt-2">
                  <p>In order for us to keep the Service safe and available for everyone to use, we all have to follow the same rules of the road. You agree to observe all restrictions identified in these Terms of Service, including without limitation agreeing not to use the Service in a way that:</p>
                  <ul className="list-disc pl-6 space-y-1">
                    <li>violates the rights of others, including patent, trademark, trade secret, copyright, privacy, publicity, or other proprietary rights;</li>
                    <li>uses technology or other means to access, index, frame, or link to the Service (including the Content) that is not authorized by us;</li>
                    <li>involves accessing the Service (including the Content) through any automated means;</li>
                    <li>removes, alters, bypasses, avoids, interferes with, or circumvents any copyright, trademark, or other proprietary notices;</li>
                    <li>introduces viruses or any other computer code, files, or programs that interrupt, destroy, or limit the functionality;</li>
                    <li>damages, disables, overburdens, impairs, or gains unauthorized access to the Service;</li>
                    <li>uses the Service to advertise or promote services that are not expressly approved in advance in writing by us;</li>
                    <li>collects information in violation of our Privacy Policy;</li>
                    <li>furthers any means of fraudulent activity, including identity theft;</li>
                    <li>encourages conduct that would constitute a criminal offense or give rise to civil liability;</li>
                    <li>violates these Terms of Service or any guidelines or policies posted by us;</li>
                    <li>interferes with any other party's use and enjoyment of the Service; or</li>
                    <li>attempts to do any of the foregoing.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="intellectual-property">
                <AccordionTrigger className="text-lg font-semibold">Intellectual Property Rights</AccordionTrigger>
                <AccordionContent className="pt-2">
                  <p>Unless otherwise indicated, the Service is our proprietary property and all source code, databases, functionality, software, website designs, audio, video, text, photographs, and graphics therein (the "Site") and the trademarks, service marks, and logos contained therein (the "Marks") are owned or controlled by us or licensed to us, and are protected by copyright and trademark laws and various other intellectual property rights and unfair competition laws of the United States, foreign jurisdictions, and international conventions.</p>
                  <p className="mt-2">The Site and the Marks are provided on the Service "AS IS" for your information and personal use only. Except as expressly provided in these Terms of Service, no part of the Site or Marks may be copied, reproduced, aggregated, republished, uploaded, posted, publicly displayed, encoded, translated, transmitted, distributed, sold, licensed, or otherwise exploited for any commercial purpose whatsoever, without our express prior written permission. Your use of the Service does not grant you any right or license to reproduce or otherwise use any Marks. We reserve all rights not expressly granted to you in and to the Service, the Site, and the Marks.</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="liability">
                <AccordionTrigger className="text-lg font-semibold">Liability</AccordionTrigger>
                <AccordionContent className="space-y-3 pt-2">
                  <p>We work hard to constantly improve and expand the Content on the Service and make it as useful, beneficial, and valuable as possible. However, we can make no guarantees or warranties related to the Service.</p>
                  <div>
                    <h4 className="font-medium">Warranty Disclaimer</h4>
                    <p>OTHER THAN AS EXPRESSLY STATED IN THESE TERMS OF SERVICE OR AS REQUIRED BY LAW, THE SERVICE IS PROVIDED "AS IS" AND ONTRACK AGENT DOES NOT MAKE ANY SPECIFIC COMMITMENTS OR WARRANTIES ABOUT THE SERVICE.</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Limitation on Liability</h4>
                    <p>We do not control or direct what users of the Service (including Creators and Viewers) do or say, and we are not responsible for their actions or conduct (whether online or offline) or any Content they share.</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Indemnity</h4>
                    <p>To the extent permitted by applicable law, you agree to defend, indemnify, and hold harmless OnTrack Agent and its Affiliates, officers, directors, employees, and agents, from and against any and all claims, damages, obligations, losses, liabilities, costs or debt, and expenses arising from your use of the Service.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="disputes">
                <AccordionTrigger className="text-lg font-semibold">Disputes</AccordionTrigger>
                <AccordionContent className="pt-2">
                  <p>We try to provide clear rules so that we can limit or hopefully avoid disputes between you and us. If a dispute does arise, however, it's useful to know up front where it can be resolved and what laws will apply.</p>
                  <p className="mt-2">For any claim, cause of action, or dispute you have against us that arises out of or relates to these Terms or the OnTrack Agent Application ("claim"), you agree that it will be resolved exclusively in the U.S. District Court for the State of Oregon. You also agree to submit to the personal jurisdiction for the purpose of litigating any such claim, and that the laws of the State of Oregon will govern these Terms of Service and any claim, without regard to conflict of law provisions.</p>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="miscellaneous">
                <AccordionTrigger className="text-lg font-semibold">Miscellaneous</AccordionTrigger>
                <AccordionContent className="space-y-2 pt-2">
                  <div>
                    <h4 className="font-medium">Severance</h4>
                    <p>If it turns out that a particular term of these Terms of Service is not enforceable for any reason, this will not affect any other terms.</p>
                  </div>
                  <div>
                    <h4 className="font-medium">No Waiver</h4>
                    <p>If you fail to comply with this Agreement and we do not take immediate action, this does not mean that we are giving up any rights that we may have (such as the right to take action in the future).</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Interpretation</h4>
                    <p>In these terms, "include" or "including" means "including but not limited to," and any examples we give are for illustrative purposes.</p>
                  </div>
                  <div>
                    <h4 className="font-medium">Contact</h4>
                    <p>You can contact us for any reason either through email at <a href="mailto:info@ontrackagent.com" className="text-primary hover:underline">info@ontrackagent.com</a>.</p>
                  </div>
                </AccordionContent>
              </AccordionItem>

              <AccordionItem value="usage">
                <AccordionTrigger className="text-lg font-semibold">Usage</AccordionTrigger>
                <AccordionContent className="pt-2">
                  <p>We use data about you for the purpose(s) for which it was collected or provided to us (as stated at the point of collection) or as otherwise obvious from the context of collection. We may also use data to:</p>
                  <ul className="list-disc pl-6 space-y-1 mt-2">
                    <li>Administer and manage this Site, communicate with you about this Site, process your request for information, or otherwise complete a transaction or service you request or authorize;</li>
                    <li>Customize or personalize your user experience and the content we deliver to you, including to provide you with content that is more relevant to you;</li>
                    <li>Contact you about OnTrack Agent's products and services, provide you with promotional materials or offers for products/services from OnTrack Agent, or send you other communications about OnTrack Agent's business and events;</li>
                    <li>Carry out our internal business purposes, such as corporate transactions, audits, and data analysis;</li>
                    <li>Protect the rights, safety, property, or operations of one or more OnTrack Agent affiliates, you, or others;</li>
                    <li>Comply with applicable law and/or respond to requests and communications from law enforcement authorities or other government officials.</li>
                  </ul>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
};

export default TermsOfServiceCreator;