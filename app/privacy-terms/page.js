import DocPage from "@/components/site/DocPage";
import { contact } from "@/data/site";
import { DEFAULT_OG_IMAGE } from "@/lib/schema";

export const metadata = {
  title: "Privacy Policy & Terms of Use – Century Science Institute Nagpur",
  description: "How Century Science Institute, Nagpur uses the details you share in enquiry and admission forms, and the terms for using this website.",
  alternates: { canonical: "https://centuryscienceinstitute.in/privacy-terms/" },
  openGraph: {
    title: "Privacy Policy & Terms of Use – Century Science Institute Nagpur",
    description: "How Century Science Institute uses enquiry details, and the terms for using this website.",
    url: "https://centuryscienceinstitute.in/privacy-terms/",
    images: [DEFAULT_OG_IMAGE],
  },
};

export default function PrivacyTermsPage() {
  return (
    <DocPage
      crumbs={[{ label: "Home", href: "/" }, { label: "Privacy & Terms", href: "/privacy-terms/" }]}
      pill="Last updated 28 November 2026"
      title="Privacy Policy & Terms of Use"
      lead="Plain-language rules for the details you share with Century Science Institute and for using this website."
      tabs={false}
      sections={[
        {
          id: "privacy",
          label: "Privacy policy",
          body: (
            <>
              <p><strong>What we collect.</strong> Only what you type into our enquiry or admission forms: student and parent names, mobile number, optional email, class, target exam, school and address.</p>
              <p><strong>Why.</strong> To reply to your enquiry, offer counselling and share batch, fee and admission details. We do not sell or rent your details, and we do not share them with other coaching institutes or advertisers.</p>
              <p><strong>How it travels.</strong> Submitting a form opens WhatsApp with your message typed in; it reaches us only when you press Send. A copy of the enquiry is also sent to the institute&apos;s private enquiry list so a counsellor can follow up.</p>
              <p><strong>Cookies.</strong> This website does not use advertising or tracking cookies. The embedded Google Map and YouTube videos are run by Google under Google&apos;s own privacy policy.</p>
              <p><strong>Your choices.</strong> To see, correct or delete your details, or to stop receiving messages from us, call {contact.phonePrimary} or email <a href={`mailto:${contact.email}`}>{contact.email}</a>.</p>
            </>
          ),
        },
        {
          id: "terms",
          label: "Terms of use",
          body: (
            <>
              <p><strong>Information on this site.</strong> Course, schedule and result details are shared in good faith and may change. Fees, batch timings and admission terms are confirmed only at the institute during counselling.</p>
              <p><strong>Results.</strong> Topper results shown are those of past CSI students. Every student&apos;s result depends on their own effort; we do not guarantee any rank, score or selection.</p>
              <p><strong>Content.</strong> Text, photos, logos and videos on this site belong to Century Science Institute. Please do not copy them without written permission.</p>
              <p><strong>Contact.</strong> Century Science Institute, {contact.address}. Phone {contact.phonePrimary} / {contact.phoneSecondary}.</p>
            </>
          ),
        },
      ]}
    />
  );
}
