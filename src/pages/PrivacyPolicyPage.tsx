import * as React from "react";
import { Link } from "wouter";
import {
  PlateKicker,
  EtchedCard,
  CopperplateButton,
} from "@/components/ui/copperplate-primitives";
import { ArrowLeft, Mail, Globe } from "lucide-react";

export function PrivacyPolicyPage() {
  return (
    <div className="relative min-h-screen text-[var(--ctl-text)] bg-[var(--ctl-paper)] overflow-hidden">
      <div className="max-w-4xl mx-auto px-6 py-16 space-y-12">
        {/* Back Link */}
        <div>
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[var(--ctl-ink)] hover:underline transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Return to Top</span>
          </Link>
        </div>

        {/* Page Header */}
        <div className="space-y-4 border-b border-[var(--ctl-line)] pb-8">
          <PlateKicker>PROQUOMENT LABS | PROQUOMENT PRIVATE LIMITED</PlateKicker>
          <h1 className="font-serif text-4xl sm:text-5xl text-[var(--ctl-text)] leading-tight">
            Privacy Policy
          </h1>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-serif italic text-[var(--ctl-soft)]">
            <span>Last Updated: 7 December 2026</span>
            <span>·</span>
            <span>
              Website:{" "}
              <a
                href="https://labs.proquoment.in"
                className="text-[var(--ctl-ink)] hover:underline not-italic font-sans font-medium"
              >
                https://labs.proquoment.in
              </a>
            </span>
            <span>·</span>
            <span>Legal Entity: Proquoment Private Limited</span>
            <span>·</span>
            <span>Registered Office: Gurgaon, Haryana, India</span>
            <span>·</span>
            <span>
              Contact:{" "}
              <a
                href="mailto:contact@proquoment.in"
                className="text-[var(--ctl-ink)] hover:underline not-italic font-sans font-medium"
              >
                contact@proquoment.in
              </a>
            </span>
          </div>
        </div>

        {/* Main Legal Content Card */}
        <EtchedCard className="p-8 sm:p-12 space-y-10 text-[var(--ctl-text)] text-sm sm:text-[15px] leading-relaxed">
          {/* Section 1 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">01.</span>
              <span>Introduction</span>
            </h2>
            <p>
              Proquoment Labs is a technology and AI engineering brand operated by{" "}
              <strong>Proquoment Private Limited</strong> (&ldquo;Proquoment&rdquo;, &ldquo;we&rdquo;,
              &ldquo;us&rdquo; or &ldquo;our&rdquo;).
            </p>
            <p>
              We respect your privacy and are committed to protecting the personal and business
              information you share with us.
            </p>
            <p>
              This Privacy Policy explains what information we collect, how we use it, when we share
              it and how we protect it when you visit our website, contact us or engage our services.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We handle information in accordance with applicable Indian data protection and
              information technology laws, including the Digital Personal Data Protection Act, 2023,
              to the extent its relevant provisions are in force, and other applicable regulations.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">02.</span>
              <span>Information We Collect</span>
            </h2>
            <p>We may collect the following information:</p>

            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">Information you provide:</h3>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>Name and email address.</li>
                <li>Company or organisation name.</li>
                <li>Project budget or estimated budget.</li>
                <li>Project requirements and descriptions.</li>
                <li>Information shared through emails, enquiries, documents or consultations.</li>
              </ul>
            </div>

            <div className="space-y-2 pt-1">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">Technical information:</h3>
              <p>
                When you visit our website, we may automatically collect certain technical
                information, including:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>IP address and browser information.</li>
                <li>Device and operating system details.</li>
                <li>Pages visited and website interactions.</li>
                <li>Referring URLs and approximate location.</li>
                <li>Website performance and error information.</li>
              </ul>
            </div>

            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We collect only the information reasonably necessary for our business and website
              operations.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">03.</span>
              <span>How We Use Your Information</span>
            </h2>
            <p>We use collected information to:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Respond to enquiries and consultation requests.</li>
              <li>Understand project requirements and prepare proposals.</li>
              <li>Provide software development, AI engineering and automation services.</li>
              <li>Communicate with clients and manage projects.</li>
              <li>Maintain and improve our website.</li>
              <li>Monitor website performance and security.</li>
              <li>Meet legal, accounting and contractual obligations.</li>
            </ul>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We do not sell, rent or trade your personal information to advertisers or data brokers.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">04.</span>
              <span>Cookies and Website Analytics</span>
            </h2>
            <p>
              We use cookies and similar technologies to support website functionality and understand
              how visitors interact with our website.
            </p>
            <p>
              We use <strong className="text-[var(--ctl-ink)]">PostHog</strong> for website
              analytics, which may collect information such as page visits, browser details,
              interactions and technical identifiers.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              You can manage or disable cookies through your browser settings. Where required by
              applicable law, we will obtain consent before using non-essential tracking technologies.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">05.</span>
              <span>Third-Party Services</span>
            </h2>
            <p>
              We use trusted technology providers to operate our website and deliver our services.
              These may include:
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>
                <strong className="text-[var(--ctl-ink)]">Supabase:</strong> Database and backend
                infrastructure.
              </li>
              <li>
                <strong className="text-[var(--ctl-ink)]">Vercel:</strong> Website hosting and
                deployment.
              </li>
              <li>
                <strong className="text-[var(--ctl-ink)]">PostHog:</strong> Website analytics.
              </li>
              <li>
                <strong className="text-[var(--ctl-ink)]">Other providers:</strong> Email, cloud
                hosting, payment, development and business tools.
              </li>
            </ul>
            <p>
              These providers may process information as necessary to provide their services to us.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Their processing activities are subject to their respective terms, privacy policies and
              applicable contractual arrangements.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">06.</span>
              <span>Artificial Intelligence and Client Information</span>
            </h2>
            <p>
              Our services may use AI technologies and third-party AI providers, including OpenAI,
              Anthropic, Google Gemini, DeepSeek, OpenRouter and other providers.
            </p>
            <p>
              Depending on the project, information such as prompts, documents, code snippets and
              technical data may be processed through these services to deliver the agreed
              functionality.
            </p>
            <p className="font-medium text-[var(--ctl-ink)]">Our commitments are:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>
                We do not independently use confidential client information or proprietary client
                code to train public AI foundation models.
              </li>
              <li>
                We do not knowingly disclose confidential client information except as necessary for
                authorised services or as legally required.
              </li>
              <li>
                We take reasonable steps to limit the information shared with third-party AI
                providers.
              </li>
              <li>
                Where a project requires specific data-processing or retention restrictions, these
                must be agreed upon before processing begins.
              </li>
              <li>
                Third-party AI providers may have their own data retention and processing practices.
                We do not guarantee zero-data-retention arrangements across every provider.
              </li>
            </ul>
          </section>

          {/* Section 7 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">07.</span>
              <span>Data Sharing and International Transfers</span>
            </h2>
            <p>
              We may share information with employees, authorised contractors, professional advisers
              and service providers where necessary to operate our business or deliver contracted
              services.
            </p>
            <p>
              We may also disclose information where required by law or a lawful governmental request.
            </p>
            <p>
              As we work with clients internationally and use global technology providers, information
              may be processed or stored in countries outside India.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Where required, we take reasonable steps to ensure that such processing and transfers
              comply with applicable legal and contractual requirements.
            </p>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">08.</span>
              <span>Data Storage and Security</span>
            </h2>
            <p>
              We take reasonable technical and organisational measures to protect information against
              unauthorised access, misuse, loss or disclosure.
            </p>
            <p>
              These measures may include access restrictions, authentication, secure communication,
              infrastructure safeguards and appropriate backup procedures.
            </p>
            <p>However, no internet-based system can be guaranteed to be completely secure.</p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We retain information only for as long as reasonably necessary for business,
              contractual, legal and operational purposes. Where information is no longer required,
              we take reasonable steps to delete or securely dispose of it, subject to legal
              retention requirements and protected backups.
            </p>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">09.</span>
              <span>Your Privacy Rights</span>
            </h2>
            <p>Depending on applicable law, you may have the right to:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Request access to your personal information.</li>
              <li>Request correction of inaccurate information.</li>
              <li>Request deletion where legally permissible.</li>
              <li>Withdraw consent where processing is based on consent.</li>
              <li>Raise concerns or complaints about how your information is handled.</li>
            </ul>
            <div className="p-5 rounded-[2px] border border-[var(--ctl-line)] bg-[var(--ctl-wash)] space-y-1.5 text-xs sm:text-sm">
              <p className="font-medium text-[var(--ctl-text)]">
                To exercise these rights, contact us at:
              </p>
              <p>
                Email:{" "}
                <a
                  href="mailto:contact@proquoment.in"
                  className="font-semibold text-[var(--ctl-ink)] hover:underline"
                >
                  contact@proquoment.in
                </a>
              </p>
              <p>
                Subject: <strong className="text-[var(--ctl-ink)]">Privacy Rights Request</strong>
              </p>
            </div>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We may request reasonable information to verify your identity before processing a
              request.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We will handle requests in accordance with applicable legal requirements.
            </p>
          </section>

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">10.</span>
              <span>Third-Party Websites</span>
            </h2>
            <p>Our website may contain links to third-party websites or services.</p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We are not responsible for their content, security or privacy practices. We encourage
              you to review their respective privacy policies before sharing information.
            </p>
          </section>

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">11.</span>
              <span>Children&apos;s Privacy</span>
            </h2>
            <p>
              Our website and professional services are intended primarily for businesses and
              professionals.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We do not knowingly collect personal information from children in circumstances where
              such collection is not legally permitted.
            </p>
          </section>

          {/* Section 12 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">12.</span>
              <span>Changes to This Policy</span>
            </h2>
            <p>
              We may update this Privacy Policy to reflect changes in our services, technology,
              business practices or applicable laws.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any updated version will be published on this page with a revised Last Updated date.
            </p>
          </section>

          {/* Section 13 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">13.</span>
              <span>Contact Us</span>
            </h2>
            <p>
              For questions, privacy requests or complaints concerning this Privacy Policy, please
              contact:
            </p>
            <div className="p-6 rounded-[2px] border border-[var(--ctl-line)] bg-[var(--ctl-wash)] space-y-2 text-sm">
              <p className="font-serif font-bold text-[var(--ctl-text)] text-base">
                Proquoment Private Limited
              </p>
              <p className="text-xs text-[var(--ctl-soft)]">Operating Brand: Proquoment Labs</p>
              <p className="text-xs text-[var(--ctl-soft)]">Gurgaon, Haryana, India</p>
              <p className="text-xs text-[var(--ctl-text)] flex items-center gap-1.5 pt-1">
                <Globe className="w-3.5 h-3.5 text-[var(--ctl-ink)]" />
                <span>
                  Website:{" "}
                  <a
                    href="https://labs.proquoment.in"
                    className="text-[var(--ctl-ink)] hover:underline"
                  >
                    https://labs.proquoment.in
                  </a>
                </span>
              </p>
              <p className="text-xs text-[var(--ctl-text)] flex items-center gap-1.5">
                <Mail className="w-3.5 h-3.5 text-[var(--ctl-ink)]" />
                <span>
                  Email:{" "}
                  <a
                    href="mailto:contact@proquoment.in"
                    className="text-[var(--ctl-ink)] hover:underline"
                  >
                    contact@proquoment.in
                  </a>
                </span>
              </p>
            </div>
          </section>
        </EtchedCard>

        {/* Bottom Navigation */}
        <div className="pt-4 border-t border-[var(--ctl-line)] flex items-center justify-between gap-4">
          <Link href="/">
            <CopperplateButton variant="paper" className="text-xs">
              &larr; Return to Home
            </CopperplateButton>
          </Link>
          <Link href="/terms-of-service">
            <CopperplateButton variant="paper" className="text-xs">
              Terms of Service &rarr;
            </CopperplateButton>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default PrivacyPolicyPage;
