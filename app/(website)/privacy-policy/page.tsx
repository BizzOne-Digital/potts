import { PageHeader } from "@/components/common/PageHeader";
import { buildMetadata } from "@/lib/content/metadata";
import { getSettings } from "@/lib/data/public";

export const revalidate = 3600;
export const generateMetadata = () =>
  buildMetadata({
    title: "Privacy Policy | Potts Radio & Scanner Programming",
    description: "How Potts Radio & Scanner Programming collects, uses, and protects information submitted through this website.",
    path: "/privacy-policy",
  });

export default async function PrivacyPolicyPage() {
  const settings = await getSettings();
  const email = <a href={`mailto:${settings.contactEmail}`} className="font-semibold text-fire-dark underline underline-offset-4">{settings.contactEmail}</a>;
  return (
    <>
      <PageHeader heading="Privacy Policy" intro="What this website collects and how it is used." crumb="Privacy Policy" path="/privacy-policy" />
      <section className="section bg-white">
        <div className="container-site">
          <div className="max-w-3xl space-y-10 text-lg leading-relaxed [&_h2]:mb-3 [&_h2]:text-2xl [&_ul]:list-disc [&_ul]:space-y-2 [&_ul]:pl-6">
            <div>
              <h2>Information we collect</h2>
              <p className="mb-3">We collect only what you choose to submit through our forms:</p>
              <ul>
                <li>Quote requests: your name, email, phone number, device details, location, agencies of interest, and any notes you add. SD card requests also include a shipping address.</li>
                <li>Contact messages: your name, email, optional phone number, subject, and message.</li>
                <li>Reviews: your name, optional location, rating, and review, which we may publish on this website. Your email address is also collected but never published.</li>
              </ul>
            </div>
            <div>
              <h2>How we use it</h2>
              <p>Your information is used to prepare quotes, complete programming work, deliver requested items, and reply to you. We do not sell your information.</p>
            </div>
            <div>
              <h2>Service providers</h2>
              <p>Submissions are stored in a hosted database and may be delivered to us by email. The companies that provide our website hosting, database, and email process this information only so the website can operate.</p>
            </div>
            <div>
              <h2>Online payments</h2>
              <p>Online payments are completed on the payment provider&apos;s own website under its privacy policy. This website does not receive or store your card details.</p>
            </div>
            <div>
              <h2>Cookies and abuse prevention</h2>
              <p>Public pages do not set advertising or analytics cookies. To limit spam, we keep a short-lived, scrambled identifier derived from your network address when you submit a form.</p>
            </div>
            <div>
              <h2>Your choices</h2>
              <p>To ask what we have on file, correct it, or request that it be deleted, email {email}.</p>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
