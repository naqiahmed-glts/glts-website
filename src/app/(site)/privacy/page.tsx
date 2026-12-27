import { LegalPage } from "@/components/legal-page";
import { business } from "@/content/business";
import { pageMeta } from "@/lib/seo";

export const metadata = pageMeta({
  title: "Privacy Notice | Green Leaf Technical Services",
  description: "What information the Green Leaf Technical Services website collects through its enquiry form, how it is used and how to ask for it to be deleted.",
  path: "/privacy",
});

// Keep in step with how the site works: update before adding analytics or uploads.
export default function PrivacyPage() {
  return (
    <LegalPage
      name="Privacy"
      path="/privacy"
      title="Privacy notice"
      sections={[
        { heading: "What we collect", text: ["When you send a quote request, we receive what you enter: your name, company, email or phone number, location, equipment details and message. Please do not include information we do not need, such as identity documents or payment details.", "Our server also uses your IP address for a short time to limit repeated form submissions. It is not added to your enquiry."] },
        { heading: "How we use it", text: ["We use your details to review your enquiry, reply to you, prepare a quotation and carry out any work or supply that follows. We do not sell them."] },
        { heading: "Where it goes", text: ["Enquiries are saved in a private database hosted by Supabase and sent to GLTS by email. Our hosting, database and email providers process the information so that the site and our mailboxes work, and may keep standard technical logs.", "If you message us on WhatsApp, WhatsApp also handles your message under its own privacy policy."] },
        { heading: "How long we keep it", text: ["We keep enquiry records and emails for as long as they are needed to deal with your request and any resulting business, and to meet record-keeping duties."] },
        { heading: "Cookies and analytics", text: ["This website does not set advertising or analytics cookies.", "Project videos on the solar page are hosted by Facebook. Nothing is loaded from Facebook until you choose to show a video. After that, Facebook receives your IP address and may set its own cookies under its own privacy policy."] },
        { heading: "Your choices", text: [`To see, correct or delete the details you sent us, email ${business.emails[0]} or call ${business.phoneDisplay}. We may need to confirm that the request comes from you.`] },
      ]}
    />
  );
}
