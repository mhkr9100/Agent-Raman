import React from 'react';

interface ChatBackgroundProps {
  children: React.ReactNode;
  showPattern?: boolean;
}

export const ChatBackground: React.FC<ChatBackgroundProps> = ({
  children,
  showPattern = true
}) => {
  return (
    <div
      className="flex-1 relative overflow-hidden"
      style={{
        backgroundColor: '#0B141A',
      }}
    >
      {/* Doodle Pattern Background */}
      {showPattern && (
        <div
          className="absolute inset-0 opacity-[0.06]"
          style={{
            backgroundImage: `url("data:image/svg+xml,${encodeURIComponent(doodlePattern)}")`,
            backgroundRepeat: 'repeat',
            backgroundSize: '400px 400px',
          }}
        />
      )}

      {/* Content */}
      <div className="relative z-10 h-full">
        {children}
      </div>
    </div>
  );
};

// WhatsApp-style doodle pattern SVG
const doodlePattern = `
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" fill="#8696A0">
  <!-- Chat bubbles -->
  <path d="M30 30 L60 30 L60 50 L50 50 L45 60 L45 50 L30 50 Z" opacity="0.5"/>
  <path d="M350 50 L380 50 L380 70 L370 70 L365 80 L365 70 L350 70 Z" opacity="0.5"/>
  <path d="M180 320 L210 320 L210 340 L200 340 L195 350 L195 340 L180 340 Z" opacity="0.5"/>

  <!-- Phones -->
  <rect x="100" y="80" width="25" height="40" rx="3" opacity="0.4"/>
  <rect x="105" y="85" width="15" height="25" rx="1" opacity="0.3"/>
  <circle cx="112" cy="115" r="2" opacity="0.5"/>

  <rect x="280" y="280" width="25" height="40" rx="3" opacity="0.4"/>
  <rect x="285" y="285" width="15" height="25" rx="1" opacity="0.3"/>

  <!-- Clocks -->
  <circle cx="200" cy="100" r="18" stroke-width="2" fill="none" stroke="currentColor" opacity="0.4"/>
  <line x1="200" y1="100" x2="200" y2="88" stroke="currentColor" stroke-width="2" opacity="0.5"/>
  <line x1="200" y1="100" x2="210" y2="100" stroke="currentColor" stroke-width="2" opacity="0.5"/>

  <circle cx="50" cy="250" r="15" stroke-width="2" fill="none" stroke="currentColor" opacity="0.4"/>
  <line x1="50" y1="250" x2="50" y2="240" stroke="currentColor" stroke-width="2" opacity="0.5"/>
  <line x1="50" y1="250" x2="58" y2="255" stroke="currentColor" stroke-width="2" opacity="0.5"/>

  <!-- @ symbols -->
  <text x="300" y="150" font-size="24" opacity="0.4">@</text>
  <text x="80" y="380" font-size="20" opacity="0.3">@</text>

  <!-- Emoji outlines -->
  <circle cx="350" cy="220" r="12" stroke-width="2" fill="none" stroke="currentColor" opacity="0.4"/>
  <circle cx="345" cy="217" r="2" fill="currentColor" opacity="0.5"/>
  <circle cx="355" cy="217" r="2" fill="currentColor" opacity="0.5"/>
  <path d="M344 224 Q350 230 356 224" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>

  <circle cx="150" cy="200" r="12" stroke-width="2" fill="none" stroke="currentColor" opacity="0.4"/>
  <circle cx="145" cy="197" r="2" fill="currentColor" opacity="0.5"/>
  <circle cx="155" cy="197" r="2" fill="currentColor" opacity="0.5"/>
  <path d="M144 204 Q150 210 156 204" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>

  <!-- Document icons -->
  <path d="M240 250 L260 250 L270 260 L270 290 L240 290 Z" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <path d="M260 250 L260 260 L270 260" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <line x1="248" y1="270" x2="262" y2="270" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>
  <line x1="248" y1="278" x2="262" y2="278" stroke="currentColor" stroke-width="1.5" opacity="0.3"/>

  <path d="M40 150 L60 150 L70 160 L70 190 L40 190 Z" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <path d="M60 150 L60 160 L70 160" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>

  <!-- Location pins -->
  <path d="M320 350 Q320 335 330 335 Q340 335 340 350 Q340 360 330 375 Q320 360 320 350" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <circle cx="330" cy="348" r="4" fill="currentColor" opacity="0.4"/>

  <path d="M120" y="310" Q120 300 128 300 Q136 300 136 310 Q136 318 128 328 Q120 318 120 310" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>

  <!-- Microphone -->
  <rect x="380" y="380" width="12" height="20" rx="6" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <path d="M374 395 Q374 405 386 405 Q398 405 398 395" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <line x1="386" y1="405" x2="386" y2="412" stroke="currentColor" stroke-width="2" opacity="0.4"/>

  <!-- Camera -->
  <rect x="180" y="40" width="35" height="25" rx="3" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <circle cx="198" cy="52" r="8" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <rect x="208" y="35" width="10" height="8" rx="1" fill="currentColor" opacity="0.3"/>

  <!-- Hearts -->
  <path d="M90 120 C85 115 75 115 75 125 C75 135 90 145 90 145 C90 145 105 135 105 125 C105 115 95 115 90 120" stroke="currentColor" stroke-width="2" fill="none" opacity="0.3"/>

  <!-- Stars -->
  <path d="M370 100 L373 108 L382 108 L375 114 L378 122 L370 117 L362 122 L365 114 L358 108 L367 108 Z" fill="currentColor" opacity="0.3"/>

  <!-- Music note -->
  <path d="M20 350 L20 380 M20 350 Q30 345 30 355 Q30 365 20 360" stroke="currentColor" stroke-width="2" fill="none" opacity="0.4"/>
  <ellipse cx="17" cy="380" rx="5" ry="4" fill="currentColor" opacity="0.4"/>

  <!-- Wi-Fi -->
  <path d="M250 20 Q270 5 290 20" stroke="currentColor" stroke-width="2" fill="none" opacity="0.3"/>
  <path d="M256 28 Q270 18 284 28" stroke="currentColor" stroke-width="2" fill="none" opacity="0.3"/>
  <path d="M262 36 Q270 30 278 36" stroke="currentColor" stroke-width="2" fill="none" opacity="0.3"/>
  <circle cx="270" cy="42" r="3" fill="currentColor" opacity="0.4"/>

  <!-- Lightning bolt -->
  <path d="M160 280 L170 280 L165 295 L175 295 L155 320 L162 300 L152 300 Z" fill="currentColor" opacity="0.3"/>
</svg>
`;

export default ChatBackground;
