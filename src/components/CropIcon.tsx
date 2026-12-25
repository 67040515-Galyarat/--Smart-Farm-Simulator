import type { CropId } from '../game/types';

interface CropIconProps {
  cropId: CropId | null;
  stage: 'empty' | 'sprout' | 'growing' | 'mature' | 'withered';
  className?: string;
}

export function CropIcon({ cropId, stage, className = 'w-20 h-20' }: CropIconProps) {
  if (stage === 'empty' || !cropId) {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <ellipse cx="48" cy="72" rx="34" ry="12" fill="#C9B296" />
        <ellipse cx="48" cy="70" rx="28" ry="8" fill="#B69977" />
        <path d="M26 70 Q34 65 42 70 T58 70 T70 70" stroke="#8B6543" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        <path d="M32 74 Q42 70 52 74 T66 74" stroke="#8B6543" strokeWidth="2" fill="none" strokeLinecap="round" />
      </svg>
    );
  }

  if (stage === 'withered') {
    return (
      <svg viewBox="0 0 96 96" className={className} aria-hidden="true">
        <ellipse cx="48" cy="75" rx="30" ry="10" fill="#B9A690" />
        <path d="M48 73 C46 58 40 48 28 45" stroke="#8A7254" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M48 73 C51 56 58 50 68 54" stroke="#7A6246" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M28 45 C22 48 20 55 24 59 C29 56 32 50 28 45 Z" fill="#9E825E" />
        <path d="M68 54 C74 58 74 65 69 68 C65 63 64 57 68 54 Z" fill="#8D714D" />
      </svg>
    );
  }

  if (stage === 'sprout') {
    return (
      <svg viewBox="0 0 96 96" className={`${className} animate-soft-sway`} aria-hidden="true">
        <ellipse cx="48" cy="75" rx="30" ry="10" fill="#C4AA88" />
        <ellipse cx="48" cy="73" rx="22" ry="6.5" fill="#8B6543" />
        <path d="M48 73 C48 61 48 52 48 44" stroke="#4D8A40" strokeWidth="4" strokeLinecap="round" fill="none" />
        <path d="M48 54 C38 46 31 44 26 49 C30 57 40 60 48 54 Z" fill="#78B85B" />
        <path d="M48 49 C57 40 66 39 70 45 C65 54 55 56 48 49 Z" fill="#64A349" />
      </svg>
    );
  }

  // Rice illustrations
  if (cropId === 'rice') {
    if (stage === 'growing') {
      return (
        <svg viewBox="0 0 96 96" className={`${className} animate-soft-sway`} aria-hidden="true">
          <ellipse cx="48" cy="77" rx="32" ry="9" fill="#9CC4D4" opacity="0.55" />
          <ellipse cx="48" cy="76" rx="26" ry="6.5" fill="#8B6543" />
          <path d="M48 75 C44 56 36 42 25 32" stroke="#5F9E42" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M48 75 C48 52 47 36 45 22" stroke="#4E8A36" strokeWidth="4.5" fill="none" strokeLinecap="round" />
          <path d="M48 75 C53 56 61 41 72 30" stroke="#6EAF4F" strokeWidth="4" fill="none" strokeLinecap="round" />
          <path d="M48 75 C41 60 32 52 20 50" stroke="#7FC15F" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M48 75 C56 60 66 53 76 50" stroke="#66A549" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 96 96" className={`${className} animate-harvest-pulse`} aria-hidden="true">
        <ellipse cx="48" cy="78" rx="31" ry="9" fill="#C4AA88" />
        <ellipse cx="48" cy="76" rx="24" ry="6" fill="#8B6543" />
        <path d="M48 75 C41 55 32 34 22 28" stroke="#D1A133" strokeWidth="4" fill="none" strokeLinecap="round" />
        <path d="M48 75 C46 51 45 31 39 18" stroke="#C08D22" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        <path d="M48 75 C53 50 58 32 69 24" stroke="#E0B446" strokeWidth="4.5" fill="none" strokeLinecap="round" />
        {/* Rice grains */}
        <ellipse cx="22" cy="30" rx="5.5" ry="3.2" transform="rotate(-25 22 30)" fill="#F2CB57" />
        <ellipse cx="27" cy="24" rx="5" ry="3" transform="rotate(-20 27 24)" fill="#E6B941" />
        <ellipse cx="38" cy="19" rx="6" ry="3.2" transform="rotate(-15 38 19)" fill="#F5D36A" />
        <ellipse cx="44" cy="25" rx="5.5" ry="3" transform="rotate(-10 44 25)" fill="#E2B13B" />
        <ellipse cx="67" cy="25" rx="6" ry="3.3" transform="rotate(24 67 25)" fill="#F4CF5E" />
        <ellipse cx="73" cy="31" rx="5.5" ry="3.2" transform="rotate(32 73 31)" fill="#E3B33C" />
        <ellipse cx="61" cy="21" rx="5" ry="3" transform="rotate(15 61 21)" fill="#F2CB57" />
        {/* Tie band */}
        <rect x="41" y="59" width="14" height="5" rx="2.5" fill="#9E5E2E" />
      </svg>
    );
  }

  // Durian illustrations
  if (cropId === 'durian') {
    if (stage === 'growing') {
      return (
        <svg viewBox="0 0 96 96" className={`${className} animate-soft-sway`} aria-hidden="true">
          <ellipse cx="48" cy="78" rx="30" ry="9" fill="#C4AA88" />
          <path d="M48 77 L48 44" stroke="#7A5433" strokeWidth="8" strokeLinecap="round" />
          <circle cx="48" cy="38" r="20" fill="#5F9647" />
          <circle cx="34" cy="44" r="14" fill="#4D8039" />
          <circle cx="62" cy="44" r="14" fill="#6DA652" />
          <circle cx="48" cy="28" r="14" fill="#76B05A" />
          {/* Blossoms */}
          <circle cx="38" cy="48" r="3" fill="#FDE68A" />
          <circle cx="58" cy="46" r="3" fill="#FDE68A" />
          <circle cx="48" cy="52" r="2.6" fill="#FDE68A" />
        </svg>
      );
    }
    return (
      <svg viewBox="0 0 96 96" className={`${className} animate-harvest-pulse`} aria-hidden="true">
        <ellipse cx="48" cy="80" rx="28" ry="8" fill="#C4AA88" />
        {/* Stem */}
        <path d="M48 24 C48 16 54 12 58 13" stroke="#6D4B2D" strokeWidth="5" fill="none" strokeLinecap="round" />
        {/* Spiky outer shell */}
        <polygon
          points="48,19 56,26 67,24 69,35 78,42 73,53 76,65 65,69 59,78 48,74 37,78 31,69 20,65 23,53 18,42 27,35 29,24 40,26"
          fill="#809B3F"
          stroke="#596E27"
          strokeWidth="2.5"
          strokeLinejoin="round"
        />
        {/* Golden durian highlight & lobes */}
        <ellipse cx="48" cy="50" rx="21" ry="22" fill="#9BB64E" />
        <path d="M48 29 C38 35 34 49 38 66" stroke="#6D842F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M48 29 C58 35 62 49 58 66" stroke="#6D842F" strokeWidth="2.2" fill="none" strokeLinecap="round" />
        <path d="M48 29 L48 70" stroke="#6D842F" strokeWidth="2" fill="none" strokeLinecap="round" />
        <circle cx="42" cy="44" r="3" fill="#D4E19A" opacity="0.7" />
        <circle cx="55" cy="40" r="2.2" fill="#D4E19A" opacity="0.65" />
      </svg>
    );
  }

  // Hydroponic greens illustrations
  if (stage === 'growing') {
    return (
      <svg viewBox="0 0 96 96" className={`${className} animate-soft-sway`} aria-hidden="true">
        <rect x="20" y="64" width="56" height="14" rx="7" fill="#DCE9EC" stroke="#8FB3BE" strokeWidth="2.5" />
        <circle cx="48" cy="64" r="7" fill="#8B6543" />
        <path d="M48 64 C38 54 31 44 34 34 C42 36 48 48 48 64 Z" fill="#63B25C" />
        <path d="M48 64 C58 54 65 44 62 34 C54 36 48 48 48 64 Z" fill="#4E9C4A" />
        <path d="M48 64 C44 48 44 32 48 24 C52 32 52 48 48 64 Z" fill="#77C66C" />
      </svg>
    );
  }

  return (
    <svg viewBox="0 0 96 96" className={`${className} animate-harvest-pulse`} aria-hidden="true">
      <rect x="16" y="66" width="64" height="14" rx="7" fill="#D6E8EC" stroke="#7AA5B2" strokeWidth="2.5" />
      <circle cx="32" cy="73" r="2.5" fill="#7AA5B2" />
      <circle cx="64" cy="73" r="2.5" fill="#7AA5B2" />
      <path d="M48 68 C26 68 18 52 24 38 C29 31 37 32 40 36 C41 25 55 25 56 36 C59 32 67 31 72 38 C78 52 70 68 48 68 Z" fill="#52A44D" />
      <path d="M48 68 C33 66 28 53 33 43 C38 38 44 42 48 48 C52 42 58 38 63 43 C68 53 63 66 48 68 Z" fill="#77C66C" />
      <path d="M48 66 C42 58 42 48 48 41 C54 48 54 58 48 66 Z" fill="#A5E092" />
    </svg>
  );
}
