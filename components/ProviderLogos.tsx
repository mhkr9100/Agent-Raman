import React from 'react';

interface LogoProps {
  size?: number;
  className?: string;
}

// Meta (Llama) Logo
export const MetaLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2z" fill="#0668E1"/>
    <path d="M15.5 8c-1.5 0-2.7 1.4-3.5 2.8-.8-1.4-2-2.8-3.5-2.8-2 0-3.5 2-3.5 4.5 0 3.5 4 6.5 7 8.5 3-2 7-5 7-8.5 0-2.5-1.5-4.5-3.5-4.5z" fill="white"/>
  </svg>
);

// Mistral AI Logo
export const MistralLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#FF7000"/>
    <rect x="4" y="4" width="4" height="4" fill="white"/>
    <rect x="10" y="4" width="4" height="4" fill="white"/>
    <rect x="16" y="4" width="4" height="4" fill="white"/>
    <rect x="4" y="10" width="4" height="4" fill="white"/>
    <rect x="10" y="10" width="4" height="4" fill="white"/>
    <rect x="16" y="10" width="4" height="4" fill="white"/>
    <rect x="4" y="16" width="4" height="4" fill="white"/>
    <rect x="16" y="16" width="4" height="4" fill="white"/>
  </svg>
);

// Amazon/AWS Logo
export const AmazonLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#FF9900"/>
    <path d="M6.5 14.5c3 2 8 2 11 0" stroke="#232F3E" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M17.5 13.5l1 1-1 1" stroke="#232F3E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M7 8h.5c1.5 0 2.5 1 2.5 2.5S9 13 7.5 13H7V8z" stroke="#232F3E" strokeWidth="1.5"/>
    <path d="M12 8v5M12 8c1.5 0 2.5.5 2.5 1.5S14 11 12 11" stroke="#232F3E" strokeWidth="1.5" strokeLinecap="round"/>
    <path d="M15 13l1.5-5L18 13" stroke="#232F3E" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

// Stability AI Logo
export const StabilityLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#7C3AED"/>
    <path d="M12 5L19 9V15L12 19L5 15V9L12 5Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
    <path d="M12 5V19M5 9L19 15M19 9L5 15" stroke="white" strokeWidth="1.5"/>
  </svg>
);

// Cohere Logo
export const CohereLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#39594D"/>
    <circle cx="12" cy="12" r="6" stroke="white" strokeWidth="2" fill="none"/>
    <circle cx="12" cy="12" r="2" fill="white"/>
  </svg>
);

// Local/Ollama Logo
export const OllamaLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#10B981"/>
    <ellipse cx="12" cy="10" rx="5" ry="4" stroke="white" strokeWidth="1.5" fill="none"/>
    <path d="M8 13c0 2 1.8 4 4 4s4-2 4-4" stroke="white" strokeWidth="1.5" fill="none"/>
    <circle cx="10" cy="9" r="1" fill="white"/>
    <circle cx="14" cy="9" r="1" fill="white"/>
  </svg>
);

// SageMaker Logo
export const SageMakerLogo: React.FC<LogoProps> = ({ size = 24, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" className={className}>
    <rect width="24" height="24" rx="4" fill="#059669"/>
    <path d="M12 4L20 8V16L12 20L4 16V8L12 4Z" stroke="white" strokeWidth="1.5" strokeLinejoin="round" fill="none"/>
    <path d="M12 4V20M4 8L20 16M20 8L4 16" stroke="white" strokeWidth="1" opacity="0.5"/>
    <circle cx="12" cy="12" r="3" fill="white"/>
  </svg>
);

// Get logo component by provider name
export const getProviderLogo = (provider: string): React.FC<LogoProps> => {
  const providerLower = provider.toLowerCase();

  if (providerLower.includes('meta') || providerLower.includes('llama')) return MetaLogo;
  if (providerLower.includes('mistral')) return MistralLogo;
  if (providerLower.includes('amazon') || providerLower.includes('titan') || providerLower.includes('nova')) return AmazonLogo;
  if (providerLower.includes('stability') || providerLower.includes('stable')) return StabilityLogo;
  if (providerLower.includes('cohere')) return CohereLogo;
  if (providerLower.includes('local') || providerLower.includes('ollama')) return OllamaLogo;
  if (providerLower.includes('sagemaker')) return SageMakerLogo;

  // Default - return Ollama style
  return OllamaLogo;
};

// Provider Logo component that auto-selects based on provider
export const ProviderLogo: React.FC<{ provider: string } & LogoProps> = ({ provider, size = 24, className = '' }) => {
  const LogoComponent = getProviderLogo(provider);
  return <LogoComponent size={size} className={className} />;
};

// Group Logo - shows multiple provider logos as bubbles
export const GroupLogos: React.FC<{ providers: string[]; size?: number }> = ({ providers, size = 32 }) => {
  const uniqueProviders = [...new Set(providers)].slice(0, 4); // Max 4 logos
  const logoSize = size * 0.55;

  if (uniqueProviders.length === 0) {
    return (
      <div
        className="rounded-full bg-[#7C3AED] flex items-center justify-center"
        style={{ width: size, height: size }}
      >
        <svg className="w-1/2 h-1/2 text-white" viewBox="0 0 24 24" fill="none">
          <circle cx="9" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="15" cy="7" r="3" stroke="currentColor" strokeWidth="1.5" />
          <path d="M4 18C4 15 7 13 12 13s8 2 8 5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      </div>
    );
  }

  if (uniqueProviders.length === 1) {
    return <ProviderLogo provider={uniqueProviders[0]} size={size} className="rounded-full" />;
  }

  // Multiple logos arranged in a grid
  return (
    <div
      className="relative rounded-full bg-[#21262D] overflow-hidden"
      style={{ width: size, height: size }}
    >
      <div className="absolute inset-0 grid grid-cols-2 grid-rows-2 gap-0.5 p-0.5">
        {uniqueProviders.map((provider, idx) => (
          <div key={idx} className="flex items-center justify-center overflow-hidden rounded-sm">
            <ProviderLogo provider={provider} size={logoSize} />
          </div>
        ))}
        {uniqueProviders.length < 4 && Array(4 - uniqueProviders.length).fill(0).map((_, idx) => (
          <div key={`empty-${idx}`} className="bg-[#30363D] rounded-sm" />
        ))}
      </div>
    </div>
  );
};

export default ProviderLogo;
