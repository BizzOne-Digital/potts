/**
 * Every admin-editable page field, with the copy used until it is changed.
 * The admin editor, validation and seed script are all generated from this file.
 */
export type FieldType = "text" | "textarea" | "image" | "list";

export interface ContentField {
  section: string;
  label: string;
  type: FieldType;
  default: string;
  max?: number;
  help?: string;
}

type Fields = Record<string, ContentField>;

const text = (section: string, label: string, value: string, max = 160): ContentField => ({ section, label, type: "text", default: value, max });
const area = (section: string, label: string, value: string, max = 1200): ContentField => ({ section, label, type: "textarea", default: value, max });
const list = (section: string, label: string, value: string[]): ContentField => ({ section, label, type: "list", default: value.join("\n"), max: 1500, help: "One item per line" });
const image = (section: string, label: string, value: string, help?: string): ContentField => ({ section, label, type: "image", default: value, help });
const seo = (title: string, description: string) => ({
  seoTitle: text("Search engines", "SEO title", title, 70),
  seoDescription: area("Search engines", "SEO description", description, 200),
});

const home = {
  heroHeading: text("Hero", "Heading", "Expert Scanner & Unication Pager Programming, Tailored to You"),
  heroText: area("Hero", "Description", "Professional, reliable programming for scanners and Unication pagers, built around your specific area and listening needs.", 300),
  heroPrimaryLabel: text("Hero", "Primary button", "Get a Quote", 40),
  heroSecondaryLabel: text("Hero", "Secondary button", "Explore Services", 40),
  heroImageDesktop: image("Hero", "Desktop image", "/images/hero-desktop.webp", "2400 x 1350. Keep the left half clear for text."),
  heroImageMobile: image("Hero", "Mobile image", "/images/hero-mobile.webp", "1080 x 1600. Keep the top third clear for text."),
  trustOne: text("Trust bar", "First point", "30+ Years in Fire Service", 60),
  trustTwo: text("Trust bar", "Second point", "5 Years in Business", 60),
  trustThree: text("Trust bar", "Third point", "Nationwide Service", 60),
  servicesHeading: text("Services", "Heading", "Programming Services"),
  servicesText: area("Services", "Description", "Custom programming solutions for scanners and Unication pagers, set up for your area and needs.", 300),
  aboutHeading: text("About preview", "Heading", "Experience You Can Trust"),
  aboutText: area("About preview", "Text", "With more than 30 years of experience in the career fire service, Potts Radio & Scanner Programming brings hands-on knowledge and a personal understanding of customers' listening needs to every scanner and Unication pager setup."),
  aboutButton: text("About preview", "Button", "About Potts", 40),
  aboutImage: image("About preview", "Image", "/images/workstation.webp"),
  stepsHeading: text("How it works", "Heading", "Get a Quote in 3 Simple Steps"),
  stepsText: area("How it works", "Description", "A quick, easy process to get your scanner or pager professionally programmed.", 300),
  stepOneTitle: text("How it works", "Step 1 title", "Tell Us Your Device", 60),
  stepOneText: area("How it works", "Step 1 text", "Provide your scanner or pager model.", 240),
  stepTwoTitle: text("How it works", "Step 2 title", "Share Your Area", 60),
  stepTwoText: area("How it works", "Step 2 text", "Tell us your location and the counties or agencies you would like to monitor where legally permitted and supported.", 240),
  stepThreeTitle: text("How it works", "Step 3 title", "Get Your Quote", 60),
  stepThreeText: area("How it works", "Step 3 text", "Receive a personalized quote for your programming requirements.", 240),
  reviewsHeading: text("Reviews", "Heading", "Customer Reviews"),
  reviewsText: area("Reviews", "Text when reviews are published", "What customers say about their scanner and pager programming.", 300),
  reviewsEmptyText: area("Reviews", "Text before the first review", "Has Potts programmed your scanner or pager? Share your experience to help other listeners.", 300),
  ...seo(
    "Scanner & Unication Pager Programming | Potts Radio",
    "Professional scanner and Unication pager programming across the United States. Custom radio setups and pre-programmed SD cards tailored to your listening needs.",
  ),
} satisfies Fields;

const about = {
  heading: text("Page header", "Heading", "About Potts Radio & Scanner Programming"),
  intro: area("Page header", "Introduction", "Scanner and Unication pager programming from someone who has spent a career in the fire service.", 300),
  headerImage: image("Page header", "Image", "/images/workstation.webp"),
  storyHeading: text("Our story", "Heading", "A Lifelong Passion for Radio Communications"),
  storyText: area("Our story", "Text", "My interest in scanners began when I was five years old and fell in love with the fire service. As I got older, I taught myself how to program scanners and pagers. I've now spent more than 30 years in the career fire service, bringing hands-on experience and a personal understanding of customers' needs to every scanner and Unication pager I program.", 3000),
  storySignature: text("Our story", "Signature", "Derrick Potts, Owner", 80),
  storyImage: image("Our story", "Image", "/images/service-scanner.webp"),
  experienceHeading: text("Fire service experience", "Heading", "Hands-On Fire Service Experience"),
  experienceText: area("Fire service experience", "Text", "More than 30 years in the career fire service means knowing what it is like to depend on a radio. That perspective shapes how each scanner and pager is set up: organized clearly, labeled in plain language, and focused on what you want to hear."),
  experienceImage: image("Fire service experience", "Image", "/images/fire-gear.webp"),
  approachHeading: text("Our approach", "Heading", "Our Approach to Programming"),
  approachText: area("Our approach", "Description", "No two listeners want the same setup, so the work starts with your device and your area.", 300),
  approachOneTitle: text("Our approach", "Point 1 title", "Start with your device", 60),
  approachOneText: area("Our approach", "Point 1 text", "Every model handles systems and settings differently. Programming is matched to what your scanner or pager supports.", 300),
  approachTwoTitle: text("Our approach", "Point 2 title", "Focus on your area", 60),
  approachTwoText: area("Our approach", "Point 2 text", "You choose the counties and agencies that matter to you, where they are legally available and supported.", 300),
  approachThreeTitle: text("Our approach", "Point 3 title", "Set it up your way", 60),
  approachThreeText: area("Our approach", "Point 3 text", "Channels, talkgroups, and alert preferences are arranged around how you plan to listen.", 300),
  whyHeading: text("Why choose Potts", "Heading", "Why Choose Potts"),
  whyItems: list("Why choose Potts", "Reasons", [
    "More than 30 years of career fire service experience",
    "5 years in business",
    "Personalized programming for every customer",
    "Device-specific solutions for scanners and Unication pagers",
    "Customer-focused service from quote to completion",
  ]),
  nationwideHeading: text("Nationwide service", "Heading", "Nationwide Service"),
  nationwideText: area("Nationwide service", "Text", "Potts Radio & Scanner Programming works with customers across the United States. Send your device details and location through the quote form, and you will receive a personalized quote for your setup."),
  galleryHeading: text("Gallery", "Heading", "Recent Work"),
  ...seo(
    "About Us | Potts Radio & Scanner Programming",
    "Meet Potts Radio & Scanner Programming: more than 30 years of career fire service experience behind every scanner and Unication pager setup.",
  ),
} satisfies Fields;

const services = {
  heading: text("Page header", "Heading", "Scanner & Pager Programming Services"),
  intro: area("Page header", "Introduction", "Custom programming for your scanner or Unication pager, based on your device, your area, and what you want to hear.", 300),
  headerImage: image("Page header", "Image", "/images/service-frequency.webp"),
  noticeHeading: text("Availability notice", "Heading", "What can be programmed"),
  noticeText: area("Availability notice", "Text", "Availability depends on device compatibility, applicable laws, and accessible radio systems. Encrypted or restricted communications cannot be monitored, and programming does not provide access to them. Customers are responsible for following the scanner laws in their state."),
  ...seo(
    "Scanner & Unication Pager Programming Services | Potts Radio",
    "Scanner programming from $40, Unication pager programming from $50, frequency and talkgroup setup, and pre-programmed SD cards for compatible Uniden scanners.",
  ),
} satisfies Fields;

const quote = {
  heading: text("Page header", "Heading", "Request Your Custom Programming Quote"),
  intro: area("Page header", "Introduction", "Tell us about your device and programming requirements, and we'll get back to you with a personalized quote.", 300),
  headerImage: image("Page header", "Image", "/images/service-pager.webp"),
  sideHeading: text("Side panel", "Heading", "Helpful details to include"),
  sideItems: list("Side panel", "Tips", [
    "The exact model printed on your scanner or pager",
    "The counties you want to cover",
    "Specific fire, EMS, or public safety agencies you follow",
    "How you use the device: at home, mobile, or on duty",
  ]),
  successText: area("Confirmation", "Message after submitting", "Your request has been received. We'll review your device and area, then get back to you with a personalized quote.", 400),
  ...seo(
    "Get a Quote | Scanner & Pager Programming | Potts Radio",
    "Request a custom quote for scanner programming, Unication pager programming, or a pre-programmed SD card. Service available nationwide.",
  ),
} satisfies Fields;

const contact = {
  heading: text("Page header", "Heading", "Get in Touch"),
  intro: area("Page header", "Introduction", "Have a question about your scanner, pager, or an existing request? Send a message or contact us directly.", 300),
  headerImage: image("Page header", "Image", "/images/service-scanner.webp"),
  formHeading: text("Contact form", "Heading", "Send a Message"),
  quoteHint: area("Contact form", "Quote reminder", "Looking for pricing? The quote form collects the device and area details needed for an accurate price.", 300),
  successText: area("Confirmation", "Message after submitting", "Your message has been received. We'll get back to you as soon as we can.", 400),
  ...seo(
    "Contact Us | Potts Radio & Scanner Programming",
    "Contact Potts Radio & Scanner Programming by phone, email, or message with questions about scanner and Unication pager programming.",
  ),
} satisfies Fields;

const reviews = {
  heading: text("Page header", "Heading", "Customer Reviews"),
  intro: area("Page header", "Introduction", "Feedback from customers about their scanner and Unication pager programming.", 300),
  headerImage: image("Page header", "Image", "/images/workstation.webp"),
  listHeading: text("Reviews", "Heading", "What Customers Say"),
  formHeading: text("Review form", "Heading", "Write a Review"),
  formText: area("Review form", "Introduction", "Tell us how your programming worked out. Reviews are checked for spam before they appear on this page.", 300),
  successText: area("Confirmation", "Message after submitting", "Your review has been received. It will appear on the website once it has been checked.", 400),
  ...seo(
    "Customer Reviews | Potts Radio & Scanner Programming",
    "Read customer reviews of Potts Radio & Scanner Programming, or share your own experience with scanner and Unication pager programming.",
  ),
} satisfies Fields;

const pay = {
  heading: text("Page header", "Heading", "Pay Online"),
  intro: area("Page header", "Introduction", "Pay for a confirmed scanner, pager, or SD card quote.", 300),
  headerImage: image("Page header", "Image", "/images/service-frequency.webp"),
  stepsHeading: text("How it works", "Heading", "How to Pay"),
  stepOneTitle: text("How it works", "Step 1 title", "Confirm your quote", 60),
  stepOneText: area("How it works", "Step 1 text", "Make sure you have received your final price before paying.", 240),
  stepTwoTitle: text("How it works", "Step 2 title", "Have your details ready", 60),
  stepTwoText: area("How it works", "Step 2 text", "You will need your quoted amount and the quote reference you received after submitting your request.", 240),
  stepThreeTitle: text("How it works", "Step 3 title", "Complete your payment", 60),
  stepThreeText: area("How it works", "Step 3 text", "Enter the quoted amount and include your quote reference so the payment can be matched to your order.", 240),
  payHeading: text("Payment box", "Heading", "Pay for your quote"),
  payText: area("Payment box", "Text", "Use the amount and reference from your quote. The payment page opens in a new tab.", 300),
  payButton: text("Payment box", "Button", "Pay Now", 40),
  ...seo(
    "Pay Online | Potts Radio & Scanner Programming",
    "Pay online for a confirmed scanner programming, Unication pager programming, or pre-programmed SD card quote.",
  ),
} satisfies Fields;

const shared = {
  ctaHeading: text("Call to action banner", "Heading", "Ready to Get Started?"),
  ctaText: area("Call to action banner", "Text", "Get a custom quote for your scanner or Unication pager today.", 240),
  ctaButton: text("Call to action banner", "Button", "Get a Quote", 40),
  footerText: area("Footer", "Business description", "Custom scanner and Unication pager programming, backed by more than 30 years of career fire service experience.", 300),
} satisfies Fields;

export const pageDefinitions = {
  home: { label: "Home", path: "/", fields: home },
  about: { label: "About Us", path: "/about", fields: about },
  services: { label: "Services", path: "/services", fields: services },
  quote: { label: "Get a Quote", path: "/get-a-quote", fields: quote },
  reviews: { label: "Reviews", path: "/reviews", fields: reviews },
  pay: { label: "Pay Online", path: "/pay-online", fields: pay },
  contact: { label: "Contact", path: "/contact", fields: contact },
  shared: { label: "Banner & Footer", path: null, fields: shared },
} as const;

export type PageKey = keyof typeof pageDefinitions;
export type PageData<K extends PageKey> = Record<keyof (typeof pageDefinitions)[K]["fields"], string>;
export const PAGE_KEYS = Object.keys(pageDefinitions) as PageKey[];

export function isPageKey(value: string): value is PageKey {
  return Object.hasOwn(pageDefinitions, value);
}

export function pageFields(key: PageKey): Record<string, ContentField> {
  return pageDefinitions[key].fields;
}

/** Fills in defaults for anything not saved yet, and drops unknown fields. */
export function mergePageData<K extends PageKey>(key: K, saved: Record<string, unknown> | null | undefined): PageData<K> {
  const entries = Object.entries(pageFields(key)).map(([name, field]) => {
    const value = saved?.[name];
    return [name, typeof value === "string" && value !== "" ? value : field.default];
  });
  return Object.fromEntries(entries) as PageData<K>;
}
