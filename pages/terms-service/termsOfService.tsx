import React from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";
import Footer from "@/components/common/Footer";

interface Section {
  title: string;
  content: React.ReactNode;
}

const TermsOfService = () => {
  const termsContent: Section[] = [
    {
      title: "Agreement to Terms",
      content: (
        <div className="space-y-4">
          <p>
            These Terms of Service constitute a legally binding agreement made
            between you, whether personally or on behalf of an entity ("you")
            and OnTrack Agent LLC ("we," "us" or "our"), concerning your access
            to and use of the OnTrack Agent website and application, and the
            products, services, and features we make available to you
            (collectively, the "Platform").
          </p>
          <p>
            Use of the Service (including access to the Content) is subject to
            compliance with these Terms of Service which incorporate by
            reference our Privacy Policy available here ("Privacy Policy"). You
            agree that by accessing the Service, you have read, understood, and
            agree to be bound by all of these Terms of Service.
          </p>
          <p>
            Supplemental Terms of Service or documents that may be posted on our
            website from time to time are hereby expressly incorporated herein
            by reference. We reserve the right, in our sole discretion, to make
            changes or modifications to these Terms of Service at any time and
            for any reason.
          </p>
          <p>
            We will alert you about any changes by updating the “Last updated”
            date of these Terms of Service, and you waive any right to receive
            specific notice of each such change.
          </p>
          <p>
            It is your responsibility to periodically review these Terms of
            Service to stay informed of updates. You will be subject to, and
            will be deemed to have been made aware of and to have accepted, the
            changes in any revised Terms of Service by your continued use of the
            Service after the date such revised Terms of Service are posted.
          </p>
          <p>
            We hope that you will continue using our Service, but if you do not
            agree to our updated Terms of Service and/or no longer want to be a
            part of the OnTrack Agent community, you can delete your account at
            any time by Contacting Us and requesting that we delete your
            account.
          </p>
          <p>
            The information provided through the Service is not intended for
            distribution to or use by any person or entity in any jurisdiction
            or country where such distribution or use would be contrary to law
            or regulation or which would subject us to any registration
            requirement within such jurisdiction or country.
          </p>
          <p>
            us to any registration requirement within such jurisdiction or
            country. Accordingly, those persons who choose to access the Service
            from other locations do so on their own initiative and are solely
            responsible for compliance with local laws, if and to the extent
            local laws are applicable. We are not responsible for, and expressly
            disclaim all liability in connection with, your access to the
            Service from outside of the United States.
          </p>
        </div>
      ),
    },
    {
      title: "Your Use of the Service",
      content: (
        <div className="space-y-4">
          <p>
            <strong>Accessing the Service.</strong> You can access the Service
            as either a person providing real estate training videos, advice, or
            consultations (a "Trainer") or as a person desiring to watch real
            estate training videos, obtain advice, or consult with a Trainer (an
            "Agent").
          </p>
          <p>
            <strong>User Registration.</strong> In order to use OnTrack Agent,
            you are required to register with the Service and create an account.
            In order to upload any training content to the Service or offer any
            consulting services through the Service, you will first need to sign
            up for a Trainer Account. If you only wish to watch or interact with
            any Content through the Platform, you need to sign up for an Agent
            Account.When signing up for an account, you agree to provide
            accurate information about yourself, and create only one account
            (your own). You also agree to keep your password confidential and
            will be responsible for all use of your account and password. We
            reserve the right to remove, reclaim, or change a username you
            select if we determine, in our sole discretion, that such username
            is inappropriate, obscene, or otherwise objectionable.
          </p>
          <p>
            <strong>Prohibited Users.</strong> We try to make OnTrack Agent
            broadly available to everyone, but you cannot use OnTrack Agent if:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>You're under 18 years of age</li>
            <li>
              We've previously disabled your account for violations of our Terms
              or Policies
            </li>
            <li>
              You are prohibited from accessing or using the Service under
              applicable laws
            </li>
            <li>
              You have demonstrated fraudulent, discriminatory, or inflammatory
              behavior
            </li>
            <li>
              You upload Content that is found to be plagiarized or under
              copyright infringement
            </li>
          </ul>
        </div>
      ),
    },
    {
      title: "Content",
      content: (
        <div className="space-y-4">
          <p>
            <strong>Content on the Platform.</strong> The content on the
            Platform includes videos, audio, graphics, photos, text (such as
            comments and scripts), branding (including trade names, trademarks,
            service marks, or logos), interactive features, software, metrics,
            and other materials whether provided by you, OnTrack Agent, or a
            third-party (including a Trainer) (collectively, "Content").Content
            is the responsibility of the person or entity that provides it to
            the Platform. OnTrack Agent is under no obligation to host or serve
            Content. If you see any Content you believe does not comply with
            these Terms of Service, including by violating the law, you can
            report it to us here.
          </p>
          <p>
            <strong>Viewing Content.</strong> Once you have signed up for an
            account to use the Platform as an Agent, you are granted a
            non-exclusive, limited, revocable license to access and use the
            Platform, including to access and view the Content on a
            streaming-only basis, to purchase event tickets, books, and other
            materials solely for your personal, non-commercial use.
          </p>
          <p>
            <strong>Uploading Content.</strong> If you sign up as a Trainer, you
            are solely responsible for ensuring that for all Content that you
            upload to the Platform, you either have the required ownership
            rights or license to be able to upload such Content for display and
            use on the Service.
          </p>
          <p>
            You will retain ownership rights in your Content. As a Content
            creator, you give OnTrack Agent permission, or license, to use your
            content that you upload. By uploading or providing content to us or
            the Service, you grant to (i) OnTrack Agent a worldwide, exclusive,
            royalty-free, sub- licensable, and transferable license to
            reproduce, display, perform, make available, and otherwise use such
            content in connection with the Platform, and (ii) each user of the
            Platform a worldwide, non-exclusive, limited license to access,
            display, use, and view your Content solely through the Platform. For
            clarity, this license does not grant any rights or permissions for a
            user to make use of your Content independent of the Service. By
            uploading or posting your Content on the Platform, you initiate an
            automated process that allows your Content to be stored on our
            servers from which you control and authorize the use of your
            Content. You will also be required to sign an agreement of
            collaboration. You agree that all Content that you upload to the
            Service (including all blogs and videos){" "}
            <strong>
              will be original content to OnTrack Agent and not posted anywhere
              else.
            </strong>{" "}
            You further agree that we may update and modify our Platform at any
            time as we see fit in order to improve the user experience.
          </p>
        </div>
      ),
    },
    {
      title: "Removal of Content",
      content: (
        <div className="space-y-4">
          <p>
            When a Vendor Creator (VC)'s subscription for OnTrack Agent (OTA)
            has expired or ended voluntarily (meaning they requested to cancel),
            we will take the following steps:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              <strong> No New Purchases:</strong> New purchases will not be
              allowed for the VC's content.
            </li>
            <li>
              <strong>Channel Tagging:</strong> On the same day the subscription
              ends, the VC's Channel will be tagged as "Leaving Soon," with a
              note indicating the number of days until the content is removed.
            </li>
            <li>
              <strong> Push Notification to Subscribers:</strong> A push
              notification will be sent to any current OnTrack Agent (VW)
              subscriber informing them that the Channel will be leaving in 30
              days.
            </li>
            <li>
              <strong> Email Notification to Subscribers:</strong> An email will
              also be sent to any current OnTrack Agent (VW) subscriber
              notifying them that the Channel will be leaving in 30 days.
            </li>
            <li>
              <strong>Subscriber Access Hold:</strong> On the 30th day after the
              VC's subscription ends, any current OnTrack Agent (VW) subscriber
              access to the Channel will be suspended, with the exception of
              those who have made a prior purchase, who will retain access until
              the official removal date.
            </li>
            <li>
              <strong> Library Removal:</strong> On the 31st day after the VC's
              OTA subscription expires, the content will be removed from all
              OnTrack Agent libraries.
            </li>
            <li>
              <strong>Content Deletion:</strong> On the 35th day after the VC's
              OTA subscription expires, the content will be deleted from the OTA
              platform. We may consider retaining a copy of the content in AWS
              Glacier for archival purposes.
            </li>
          </ul>
          <div>
            <h2>Delisting Non-Purchased Content</h2>
            <p>
              If you have posted content that has not been purchased or consumed
              by a user, you may choose to delist it from the OnTrack Agent
              platform. However, if you have already been paid for that content,
              you cannot remove it from the platform. Once payment has been made
              for the content, it will remain accessible to users who have
              purchased or consumed it, even if you choose to delist it.
            </p>

            <h2>Subscription Expiry and Content Removal Process</h2>
            <p>
              When a VC's subscription for OTA has expired or ended
              involuntarily (meaning their payment was declined), we will take
              the following steps:
            </p>

            <ul>
              <li>
                <strong>No New Purchases:</strong> New purchases will not be
                allowed for the VC's content. A hold may be placed on the final
                payout or a declined payment fee may apply.
              </li>
              <li>
                <strong>Channel Visibility:</strong> The VC's Channel(s) will be
                hidden from the OTA platform.
              </li>
              <li>
                <strong>Immediate Notification to VC:</strong> A push
                notification, email, and text message will be sent to the VC
                informing them that their channel has been suspended due to
                delinquent payment and is at risk of removal.
              </li>
              <li>
                <strong>Subscriber Notification:</strong> Four days after the
                payment failure, if the subscription remains unpaid, we will
                send an email and push notification to any current OnTrack Agent
                (VW) subscribers, informing them that the Channel will be
                leaving in 25 days.
              </li>
              <li>
                <strong>Subscriber Access Hold:</strong> On the 30th day after
                the payment decline, any current OnTrack Agent (VW) subscriber
                access to the Channel will be suspended, with the exception of
                those who have made a prior purchase, who will retain access
                until the official removal date.
              </li>
              <li>
                <strong>Library Removal:</strong> On the 31st day of the VC's
                expired OTA subscription, the content will be removed from all
                OnTrack Agent libraries.
              </li>
              <li>
                <strong>Content Deletion:</strong> On the 35th day after the
                VC's OTA subscription expires, the content will be deleted from
                the OTA platform. Again, we may consider retaining a copy of the
                content in AWS Glacier for archival purposes.
              </li>
            </ul>

            <h2>Assumption of Risk</h2>
            <p>
              We take commercially reasonable precautions to ensure the safety
              and security of all Content on the Service. However, we cannot
              guarantee that third parties will not gain access to, download,
              copy, or otherwise use any Content (including Content that you
              upload) via hacking or other cybercrime. By uploading your Content
              to the Service, you acknowledge and agree that:
            </p>
            <ul>
              <li>
                You are assuming the risk that your Content could be obtained or
                copied by third parties.
              </li>
              <li>
                OnTrack Agent shall have no liability to you in relation to the
                misappropriation of your Content.
              </li>
            </ul>

            <h2>Agents</h2>
            <p>
              We also try to ensure that the Content provided on the Service
              will be valuable and useful to Agents and that Trainers are
              properly licensed and sufficiently experienced. However, we cannot
              guarantee that any of the Content will improve your business or
              make you a better real estate agent or that a consultation with
              any Trainer will be beneficial in any way. By viewing, interacting
              with, or purchasing any Content, you acknowledge and agree that:
            </p>
            <ul>
              <li>
                You are assuming the risk that any Content viewed, interacted
                with, or purchased could be flawed, erroneous, useless, or
                impractical.
              </li>
              <li>
                OnTrack Agent shall have no liability to you in relation to any
                Content or your viewing, interaction with, or purchase thereof.
              </li>
            </ul>

            <h2>Content Quality</h2>
            <p>
              We use various technologies to provide you with an optimal viewing
              experience. That said, quality of Content, including resolution,
              may be affected by the format of the Content, your location, the
              speed and bandwidth of your internet service, and the devices
              used, among other factors. HD and 4K Ultra HD availability for
              supported Content depends on your internet service and device
              capabilities. The time it takes you to begin playing Content will
              vary based on a number of factors, including:
            </p>
            <ul>
              <li>Your location</li>
              <li>Internet bandwidth</li>
              <li>
                The number of devices simultaneously connecting to the same
                network
              </li>
              <li>The Content you have selected</li>
              <li>The configuration of the device you are using</li>
            </ul>
            <p>
              As a result, we are unable to make any warranties about the
              Content in these respects.
            </p>

            <h2>Removal of Content by Us</h2>
            <p>
              OnTrack Agent reserves the right to remove or restrict any content
              or product on our site. We will communicate with you the reason
              why and allow an opportunity to remedy the situation on your end.
              This includes:
            </p>
            <ul>
              <li>The inability to meet our technical quality standards</li>
              <li>Harm to our community of users</li>
              <li>
                Compromise or interference with the quality of our systems,
                products, or services
              </li>
            </ul>
          </div>
        </div>
      ),
    },
    {
      title: "Your Responsibilities",
      content: (
        <div className="space-y-4">
          <p>
            In order for us to keep the Service safe and available for everyone
            to use, we all have to follow the same rules of the road. You agree
            to observe all restrictions identified in these Terms of Service,
            including without limitation agreeing not to use the Service in a
            way that:
          </p>
          <ul className="list-disc pl-6 space-y-2">
            <li>
              Violates the rights of others, including patent, trademark, trade
              secret, copyright, privacy, publicity, or other proprietary rights
            </li>
            <li>
              uses technology or other means to access, index, frame, or link to
              the Service (including the Content) that is not authorized by us
              (including by removing, disabling, bypassing, or circumventing any
              content protection or access control mechanisms intended to
              prevent the unauthorized download, stream capture, linking,
              framing, reproduction, access to, or distribution of the Content);
            </li>
            <li>
              involves accessing the Service (including the Content) through any
              automated means, including “robots,” “spiders,” or “offline
              readers” (other than by individually performed searches on
              publicly accessible search engines for the sole purpose of, and
              solely to the extent necessary for, creating publicly available
              search indices – but not caches or archives – of the Service and
              excluding those search engines or indices that host, promote, or
              link primarily to infringing or unauthorized content);
            </li>
            <li>
              either directly or through the use of any device, software,
              internet site, web-based service, or other means removes, alters,
              bypasses, avoids, interferes with, or circumvents any copyright,
              trademark, or other proprietary notices marked on the Content or
              any digital rights management mechanism, device, or other content
              protection or access control measure associated with the Content
              including geo-filtering mechanisms;
            </li>
            <li>
              introduces viruses or any other computer code, files, or programs
              that interrupt, destroy, or limit the functionality of any
              computer software or hardware or telecommunications equipment;
            </li>
            <li>
              damages, disables, overburdens, impairs, or gains unauthorized
              access to the Service, including our servers, computer network, or
              user accounts;
            </li>
            <li>
              uses the Service to advertise or promote services that are not
              expressly approved in advance in writing by us;
            </li>
            <li>collects information in violation of our Privacy Policy;</li>
            <li>
              collects information about users for the purpose of sending,
              facilitating, or encouraging unsolicited bulk or other
              communications;
            </li>
            <li>
              furthers any means of fraudulent activity, including identity
              theft;
            </li>
            <li>
              encourages conduct that would constitute a criminal offense or
              give rise to civil liability;
            </li>
            <li>
              violates these Terms of Service or any guidelines or policies
              posted by us;
            </li>
            <li>
              interferes with any other party’s use and enjoyment of the
              Service; or
            </li>
            <li>attempts to do any of the foregoing.</li>
          </ul>
          <p>
            We reserve the right to immediately terminate or restrict your
            account or your use of the Service at any time, without notice or
            liability, if we determine or reasonably believe in our sole
            discretion that you have breached these Terms of Service, violated
            any law, rule, or regulation, engaged in other inappropriate
            conduct, or for any other business reason. Of course, we would
            prefer to avoid such termination; we may use technical measures to
            block or restrict your prohibited access to or use of the Service,
            and you agree not to circumvent, avoid, or bypass such restrictions.
            We also reserve the right to take appropriate legal action against
            you, and you acknowledge that you will have caused substantial harm
            to us and that the amount of such harm would be extremely difficult
            to measure. To help support our community, we encourage you to
            report content or conduct that you believe violates your rights
            (including intellectual property rights) or our terms and policies.
          </p>
        </div>
      ),
    },
    {
      title: "Miscellaneous",
      content: (
        <div className="space-y-4">
          <h4>Intellectual Property Rights</h4>
          <p>
            Unless otherwise indicated, the Service is our proprietary property
            and all source code, databases, functionality, software, website
            designs, audio, video, text, photographs, and graphics on the
            Service (collectively, the “Site”) and the trademarks, service
            marks, and logos contained therein (the “Marks”) are owned or
            controlled by us or licensed to us, and are protected by copyright
            and trademark laws and various other intellectual property rights
            and unfair competition laws of the United States, foreign
            jurisdictions, and international conventions.
          </p>
          <p>
            The Site and the Marks are provided on the Service “AS IS” for your
            information and personal use only. Except as expressly provided in
            these Terms of Service, no part of the Site or Marks may be copied,
            reproduced, aggregated, republished, uploaded, posted, publicly
            displayed, encoded, translated, transmitted, distributed, sold,
            licensed, or otherwise exploited for any commercial purpose
            whatsoever, without our express prior written permission. Your use
            of the Service does not grant you any right or license to reproduce
            or otherwise use any Marks. We reserve all rights not expressly
            granted to you in and to the Service, the Site, and the Marks.
          </p>
          <h4>Liability</h4>
          <div>
            We work hard to constantly improve and expand the Content on the
            Service and make it as useful, beneficial, and valuable as possible.
            However, we can make no guarantees or warranties related to the
            Service.{" "}
          </div>
          <div>
            <p>
              <strong>Warranty Disclaimer:</strong> OTHER THAN AS EXPRESSLY
              STATED IN THESE TERMS OF SERVICE OR AS REQUIRED BY LAW, THE
              SERVICE IS PROVIDED “AS IS” AND ONTRACK AGENT DOES NOT MAKE ANY
              SPECIFIC COMMITMENTS OR WARRANTIES ABOUT THE SERVICE. FOR EXAMPLE,
              WE DON’T MAKE ANY WARRANTIES ABOUT: (A) THE CONTENT PROVIDED
              THROUGH THE SERVICE (INCLUDING THAT THE SERVICE WILL BE SAFE,
              SECURE, OR ERROR-FREE OR THAT THE CONTENT DOES NOT VIOLATE OR
              INFRINGE ANY THIRD PARTY INTELLECTUAL PROPERTY RIGHTS); (B) THE
              SPECIFIC FEATURES OF THE SERVICE, OR ITS ACCURACY, RELIABILITY,
              AVAILABILITY, OR ABILITY TO MEET YOUR NEEDS; OR (C) THAT ANY
              CONTENT YOU SUBMIT WILL BE ACCESSIBLE ON THE SERVICE. WE ALSO
              DISCLAIM ALL WARRANTIES, WHETHER EXPRESS OR IMPLIED, INCLUDING THE
              IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR
              PURPOSE, TITLE, AND NON-INFRINGEMENT.{" "}
            </p>
            <p>
              <strong>Limitation on Liability:</strong> We do not control or
              direct what users of the Service (including Agents and Trainers)
              do or say, and we are not responsible for their actions or conduct
              (whether online or offline) or any Content they share (including
              offensive, inappropriate, obscene, unlawful, and other
              objectionable content). Trainers are solely responsible for any
              Content that they upload to, share through, or offer through the
              Service, and OnTrack Agent specifically disclaims any liability in
              relation to your use of the Content. In addition, you acknowledge
              and agree that we shall not have any liability with respect to
              your Content, including but not limited to any violation of third
              party intellectual property rights.
            </p>
            <p>
              EXCEPT AS REQUIRED BY APPLICABLE LAW, ONTRACK AGENT AND ITS
              AFFILIATES, OFFICERS, DIRECTORS, EMPLOYEES, AND AGENTS WILL NOT BE
              RESPONSIBLE FOR ANY DAMAGES, LOSS OF PROFITS, REVENUES, BUSINESS
              OPPORTUNITIES, GOODWILL, OR ANTICIPATED SAVINGS; LOSS OR
              CORRUPTION OF DATA; INDIRECT OR CONSEQUENTIAL LOSS; OR PUNITIVE
              DAMAGES CAUSED BY:
              <ul>
                <li>Errors, mistakes, or inaccuracies on the service;</li>
                <li>
                  Personal injury or property damage resulting from your use of
                  the service;
                </li>
                <li>
                  The loss, damage, misappropriation, or theft of any of your
                  content uploaded to the service;
                </li>
                <li>Any unauthorized access to or use of the service;</li>
                <li>Any interruption or cessation of the service;</li>
                <li>
                  Any viruses or malicious code transmitted to or through the
                  service by any third party;
                </li>
                <li>
                  Any claim that the content or any use of the content violates
                  any intellectual property rights;
                </li>
                <li>
                  Any content whether submitted by a user or OnTrack agent,
                  including your use of content;
                </li>
                <li>The removal or unavailability of any content.</li>
              </ul>
              <div>
                THIS PROVISION APPLIES TO ANY CLAIM, REGARDLESS OF WHETHER THE
                CLAIM ASSERTED IS BASED ON WARRANTY, CONTRACT, TORT, OR ANY
                OTHER LEGAL THEORY.
              </div>
              <div>
                ONTRACK AGENT AND ITS AFFILIATES’ TOTAL LIABILITY FOR ANY CLAIMS
                ARISING FROM OR RELATING TO THE SERVICE IS LIMITED TO THE
                GREATER OF: (A) THE AMOUNT OF MONEY THAT YOU HAVE PAID IN
                CONNECTION WITH YOUR USE OF THE SERVICE IN THE 12 MONTHS BEFORE
                THE DATE OF YOUR NOTICE, IN WRITING TO ONTRACK AGENT, OF THE
                CLAIM; AND (B) USD $500.
              </div>
              <div>
                <strong>Indemnity.</strong> To the extent permitted by
                applicable law, you agree to defend, indemnify, and hold
                harmless OnTrack Agent and its Affiliates, officers, directors,
                employees, and agents, from and against any and all claims,
                damages, obligations, losses, liabilities, costs or debt, and
                expenses (including but not limited to attorney’s fees) arising
                from:
              </div>
              <div>(i) your use of and access to the Service;</div>
              <div>
                (ii) your violation of any term of these Terms of Service;
              </div>
              <div>
                (iii) your violation of any third party right, including without
                limitation any copyright, property, or privacy right; or
              </div>
              <div>
                (iv) any claim that your Content caused damage to a third party.
              </div>
              <div>
                This defense and indemnification obligation will survive the
                termination of these Terms of Service and your use of the
                Service.
              </div>
            </p>
          </div>
          <div>
            <h2>Disputes</h2>
            <p>
              We try to provide clear rules so that we can limit or hopefully
              avoid disputes between you and us. If a dispute does arise,
              however, it’s useful to know up front where it can be resolved and
              what laws will apply.
            </p>

            <p>
              For any claim, cause of action, or dispute you have against us
              that arises out of or relates to these Terms or the OnTrack Agent
              Application (“claim”), you agree that it will be resolved
              exclusively in the U.S. District Court for the State of Oregon.
              You also agree to submit to the personal jurisdiction for the
              purpose of litigating any such claim, and that the laws of the
              State of Oregon will govern these Terms of Service and any claim,
              without regard to conflict of law provisions.
            </p>
          </div>

          <div>
            <h2>Miscellaneous</h2>

            <p>
              <strong>Severance.</strong> If it turns out that a particular term
              of these Terms of Service is not enforceable for any reason, this
              will not affect any other terms.
            </p>

            <p>
              <strong>No Waiver.</strong> If you fail to comply with this
              Agreement and we do not take immediate action, this does not mean
              that we are giving up any rights that we may have (such as the
              right to take action in the future).
            </p>

            <p>
              <strong>Interpretation.</strong> In these terms, “include” or
              “including” means “including but not limited to,” and any examples
              we give are for illustrative purposes.
            </p>

            <p>
              <strong>Contact.</strong> You can contact us for any reason either
              through email at info at ontrack agent .com or at the following
              address: 1926 W Burnside Street. #1215 Portland, Oregon 97206
            </p>
          </div>
        </div>
      ),
    },
    {
      title: "Privacy Policy",
      content: (
        <div className="space-y-4">
          <p>
            <strong>Personal Information</strong>
          </p>
          <p>
            {" "}
            By joining the OnTrack Agent Community, you agree to share certain
            personal information and identification with the OnTrack Agent
            administrators and other members of the OnTrack Agent community.
          </p>
          <p>
            <strong>Collection Process</strong>
          </p>
          <p>
            {" "}
            When you create an account with OnTrack Agent, we may ask you for
            information like your name, location, your email address, and phone
            number so that we can contact you or follow up with user questions.
          </p>
          <p>
            <strong>Usage</strong>
          </p>
          <div>
            <p>
              We use data about you for the purpose(s) for which it was
              collected or provided to us (as stated at the point of collection)
              or as otherwise obvious from the context of collection. We may
              also use data to:
            </p>
            <ul>
              <li>
                <p>
                  Administer and manage this Site, communicate with you about
                  this Site, process your request for information, or otherwise
                  complete a transaction or service you request or authorize.
                </p>
              </li>
              <li>
                <p>
                  Customize or personalize your user experience and the content
                  we deliver to you, including to provide you with content that
                  is more relevant to you.
                </p>
              </li>
              <li>
                <p>
                  Contact you about OnTrack Agent’s products and services,
                  provide you with promotional materials or offers for
                  products/services from OnTrack Agent, or send you other
                  communications about OnTrack Agent’s business and events
                  (including communications based on your interests, personal
                  and business characteristics, and location) (collectively,
                  “marketing communications”). We may provide these
                  communications and offers via email, postal mail, online,
                  social media platforms, text messages, and other means.
                </p>
              </li>
              <li>
                <p>
                  Carry out our internal business purposes, such as corporate
                  transactions, audits, and data analysis; conduct research and
                  analytics about your use of this Site and interaction with us;
                  develop new products; improve this Site and our existing
                  products and services; identify usage trends; assess the
                  performance of our advertisements; optimize our advertising
                  campaigns; and determine the effectiveness of our
                  communications.
                </p>
              </li>
              <li>
                <p>
                  Protect the rights, safety, property, or operations of one or
                  more OnTrack Agent affiliates, you, or others.
                </p>
              </li>
              <li>
                <p>
                  Comply with applicable law and/or respond to requests and
                  communications from law enforcement authorities or other
                  government officials.
                </p>
              </li>
            </ul>
            <p>
              Note that you may unsubscribe from an OnTrack Agent mailing list
              at any time by clicking on the ‘unsubscribe’ link in any of our
              marketing communications to you. After you unsubscribe, we will
              not send you further marketing communications, but we may continue
              to contact you to the extent necessary for the purposes of any
              services you have requested.
            </p>
          </div>
        </div>
      ),
    },
  ];

  return (
    <>
     
            <motion.div
              className=" mx-auto px-12 py-4 md:py-4"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <motion.div
                className="text-center mb-16"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
              >
                <h1 className="text-4xl font-semibold mb-4">
                  Terms of Service
                </h1>
                <p className="text-gray-600 max-w-2xl mx-auto">
                  Last Updated: January 17, 2025
                </p>
                <p className="text-gray-600 max-w-2xl mx-auto mt-4">
                  OnTrack Agent is an online digital hub for real estate agents
                  and trainers to find and learn from each other as well as
                  build communities of support.
                </p>
              </motion.div>

              <Tabs defaultValue="Agreement to Terms" className="w-full">
                <TabsList className="flex flex-row w-full mb-8 justify-between">
                  {termsContent.map((section) => (
                    <TabsTrigger
                      key={section.title}
                      value={section.title}
                      className="text-xs md:text-sm whitespace-nowrap flex flex-row justify-center"
                    >
                      {section.title}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {termsContent.map((section) => (
                  <TabsContent
                    key={section.title}
                    value={section.title}
                    className="mt-6"
                  >
                    <Card className="border border-gray-100 shadow-sm">
                      <CardContent className="pt-6">
                        <motion.div
                          className="prose max-w-none"
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.3 }}
                        >
                          <h2 className="text-2xl font-medium mb-4">
                            {section.title}
                          </h2>
                          {section.content}
                        </motion.div>
                      </CardContent>
                    </Card>
                  </TabsContent>
                ))}
              </Tabs>
            </motion.div>
         
    </>
  );
};

export default TermsOfService;
