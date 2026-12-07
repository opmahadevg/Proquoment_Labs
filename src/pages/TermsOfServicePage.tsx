import * as React from "react";
import { Link } from "wouter";
import {
  PlateKicker,
  EtchedCard,
  CopperplateButton,
} from "@/components/ui/copperplate-primitives";
import { ArrowLeft, Mail, Globe } from "lucide-react";

export function TermsOfServicePage() {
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
            Terms of Service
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
            <p>Welcome to Proquoment Labs.</p>
            <p>
              Proquoment Labs is operated by <strong>Proquoment Private Limited</strong>{" "}
              (&ldquo;Proquoment&rdquo;, &ldquo;we&rdquo;, &ldquo;us&rdquo; or &ldquo;our&rdquo;).
            </p>
            <p>
              These Terms of Service govern your use of our website and the professional services we
              provide, including AI engineering, software development, digital product development
              and business process automation.
            </p>
            <p>By accessing our website, you agree to these Terms.</p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              If you engage our services, the applicable proposal, Statement of Work (SOW), Master
              Services Agreement (MSA) or other written agreement will also govern the engagement.
            </p>
          </section>

          {/* Section 2 */}
          <section className="space-y-4">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">02.</span>
              <span>Our Services</span>
            </h2>
            <p>Proquoment Labs provides technology services across three primary areas:</p>

            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                AI SaaS and Digital Product Engineering
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>AI-powered applications and SaaS platforms.</li>
                <li>MVP development and product engineering.</li>
                <li>Full-stack software development.</li>
                <li>API architecture and integrations.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                Business Process Automation
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>AI agents and automated workflows.</li>
                <li>Document processing and data extraction.</li>
                <li>CRM and ERP integrations.</li>
                <li>Custom business process automation.</li>
              </ul>
            </div>

            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                Web Applications and Digital Experiences
              </h3>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>Business websites and web applications.</li>
                <li>Customer portals and dashboards.</li>
                <li>Digital interfaces and design systems.</li>
                <li>Application modernisation and AI integration.</li>
              </ul>
            </div>

            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              The exact services, deliverables and timelines will be defined in the relevant project
              agreement.
            </p>
          </section>

          {/* Section 3 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">03.</span>
              <span>Project Engagements</span>
            </h2>
            <p>We may work with clients through:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Fixed-price development projects.</li>
              <li>Monthly engineering and consulting retainers.</li>
              <li>Time-bound MVP development sprints.</li>
            </ul>
            <p>
              Before starting a project, the parties will agree on the relevant scope, deliverables,
              timelines, fees and payment terms through a written proposal, SOW or other commercial
              agreement.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Submitting an enquiry or booking a consultation does not automatically create a paid
              engagement.
            </p>
          </section>

          {/* Section 4 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">04.</span>
              <span>Client Responsibilities</span>
            </h2>
            <p>Clients are expected to:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Provide accurate project requirements and information.</li>
              <li>Supply necessary documents, credentials and system access.</li>
              <li>Ensure they have the legal rights to use materials and data provided to us.</li>
              <li>Provide timely feedback, approvals and decisions.</li>
              <li>Make payments according to the agreed schedule.</li>
              <li>Ensure their instructions and intended use of our services comply with applicable laws.</li>
            </ul>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Delays caused by missing information, approvals or client dependencies may affect
              project timelines.
            </p>
          </section>

          {/* Section 5 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">05.</span>
              <span>Scope Changes and Additional Work</span>
            </h2>
            <p>
              Our responsibility is limited to the scope agreed upon in the applicable project
              agreement.
            </p>
            <p>
              Additional features, integrations, revisions or requirements outside the agreed scope
              may involve additional charges and revised timelines.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any significant scope change must be approved in writing before the additional work
              begins.
            </p>
          </section>

          {/* Section 6 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">06.</span>
              <span>Fees and Payments</span>
            </h2>
            <p>
              Project fees, payment milestones and billing arrangements will be specified in the
              relevant proposal, SOW or agreement.
            </p>
            <p>Unless otherwise agreed:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Invoices are payable within 14 calendar days of issuance.</li>
              <li>Project work may begin after receipt of the agreed advance payment.</li>
              <li>Applicable taxes, including GST, will be charged where required by law.</li>
              <li>
                Third-party subscriptions, hosting, API usage and software costs are payable by the
                Client where agreed.
              </li>
            </ul>
            <p>
              If payments are overdue, we may suspend work, delay delivery or restrict access to
              project services where contractually and legally permissible.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any refunds will be handled according to the applicable project agreement and
              applicable law.
            </p>
          </section>

          {/* Section 7 */}
          <section className="space-y-5">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">07.</span>
              <span>Intellectual Property Ownership</span>
            </h2>
            <p>
              We believe clients should own the bespoke products and solutions developed specifically
              for them, subject to the following conditions.
            </p>

            {/* 7.1 */}
            <div className="p-6 rounded-[2px] border border-[var(--ctl-ink)] bg-[var(--ctl-wash)] space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">7.1 Client Ownership</h3>
              <p>
                After full payment of all applicable fees, Proquoment will assign its assignable
                intellectual property rights in the bespoke deliverables specifically created for the
                Client under the relevant agreement.
              </p>
              <p>
                These may include custom-developed code, project-specific designs, software modules,
                automation workflows and technical documentation.
              </p>
              <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
                The assignment will be documented in writing and will follow applicable legal
                requirements.
              </p>
            </div>

            {/* 7.2 */}
            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                7.2 Proquoment&apos;s Existing Technology
              </h3>
              <p>
                Proquoment retains ownership of its pre-existing and reusable technology, including:
              </p>
              <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
                <li>Internal tools and frameworks.</li>
                <li>Reusable code libraries and components.</li>
                <li>Development utilities and templates.</li>
                <li>General AI agents, algorithms and workflows.</li>
                <li>Technical methods and know-how.</li>
              </ul>
              <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
                Where these components are incorporated into a Client&apos;s deliverables, the Client
                receives a perpetual, worldwide, royalty-free licence to use and modify them as part
                of those deliverables, subject to applicable third-party licence restrictions.
              </p>
            </div>

            {/* 7.3 */}
            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                7.3 Third-Party Software
              </h3>
              <p>
                Some projects may use open-source software, external APIs, commercial libraries or
                other third-party technologies.
              </p>
              <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
                These components remain subject to their respective licences and terms. Proquoment
                cannot transfer ownership of intellectual property belonging to third parties.
              </p>
            </div>

            {/* 7.4 */}
            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                7.4 AI-Generated Content
              </h3>
              <p>Certain deliverables may contain AI-generated material.</p>
              <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
                Ownership and licensing of such material depend on applicable law and the terms of
                the relevant AI provider. We will assign our assignable rights in eligible bespoke
                deliverables but cannot guarantee exclusive copyright ownership over every
                AI-generated output.
              </p>
            </div>

            {/* 7.5 */}
            <div className="space-y-2">
              <h3 className="font-serif text-lg text-[var(--ctl-ink)]">
                7.5 Client Work and Confidentiality
              </h3>
              <p>
                We will never publicly display or use Client projects, code, screenshots, designs,
                business names or project information in our portfolio, marketing materials or public
                demonstrations without the Client&apos;s prior written permission.
              </p>
            </div>
          </section>

          {/* Section 8 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">08.</span>
              <span>Confidentiality</span>
            </h2>
            <p>We respect the confidentiality of our clients&apos; business and technical information.</p>
            <p>
              Both parties agree not to disclose confidential information received during an
              engagement to unauthorised third parties.
            </p>
            <p>
              Confidential information may include source code, business plans, technical
              documentation, financial information, customer data and proprietary processes.
            </p>
            <p>
              Information may be shared with authorised employees, contractors, professional advisers
              and service providers where necessary, provided appropriate confidentiality obligations
              apply.
            </p>
            <p>
              This obligation does not apply to information that is publicly available without
              breach, independently developed or required to be disclosed by law.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Confidentiality obligations continue after the engagement ends.
            </p>
          </section>

          {/* Section 9 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">09.</span>
              <span>Artificial Intelligence Services</span>
            </h2>
            <p>
              Our services may involve AI models and third-party providers, including OpenAI,
              Anthropic, Google Gemini, DeepSeek, OpenRouter and other providers.
            </p>
            <p>
              Clients acknowledge that AI systems are probabilistic and may generate inaccurate,
              incomplete or unexpected results.
            </p>
            <p>
              Although we may implement testing, validation and safeguards, we cannot guarantee that
              every AI-generated output will be correct or error-free.
            </p>
            <p>
              Clients are responsible for reviewing outputs before relying on them for important
              financial, legal, medical, safety-related or other consequential decisions.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Third-party AI providers may change their pricing, terms, availability, functionality
              or data-processing practices. Where such changes materially affect a project, the
              parties will discuss reasonable alternatives and any necessary scope or cost
              adjustments.
            </p>
          </section>

          {/* Section 10 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">10.</span>
              <span>Data Protection</span>
            </h2>
            <p>
              We handle personal information in accordance with our{" "}
              <Link href="/privacy-policy" className="text-[var(--ctl-ink)] hover:underline">
                Privacy Policy
              </Link>{" "}
              and applicable data protection laws.
            </p>
            <p>
              Where we process personal data on behalf of a Client, additional data-processing terms
              may be agreed through a separate Data Processing Agreement.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Clients are responsible for ensuring that they have the necessary rights and
              permissions to provide personal information and other data to us for the agreed
              services.
            </p>
          </section>

          {/* Section 11 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">11.</span>
              <span>Third-Party Services</span>
            </h2>
            <p>
              Our projects may depend on external platforms, APIs, cloud infrastructure, software
              licences and AI providers.
            </p>
            <p>
              We do not control independent third-party services and cannot guarantee their
              continuous availability or functionality.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Unless otherwise agreed, third-party subscription fees and usage charges required for
              a Client&apos;s project will be borne by the Client.
            </p>
          </section>

          {/* Section 12 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">12.</span>
              <span>Warranties and Limitations</span>
            </h2>
            <p>We aim to deliver services with reasonable professional skill and care.</p>
            <p>However, unless expressly agreed in writing, we do not guarantee:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Uninterrupted or error-free software operation.</li>
              <li>Completely accurate AI-generated outputs.</li>
              <li>Continuous availability of third-party services.</li>
              <li>Specific business results, revenue or commercial success.</li>
              <li>Compatibility with every future software update or external system.</li>
            </ul>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any specific maintenance, support, performance or service-level commitments must be
              included in the applicable project agreement.
            </p>
          </section>

          {/* Section 13 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">13.</span>
              <span>Limitation of Liability</span>
            </h2>
            <p>
              To the maximum extent permitted by applicable law, neither party shall be liable for
              indirect or consequential losses, including loss of profits, business opportunities,
              goodwill or anticipated savings.
            </p>
            <p>
              Subject to applicable legal restrictions and the exceptions agreed below,
              Proquoment&apos;s total aggregate liability arising from a particular project shall not
              exceed the total fees paid or payable under the relevant SOW during the twelve months
              preceding the event giving rise to the claim.
            </p>
            <p>
              Nothing in these Terms limits liability where such limitation is prohibited by law,
              including liability for fraud or wilful misconduct.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any additional liability arrangements for confidentiality, intellectual property or
              data protection may be agreed separately in the applicable MSA or SOW.
            </p>
          </section>

          {/* Section 14 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">14.</span>
              <span>Indemnification</span>
            </h2>
            <p>
              Clients are responsible for ensuring that materials, content and data supplied to
              Proquoment do not unlawfully infringe third-party rights.
            </p>
            <p>
              Clients shall be responsible for third-party claims arising directly from their
              unlawful materials, instructions or misuse of deliverables, to the extent caused by
              their actions or breach of these Terms.
            </p>
            <p>
              Proquoment shall remain responsible for its own contractual breaches and applicable
              legal obligations.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Any additional indemnification obligations will be governed by the relevant commercial
              agreement.
            </p>
          </section>

          {/* Section 15 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">15.</span>
              <span>Suspension and Termination</span>
            </h2>
            <p>
              Either party may terminate a commercial engagement in accordance with the applicable
              SOW or agreement.
            </p>
            <p>
              If no termination process has been agreed, either party may terminate for a material
              breach that remains unresolved for 30 days after written notice.
            </p>
            <p>
              Proquoment may suspend services for overdue payments, material contractual breaches or
              serious security and legal concerns.
            </p>
            <p>Upon termination:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>
                The Client must pay for services already performed and approved expenses incurred.
              </li>
              <li>Outstanding payments remain due.</li>
              <li>
                Delivery and transfer of completed work will be subject to the applicable payment
                and IP provisions.
              </li>
              <li>Each party must appropriately handle the other&apos;s confidential information.</li>
              <li>
                Refunds, where applicable, will be determined by the project agreement and applicable
                law.
              </li>
            </ul>
          </section>

          {/* Section 16 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">16.</span>
              <span>Website Use</span>
            </h2>
            <p>You agree not to:</p>
            <ul className="list-disc list-inside space-y-1.5 text-[var(--ctl-text)] pl-2">
              <li>Use our website for unlawful purposes.</li>
              <li>Attempt unauthorised access to our systems.</li>
              <li>Introduce malicious software or harmful code.</li>
              <li>Interfere with website security or functionality.</li>
              <li>Copy or commercially exploit our website content without permission.</li>
              <li>Misrepresent your identity or misuse our services.</li>
            </ul>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              We reserve the right to restrict access where necessary to protect our website and
              systems.
            </p>
          </section>

          {/* Section 17 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">17.</span>
              <span>Force Majeure</span>
            </h2>
            <p>
              Neither party shall be responsible for delays or failures caused by circumstances
              beyond its reasonable control, including natural disasters, governmental restrictions,
              war, widespread infrastructure failures, internet outages or major third-party service
              disruptions.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              The affected party shall make reasonable efforts to minimise the impact.
            </p>
          </section>

          {/* Section 18 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">18.</span>
              <span>Changes to These Terms</span>
            </h2>
            <p>
              We may update these Terms to reflect changes in our services, business practices or
              applicable laws.
            </p>
            <p>
              Updated versions will be published on our website with a revised Last Updated date.
            </p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              Changes to existing commercial agreements will require the acceptance or amendment
              process specified in those agreements.
            </p>
          </section>

          {/* Section 19 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">19.</span>
              <span>Governing Law and Disputes</span>
            </h2>
            <p>These Terms are governed by the laws of India.</p>
            <p>The parties will first attempt to resolve disputes through good-faith discussions.</p>
            <p className="text-[var(--ctl-soft)] text-xs sm:text-sm">
              If a dispute cannot be resolved, the competent courts having jurisdiction in
              Gurugram, Haryana, India, shall have jurisdiction, subject to applicable law.
            </p>
          </section>

          {/* Section 20 */}
          <section className="space-y-3">
            <h2 className="font-serif text-2xl text-[var(--ctl-text)] flex items-baseline gap-3">
              <span className="text-sm font-sans font-semibold text-[var(--ctl-ink)]">20.</span>
              <span>Contact Information</span>
            </h2>
            <p>
              For questions about these Terms, commercial engagements or legal matters, please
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
          <Link href="/privacy-policy">
            <CopperplateButton variant="paper" className="text-xs">
              Privacy Policy &rarr;
            </CopperplateButton>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default TermsOfServicePage;
