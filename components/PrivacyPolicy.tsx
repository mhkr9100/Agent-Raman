/**
 * Privacy Policy Component
 * GDPR-compliant privacy policy for Raman AI
 */

import React from 'react';

interface PrivacyPolicyProps {
  onClose?: () => void;
  onAccept?: () => void;
  showActions?: boolean;
}

export const PrivacyPolicy: React.FC<PrivacyPolicyProps> = ({
  onClose,
  onAccept,
  showActions = false,
}) => {
  const lastUpdated = '2025-01-01';

  return (
    <div className="bg-[#0D1117] text-[#E6EDF3] min-h-full">
      {/* Header */}
      <div className="sticky top-0 bg-[#161B22] border-b border-[#30363D] px-6 py-4 flex items-center justify-between z-10">
        <h1 className="text-xl font-semibold text-[#F0F6FC]">Privacy Policy</h1>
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
          <h2 className="text-lg font-semibold text-[#F0F6FC]">1. Introduction</h2>
          <p className="text-[#8B949E] leading-relaxed">
            Welcome to Raman AI ("we," "our," or "us"). We are committed to protecting your personal
            information and your right to privacy. This Privacy Policy explains how we collect, use,
            disclose, and safeguard your information when you use our AI assistant application.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">2. Information We Collect</h2>

          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">2.1 Personal Information</h3>
            <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
              <li>Email address (for account creation and authentication)</li>
              <li>Name (optional, for personalization)</li>
              <li>Profile preferences and settings</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">2.2 Usage Data</h3>
            <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
              <li>Chat conversations with AI agents</li>
              <li>Custom AI agent configurations you create</li>
              <li>Application usage patterns and preferences</li>
              <li>Device and browser information for technical support</li>
            </ul>
          </div>

          <div className="space-y-3">
            <h3 className="font-medium text-[#E6EDF3]">2.3 Technical Data</h3>
            <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
              <li>IP address (anonymized for analytics)</li>
              <li>Browser type and version</li>
              <li>Operating system</li>
              <li>Access timestamps</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">3. How We Use Your Information</h2>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>To provide and maintain our service</li>
            <li>To authenticate your account and secure your data</li>
            <li>To process your AI conversations using AWS Bedrock</li>
            <li>To sync your data across devices (if enabled)</li>
            <li>To improve our application and user experience</li>
            <li>To communicate important updates about the service</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">4. Data Storage and Security</h2>
          <div className="space-y-3">
            <p className="text-[#8B949E] leading-relaxed">
              Your data is stored using industry-standard security measures:
            </p>
            <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
              <li><strong className="text-[#E6EDF3]">Local Storage:</strong> Chat history is stored locally in your browser using IndexedDB with encryption</li>
              <li><strong className="text-[#E6EDF3]">Cloud Storage:</strong> If cloud sync is enabled, data is stored in AWS DynamoDB with encryption at rest</li>
              <li><strong className="text-[#E6EDF3]">Authentication:</strong> Secured via AWS Cognito with industry-standard encryption</li>
              <li><strong className="text-[#E6EDF3]">AI Processing:</strong> Conversations are processed through AWS Bedrock and are not retained after processing</li>
            </ul>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">5. Your Rights (GDPR)</h2>
          <p className="text-[#8B949E] leading-relaxed">
            Under the General Data Protection Regulation (GDPR), you have the following rights:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li><strong className="text-[#E6EDF3]">Right of Access:</strong> Request a copy of all data we hold about you</li>
            <li><strong className="text-[#E6EDF3]">Right to Rectification:</strong> Request correction of inaccurate data</li>
            <li><strong className="text-[#E6EDF3]">Right to Erasure:</strong> Request deletion of all your data</li>
            <li><strong className="text-[#E6EDF3]">Right to Data Portability:</strong> Export your data in a machine-readable format</li>
            <li><strong className="text-[#E6EDF3]">Right to Object:</strong> Object to processing of your data</li>
          </ul>
          <p className="text-[#8B949E] mt-4">
            To exercise these rights, use the privacy controls in Settings or contact us at privacy@ramanai.com
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">6. Third-Party Services</h2>
          <p className="text-[#8B949E] leading-relaxed">
            We use the following third-party services:
          </p>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li><strong className="text-[#E6EDF3]">AWS Bedrock:</strong> AI model inference (conversations are processed but not stored)</li>
            <li><strong className="text-[#E6EDF3]">AWS Cognito:</strong> Authentication and user management</li>
            <li><strong className="text-[#E6EDF3]">AWS DynamoDB:</strong> Cloud data storage (optional)</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">7. Data Retention</h2>
          <ul className="list-disc list-inside text-[#8B949E] space-y-2 ml-4">
            <li>Account data: Retained until you delete your account</li>
            <li>Chat history: Retained until you delete it or your account</li>
            <li>AI agent configurations: Retained until you delete them or your account</li>
            <li>Technical logs: Retained for 30 days for debugging purposes</li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">8. Children's Privacy</h2>
          <p className="text-[#8B949E] leading-relaxed">
            Our service is not intended for users under 16 years of age. We do not knowingly collect
            personal information from children. If you believe we have collected data from a child,
            please contact us immediately.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">9. Changes to This Policy</h2>
          <p className="text-[#8B949E] leading-relaxed">
            We may update this Privacy Policy from time to time. We will notify you of any changes by
            posting the new policy on this page and updating the "Last updated" date. Continued use
            of the service after changes constitutes acceptance of the updated policy.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-lg font-semibold text-[#F0F6FC]">10. Contact Us</h2>
          <p className="text-[#8B949E] leading-relaxed">
            If you have questions about this Privacy Policy or your data, contact us at:
          </p>
          <p className="text-[#58A6FF]">privacy@ramanai.com</p>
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

export default PrivacyPolicy;
