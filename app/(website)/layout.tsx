import { JsonLd } from "@/components/common/JsonLd";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { Logo } from "@/components/layout/Logo";
import { getSettings } from "@/lib/data/public";
import { SITE_URL } from "@/lib/site";

export default async function WebsiteLayout({ children }: { children: React.ReactNode }) {
  const settings = await getSettings();
  const social = [settings.facebookUrl, settings.instagramUrl, settings.youtubeUrl].filter(Boolean);
  return (
    <>
      <Header logo={<Logo src={settings.logo} name={`${settings.businessName}, home`} eager className="max-h-[3.25rem] max-w-[11.5rem] sm:max-w-[13rem] lg:max-h-[4.25rem] lg:max-w-[15rem]" />} />
      <main id="main" tabIndex={-1} className="outline-none">{children}</main>
      <Footer />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Organization",
          "@id": `${SITE_URL}/#organization`,
          name: settings.businessName,
          url: SITE_URL,
          logo: `${SITE_URL}/brand/logo.png`,
          description: settings.seoDescription,
          email: settings.contactEmail,
          telephone: `+1-${settings.phone}`,
          founder: { "@type": "Person", name: "Derrick Potts" },
          areaServed: { "@type": "Country", name: "United States" },
          ...(social.length ? { sameAs: social } : {}),
        }}
      />
    </>
  );
}
