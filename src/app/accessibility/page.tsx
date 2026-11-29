import { LegalShell } from "@/components/legal-shell";
import { site } from "@/lib/site";
import { buildMetadata } from "@/lib/seo";

export const metadata = buildMetadata({
  title: "Accessibility — WCAG 2.2 AA commitment",
  description: "Our WCAG 2.2 AA target, what we have implemented, known limitations and how to report an accessibility problem on the site or PDFs.",
  path: "/accessibility",
});

export default function AccessibilityPage() {
  return (
    <LegalShell
      title="Accessibility"
      intro="We want the checker and the packs to be usable by as many landlords as possible."
      breadcrumb="Accessibility"
      path="/accessibility"
    >
      <h2>Our target</h2>
      <p>
        We aim to meet WCAG 2.2 AA for the website. That includes keyboard navigation, visible focus states, semantic
        headings, form labels, error messages, sufficient contrast and reduced-motion support.
      </p>

      <h2>What we have done</h2>
      <ul>
        <li>Semantic HTML and a skip link.</li>
        <li>Labels tied to every form field and inline error messages.</li>
        <li>Keyboard-operable navigation, accordions and wizard controls.</li>
        <li>Text alternatives for decorative icons and status indicators that do not rely on colour alone.</li>
        <li>Responsive layout down to 360px and tap targets of at least 44px where practical.</li>
        <li>Reduced-motion support.</li>
      </ul>

      <h2>Known limitations</h2>
      <ul>
        <li>The generated PDFs use a standard sans-serif font and a fixed layout. They are designed to be readable but are not tagged PDFs.</li>
        <li>Dodo Payments&apos; hosted checkout is a third-party interface. We do not control its accessibility.</li>
        <li>Some legal terms are explained in plain English but may still be difficult to read. Contact us if you need a simpler explanation.</li>
      </ul>

      <h2>Report a problem</h2>
      <p>
        Email <a href={`mailto:${site.email}`}>{site.email}</a> with the page, the device and what went wrong. We aim to
        respond within two working days and will fix material issues as soon as practical.
      </p>

      <h2>Alternative formats</h2>
      <p>
        If you need a pack in a different format, contact us before ordering and we will tell you what is possible. The
        pack is a PDF; we cannot provide a Word version at launch.
      </p>
    </LegalShell>
  );
}
