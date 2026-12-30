import { useEffect, useRef, useState } from 'react';
import { CIMIW_IMAGE_URL } from '../data/initialData';
import { playSoftMeow } from '../lib/cimiwSound';
import type { CimiwPoseId, CimiwReactionId, ThemeId } from '../types/app';

interface CimiwAvatarProps {
  theme: ThemeId;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  pose?: CimiwPoseId;
  wave?: boolean;
  celebrating?: boolean;
  interactive?: boolean;
  onReact?: (reaction: CimiwReactionId) => void;
  className?: string;
}

const SIZE_MAP = {
  sm: 'w-11 h-11',
  md: 'w-16 h-16',
  lg: 'w-24 h-24',
  xl: 'w-32 h-32 md:w-36 md:h-36',
};

const REACTIONS: { id: CimiwReactionId; label: string }[] = [
  { id: 'purr', label: 'purrs softly' },
  { id: 'head-tilt', label: 'tilts head' },
  { id: 'wink', label: 'winks cheekily' },
  { id: 'paw-wave', label: 'waves paw' },
  { id: 'roll', label: 'does a fluffy roll' },
];

function PoseOverlay({ pose }: { pose?: CimiwPoseId }) {
  if (!pose) return null;

  switch (pose) {
    case 'box':
      return (
        <svg viewBox="0 0 100 42" className="pointer-events-none absolute -bottom-1.5 inset-x-0 w-full z-20" aria-hidden="true">
          <path d="M8 14 L24 4 L48 16 L76 4 L92 14 L92 40 L8 40 Z" fill="#D9B48F" stroke="#7E5E3E" strokeWidth="2" strokeLinejoin="round" />
          <line x1="8" y1="14" x2="92" y2="14" stroke="#A67E58" strokeWidth="1.5" />
          <path d="M36 27 Q50 32 64 27" fill="none" stroke="#8C6B4B" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'flower':
      return (
        <svg viewBox="0 0 40 40" className="pointer-events-none absolute -bottom-1 -left-2 w-[38%] z-20 drop-shadow-xs" aria-hidden="true">
          <path d="M22 36 Q18 26 20 18" stroke="#5A8C66" strokeWidth="2.4" fill="none" strokeLinecap="round" />
          {[0, 72, 144, 216, 288].map((deg) => (
            <ellipse
              key={deg}
              cx="20"
              cy="11"
              rx="4"
              ry="6"
              fill="#FBE4EC"
              stroke="#B86F7A"
              strokeWidth="1.1"
              transform={`rotate(${deg} 20 16)`}
            />
          ))}
          <circle cx="20" cy="16" r="3.6" fill="#F5CF76" stroke="#B88B38" strokeWidth="1" />
        </svg>
      );
    case 'heart':
      return (
        <svg viewBox="0 0 40 36" className="pointer-events-none absolute -bottom-1 -right-2 w-[38%] z-20 drop-shadow-xs" aria-hidden="true">
          <path
            d="M20 32 C10 24 4 17 4 11 C4 6 8 3 13 3 C16.5 3 18.8 5 20 7.5 C21.2 5 23.5 3 27 3 C32 3 36 6 36 11 C36 17 30 24 20 32Z"
            fill="#F4A5B5"
            stroke="#9C4D61"
            strokeWidth="1.6"
          />
        </svg>
      );
    case 'tea':
      return (
        <svg viewBox="0 0 44 40" className="pointer-events-none absolute -bottom-1 -right-2 w-[40%] z-20 drop-shadow-xs" aria-hidden="true">
          <path d="M16 10 Q14 6 17 3" stroke="#9EAAB8" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M23 9 Q21 5 24 2" stroke="#9EAAB8" strokeWidth="1.4" fill="none" strokeLinecap="round" />
          <path d="M8 16 H30 L27 32 C26.6 34 25 35 23 35 H15 C13 35 11.4 34 11 32 Z" fill="#FFF8EE" stroke="#8C7A68" strokeWidth="1.6" />
          <path d="M29 20 C35 20 35 28 28 28" fill="none" stroke="#8C7A68" strokeWidth="1.8" />
        </svg>
      );
    case 'kiss':
      return (
        <svg viewBox="0 0 36 36" className="pointer-events-none absolute -top-2 -right-3 w-[36%] z-20" aria-hidden="true">
          <path d="M18 28 C11 22 6 16 6 11 C6 7 9 4.5 12.5 4.5 C15 4.5 17 6 18 8 C19 6 21 4.5 23.5 4.5 C27 4.5 30 7 30 11 C30 16 25 22 18 28Z" fill="#EC86A0" stroke="#9C4D61" strokeWidth="1.2" />
          <circle cx="8" cy="24" r="2.2" fill="#F4B2C2" />
        </svg>
      );
    case 'yawning':
      return (
        <span className="pointer-events-none absolute -top-2 -left-2 z-20 rounded-full bg-white/95 border border-[#C6D5E5] px-1.5 py-0.5 text-[10px] font-semibold text-[#5C7086] shadow-xs" aria-hidden="true">
          yawn
        </span>
      );
    case 'stretching':
      return (
        <span className="pointer-events-none absolute -top-2 -right-3 z-20 rounded-full bg-white/95 border border-[#E5D5C0] px-1.5 py-0.5 text-[10px] font-semibold text-[#7A624B] shadow-xs" aria-hidden="true">
          stretch!
        </span>
      );
    case 'sunglasses':
      return (
        <svg viewBox="0 0 80 28" className="pointer-events-none absolute top-[34%] left-1/2 -translate-x-1/2 w-[56%] z-20" aria-hidden="true">
          <rect x="6" y="6" width="28" height="16" rx="7" fill="#2A303B" stroke="#14181F" strokeWidth="2" />
          <rect x="46" y="6" width="28" height="16" rx="7" fill="#2A303B" stroke="#14181F" strokeWidth="2" />
          <path d="M34 12 H46" stroke="#14181F" strokeWidth="2.6" />
          <line x1="12" y1="10" x2="20" y2="10" stroke="#8FA4BE" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="52" y1="10" x2="60" y2="10" stroke="#8FA4BE" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'book':
      return (
        <svg viewBox="0 0 56 20" className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-[54%] z-20" aria-hidden="true">
          <rect x="6" y="8" width="44" height="9" rx="2" fill="#88A4BE" stroke="#3F566D" strokeWidth="1.4" />
          <line x1="10" y1="12.5" x2="46" y2="12.5" stroke="#F4F8FB" strokeWidth="1.6" />
          <rect x="11" y="2" width="34" height="7" rx="2" fill="#E8C7A1" stroke="#7A5A3A" strokeWidth="1.2" />
        </svg>
      );
    case 'butterfly':
      return (
        <svg viewBox="0 0 36 30" className="pointer-events-none absolute -top-2 -right-3 w-[34%] z-20" aria-hidden="true">
          <ellipse cx="11" cy="12" rx="7" ry="5" fill="#C9E3F5" stroke="#5D84A3" strokeWidth="1.2" transform="rotate(-20 11 12)" />
          <ellipse cx="25" cy="12" rx="7" ry="5" fill="#FDE2C8" stroke="#A67A53" strokeWidth="1.2" transform="rotate(20 25 12)" />
          <line x1="18" y1="8" x2="18" y2="22" stroke="#4D4A54" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'starlight':
      return (
        <svg viewBox="0 0 36 36" className="pointer-events-none absolute -top-2 -left-2 w-[34%] z-20 drop-shadow-xs" aria-hidden="true">
          <path d="M18 3 L22 13 L33 14 L25 21 L27 32 L18 26 L9 32 L11 21 L3 14 L14 13 Z" fill="#F8DC88" stroke="#A6822E" strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'yarn':
      return (
        <svg viewBox="0 0 36 36" className="pointer-events-none absolute -bottom-1 -right-1.5 w-[38%] z-20" aria-hidden="true">
          <circle cx="18" cy="18" r="13" fill="#BFA3F2" stroke="#6E4BB8" strokeWidth="2" />
          <path d="M8 14 Q18 10 28 18" fill="none" stroke="#EFE7FF" strokeWidth="2" strokeLinecap="round" />
          <path d="M10 22 Q18 26 27 20" fill="none" stroke="#7E57CC" strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'bow':
      return (
        <svg viewBox="0 0 40 24" className="pointer-events-none absolute -top-1.5 right-0 w-[42%] z-20" aria-hidden="true">
          <path d="M20 12 C12 2, 2 4, 4 13 C6 20, 14 16, 20 12Z" fill="#E395A2" stroke="#8C4B56" strokeWidth="1.4" />
          <path d="M20 12 C28 2, 38 4, 36 13 C34 20, 26 16, 20 12Z" fill="#E395A2" stroke="#8C4B56" strokeWidth="1.4" />
          <circle cx="20" cy="12" r="3.4" fill="#B86F7A" stroke="#8C4B56" strokeWidth="1.2" />
        </svg>
      );
    case 'cloud':
      return (
        <svg viewBox="0 0 120 44" className="pointer-events-none absolute -bottom-2 left-1/2 -translate-x-1/2 w-[124%] z-20 opacity-95" aria-hidden="true">
          <path
            d="M20 34C10 34 4 27 8 19C12 12 20 12 26 14C31 5 46 3 56 10C65 4 82 5 88 15C96 12 108 15 110 24C112 31 104 36 95 36L20 34Z"
            fill="#FFFFFF"
            stroke="#C7E0F4"
            strokeWidth="2"
          />
        </svg>
      );
    default:
      return null;
  }
}

export function CimiwAvatar({
  theme,
  size = 'md',
  pose,
  wave = false,
  celebrating = false,
  interactive = true,
  onReact,
  className = '',
}: CimiwAvatarProps) {
  const [imgError, setImgError] = useState(false);
  const [reaction, setReaction] = useState<{ id: CimiwReactionId; label: string } | null>(null);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const handleTouch = (e: React.MouseEvent | React.KeyboardEvent) => {
    if (!interactive) return;
    e.stopPropagation();
    const chosen = REACTIONS[Math.floor(Math.random() * REACTIONS.length)];
    setReaction(chosen);
    playSoftMeow();
    onReact?.(chosen.id);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setReaction(null), 1900);
  };

  const reactionAnim =
    reaction?.id === 'purr'
      ? 'animate-cimiw-purr'
      : reaction?.id === 'head-tilt'
        ? 'animate-cimiw-head-tilt'
        : reaction?.id === 'wink'
          ? 'animate-cimiw-wink'
          : reaction?.id === 'paw-wave'
            ? 'animate-cimiw-wave'
            : reaction?.id === 'roll'
              ? 'animate-cimiw-roll'
              : celebrating
                ? 'animate-cimiw-celebrate'
                : wave
                  ? 'animate-cimiw-wave'
                  : theme === 'pastel' || pose === 'cloud'
                    ? 'animate-cimiw-float'
                    : '';

  const content = (
    <div className={`relative inline-flex shrink-0 items-center justify-center select-none ${SIZE_MAP[size]} ${reactionAnim}`}>
      {/* Theme cloud backdrop when no explicit pose overrides it */}
      {!pose && theme === 'pastel' && <PoseOverlay pose="cloud" />}

      {/* Main circular dilute calico portrait */}
      <div
        className="relative h-full w-full overflow-hidden rounded-full border-2 shadow-sm"
        style={{
          borderColor: theme === 'luxury' ? '#D4AF6A' : 'var(--border)',
          backgroundColor: '#FAF5EE',
        }}
      >
        {!imgError ? (
          <img
            src={CIMIW_IMAGE_URL}
            alt="Cimiw, a cute dilute calico Persian cat with white, blue-gray, and cream fur"
            referrerPolicy="no-referrer"
            onError={() => setImgError(true)}
            className="h-full w-full object-cover object-center scale-[1.08]"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-[#EEF3F7] text-[#4C5866] font-heading text-xs font-semibold">
            Cimiw
          </div>
        )}

        {/* Cute closed-eye wink mark during wink reaction */}
        {reaction?.id === 'wink' && (
          <svg
            viewBox="0 0 100 100"
            className="pointer-events-none absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            <path d="M56 44 Q64 38 72 44" stroke="#3D312E" strokeWidth="4.2" fill="none" strokeLinecap="round" />
          </svg>
        )}
      </div>

      {/* Explicit daily pose accessory OR theme signature accessory */}
      {pose ? (
        <PoseOverlay pose={pose} />
      ) : (
        <>
          {theme === 'feminine' && <PoseOverlay pose="bow" />}
          {theme === 'cute' && <PoseOverlay pose="yarn" />}
          {theme === 'elegant' && (
            <svg viewBox="0 0 60 16" className="pointer-events-none absolute bottom-[6%] left-1/2 -translate-x-1/2 w-[66%]" aria-hidden="true">
              {[8, 16, 24, 32, 40, 48, 54].map((cx, i) => (
                <circle
                  key={cx}
                  cx={cx}
                  cy={i === 3 ? 11 : i === 2 || i === 4 ? 10 : i === 1 || i === 5 ? 8 : 5}
                  r="2.8"
                  fill="#FFFFFF"
                  stroke="#97A49A"
                  strokeWidth="0.9"
                />
              ))}
            </svg>
          )}
          {theme === 'luxury' && (
            <svg viewBox="0 0 42 28" className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 w-[48%] drop-shadow-md" aria-hidden="true">
              <path
                d="M5 24 L9 8 L17 16 L21 4 L25 16 L33 8 L37 24 Z"
                fill="#E2C073"
                stroke="#8B6A2A"
                strokeWidth="1.5"
                strokeLinejoin="round"
              />
              <rect x="6" y="21" width="30" height="4" rx="1.5" fill="#C99E49" />
              <circle cx="21" cy="4" r="2.2" fill="#FFF3C8" />
            </svg>
          )}
          {theme === 'pastel' && (
            <span className="pointer-events-none absolute -top-2 -right-2 rounded-full bg-white/95 px-1.5 py-0.5 text-[10px] font-bold text-[#5C98BF] shadow-sm border border-[#CEE4F3]" aria-hidden="true">
              zzz
            </span>
          )}
        </>
      )}

      {/* Playful "Meow..." speech bubble on tap/click */}
      {reaction && (
        <div
          role="status"
          aria-live="polite"
          className="pointer-events-none absolute -top-11 left-1/2 -translate-x-1/2 z-40 whitespace-nowrap rounded-full border px-3 py-1 text-[11px] font-semibold shadow-md animate-speech-pop"
          style={{
            backgroundColor: 'var(--surface-elevated)',
            borderColor: 'var(--accent)',
            color: 'var(--text)',
          }}
        >
          Meow... <span className="font-normal opacity-75">({reaction.label})</span>
        </div>
      )}
    </div>
  );

  if (!interactive) {
    return <div className={`inline-flex ${className}`}>{content}</div>;
  }

  return (
    <button
      type="button"
      onClick={handleTouch}
      aria-label="Pet Cimiw to hear a soft meow"
      title="Tap Cimiw!"
      className={`inline-flex items-center justify-center rounded-full cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 ${className}`}
      style={{ outlineColor: 'var(--accent)' }}
    >
      {content}
    </button>
  );
}
