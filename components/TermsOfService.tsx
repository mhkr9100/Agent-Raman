/**
 * Terms of Service Component
 * Legal terms for using Raman AI
 */

import React from 'react';

interface TermsOfServiceProps {
  onClose?: () => void;
  onAccept?: () => void;
  showActions?: boolean;
}

export const TermsOfService: React.FC<TermsOfServiceProps> = ({
  onClose,
  onAccept,
  showActions = false,
}) => {
  const lastUpdated = '2025-01-01';

  return (
    <div className="bg-[#0D1117] text-[#E6EDF3] min-h-full">
      {/* Header */}
      <div className="sticky top-0 bg-[#161B22] border-b border-[#30363D] px-6 py-4 flex items-center justify-between z-10">
        <h1 className="text-xl font-semibold text-[#F0F6FC]">Terms of Service</h1>
        {onClose && (
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-[#30363D] transition-colors text-[#8B949E] hover:text-[#F0F6FC]"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Content */}
      <div className="max-w-3xl mx-auto px-6 py-8 space-y-8">
        <p className="text-[#8B949E] text-sm">Last updated: {lastUpdated}</p>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">1. Agreement to Terms</h2>
          <p className="text-[#8B949E] leading-relaxed">
            By accessing or using Raman AI ("the Service"), you agree to be bound by these Terms of
            Service. If you do not agree to these terms, please do not use the Service.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">2. Description of Service</h2>
          <p className="text-[#8B949E] leading-relaxed">
            Raman AI is an AI assistant application that allows users to:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Create and customize AI agents powered by various large language models</li>
            <li>Engage in conversations with AI agents for various purposes</li>
            <li>Store and sync conversation history across devices</li>
            <li>Create groups of AI agents for collaborative discussions</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">3. User Accounts</h2>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">3.1 Registration</h3>
            <p className="text-[#8B949E] leading-relaxed">
              To use certain features of the Service, you must register for an account. You agree to
              provide accurate and complete information during registration and keep your account
              information updated.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">3.2 Account Security</h3>
            <p className="text-[#8B949E] leading-relaxed">
              You are responsible for maintaining the security of your account credentials. You agree
              to notify us immediately of any unauthorized access to your account.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">4. Acceptable Use</h2>
          <p className="text-[#8B949E] leading-relaxed">
            You agree NOT to use the Service to:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Generate illegal, harmful, or discriminatory content</li>
            <li>Harass, abuse, or harm other individuals</li>
            <li>Spread misinformation or create deceptive content</li>
            <li>Attempt to bypass safety measures or content filters</li>
            <li>Infringe on intellectual property rights</li>
            <li>Engage in any activity that violates applicable laws</li>
            <li>Attempt to reverse engineer or extract model weights</li>
            <li>Use automated systems to abuse the Service</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">5. AI-Generated Content</h2>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">5.1 Limitations</h3>
            <p className="text-[#8B949E] leading-relaxed">
              AI-generated content may not always be accurate, complete, or suitable for your specific
              needs. The Service is provided "as is" and AI responses should not be relied upon for:
            </p>
            <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
              <li>Medical, legal, or financial advice</li>
              <li>Safety-critical decisions</li>
              <li>Factual information without verification</li>
            </ul>
          </div>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">5.2 User Responsibility</h3>
            <p className="text-[#8B949E] leading-relaxed">
              You are responsible for reviewing, verifying, and appropriately using any AI-generated
              content. You retain ownership of your input content and bear responsibility for how you
              use the outputs.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">6. Intellectual Property</h2>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">6.1 Service Ownership</h3>
            <p className="text-[#8B949E] leading-relaxed">
              The Service, including its design, features, and underlying technology, is owned by
              Raman AI and protected by intellectual property laws.
            </p>
          </div>
          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">6.2 User Content</h3>
            <p className="text-[#8B949E] leading-relaxed">
              You retain ownership of the content you create using the Service. By using the Service,
              you grant us a limited license to process your content solely to provide the Service.
            </p>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">7. Service Availability</h2>
          <p className="text-[#8B949E] leading-relaxed">
            We strive to maintain high availability but do not guarantee uninterrupted access. The
            Service may be temporarily unavailable due to:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Scheduled maintenance</li>
            <li>Emergency repairs</li>
            <li>Third-party service outages (AWS, AI providers)</li>
            <li>Force majeure events</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">8. Usage Limits</h2>
          <p className="text-[#8B949E] leading-relaxed">
            To ensure fair usage and service stability, we may impose limits on:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Number of messages per day/hour</li>
            <li>Message length and complexity</li>
            <li>Number of AI agents created</li>
            <li>Storage space for conversations</li>
          </ul>
          <p className="text-[#8B949E] mt-2">
            These limits may vary based on your subscription tier and are subject to change.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">9. Termination</h2>
          <p className="text-[#8B949E] leading-relaxed">
            We reserve the right to suspend or terminate your account if you violate these Terms.
            You may delete your account at any time through the Settings menu. Upon termination:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Your access to the Service will cease immediately</li>
            <li>Your data will be deleted according to our Privacy Policy</li>
            <li>You may export your data before account deletion</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">10. Disclaimer of Warranties</h2>
          <p className="text-[#8B949E] leading-relaxed">
            THE SERVICE IS PROVIDED "AS IS" AND "AS AVAILABLE" WITHOUT WARRANTIES OF ANY KIND,
            EXPRESS OR IMPLIED. WE DISCLAIM ALL WARRANTIES INCLUDING, BUT NOT LIMITED TO, IMPLIED
            WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE, AND NON-INFRINGEMENT.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">11. Limitation of Liability</h2>
          <p className="text-[#8B949E] leading-relaxed">
            TO THE MAXIMUM EXTENT PERMITTED BY LAW, WE SHALL NOT BE LIABLE FOR ANY INDIRECT,
            INCIDENTAL, SPECIAL, CONSEQUENTIAL, OR PUNITIVE DAMAGES, OR ANY LOSS OF PROFITS OR
            REVENUES, WHETHER INCURRED DIRECTLY OR INDIRECTLY, OR ANY LOSS OF DATA, USE, GOODWILL,
            OR OTHER INTANGIBLE LOSSES.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">12. Indemnification</h2>
          <p className="text-[#8B949E] leading-relaxed">
            You agree to indemnify and hold harmless Raman AI and its officers, directors, employees,
            and agents from any claims, damages, losses, or expenses arising from your use of the
            Service or violation of these Terms.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">13. Changes to Terms</h2>
          <p className="text-[#8B949E] leading-relaxed">
            We may modify these Terms at any time. We will notify you of material changes via email
            or in-app notification. Continued use of the Service after changes constitutes acceptance
            of the updated Terms.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">14. Governing Law</h2>
          <p className="text-[#8B949E] leading-relaxed">
            These Terms shall be governed by and construed in accordance with applicable laws,
            without regard to conflict of law principles.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">15. Contact Information</h2>
          <p className="text-[#8B949E] leading-relaxed">
            For questions about these Terms, contact us at:
          </p>
          <p className="text-[#58A6FF]">legal@ramanai.com</p>
        </section>

        {/* Actions */}
        {showActions && (
          <div className="flex gap-4 pt-6 border-t border-[#30363D]">
            {onClose && (
              <button
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-lg border border-[#30363D] text-[#F0F6FC] hover:bg-[#30363D] transition-colors"
              >
                Cancel
              </button>
            )}
            {onAccept && (
              <button
                onClick={onAccept}
                className="flex-1 py-3 px-4 rounded-lg bg-[#238636] text-white hover:bg-[#2ea043] transition-colors"
              >
                I Accept
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default TermsOfService;
