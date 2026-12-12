import React from 'react';

export type AvatarAction =
  | 'idle'
  | 'walking'
  | 'seated-march'
  | 'raise-right-hand'
  | 'raise-left-hand'
  | 'raise-both-hands'
  | 'extend-right-leg'
  | 'extend-left-leg'
  | 'stretching-arms'
  | 'stretching-shoulders'
  | 'stretching-wrists'
  | 'stretching-neck'
  | 'balance-supported-standing'
  | 'balance-weight-shift'
  | 'seq-raise-right'
  | 'seq-raise-left'
  | 'seq-clap'
  | 'seq-lower'
  | 'rest-breathing';

interface AnimatedExerciseAvatarProps {
  action: AvatarAction;
  gender: 'male' | 'female';
  isSeated?: boolean;
  isPaused?: boolean;
  className?: string;
}

export const AnimatedExerciseAvatar: React.FC<AnimatedExerciseAvatarProps> = ({
  action,
  gender,
  isSeated = true,
  isPaused = false,
  className = '',
}) => {
  const isFemale = gender === 'female';

  // Clothing & skin palette
  const skinTone = '#f0c6a2';
  const skinShadow = '#e0ae84';
  const hairColor = isFemale ? '#e2e8f0' : '#cbd5e1'; // Silver-grey dignified hair
  const outfitColor = isFemale ? '#0f766e' : '#1e3a8a'; // Teal for Kamala, Royal Blue for Ramesh
  const outfitTrim = isFemale ? '#fbbf24' : '#38bdf8';
  const pantsColor = isFemale ? '#f8fafc' : '#334155';
  const shoeColor = '#3e2723';
  const chairWood = '#8d5b4c';
  const chairFabric = '#d7ccc8';

  // Paused style helper
  const pausedStyle: React.CSSProperties = isPaused ? { animationPlayState: 'paused' } : {};

  return (
    <div className={`relative flex flex-col items-center justify-center select-none ${className}`}>
      
      {/* Dynamic Keyframes Injection */}
      <style>{`
        @keyframes avatarBreathing {
          0%, 100% { transform: translateY(0) scaleY(1); }
          50% { transform: translateY(-2px) scaleY(1.015); }
        }

        @keyframes raiseRightArm {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-135deg); }
        }

        @keyframes raiseLeftArm {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(135deg); }
        }

        @keyframes raiseBothArmsRight {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(-140deg); }
        }

        @keyframes raiseBothArmsLeft {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(140deg); }
        }

        @keyframes extendRightLeg {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(65deg); }
        }

        @keyframes extendLeftLeg {
          0%, 100% { transform: rotate(0deg); }
          50% { transform: rotate(65deg); }
        }

        @keyframes marchRightLeg {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-22px) rotate(8deg); }
        }

        @keyframes marchLeftLeg {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-22px) rotate(-8deg); }
        }

        @keyframes walkingLeftLeg {
          0%, 100% { transform: rotate(-15deg); }
          50% { transform: rotate(15deg); }
        }

        @keyframes walkingRightLeg {
          0%, 100% { transform: rotate(15deg); }
          50% { transform: rotate(-15deg); }
        }

        @keyframes walkingLeftArm {
          0%, 100% { transform: rotate(25deg); }
          50% { transform: rotate(-25deg); }
        }

        @keyframes walkingRightArm {
          0%, 100% { transform: rotate(-25deg); }
          50% { transform: rotate(25deg); }
        }

        @keyframes shoulderRoll {
          0%, 100% { transform: translateY(0) rotate(0deg); }
          25% { transform: translateY(-6px) rotate(-3deg); }
          50% { transform: translateY(-4px) rotate(3deg); }
          75% { transform: translateY(0) rotate(0deg); }
        }

        @keyframes wristMovement {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(20deg); }
          75% { transform: rotate(-20deg); }
        }

        @keyframes neckTilt {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(-12deg); }
          50% { transform: rotate(0deg); }
          75% { transform: rotate(12deg); }
        }

        @keyframes balanceWeightShift {
          0%, 100% { transform: translateX(0) rotate(0deg); }
          25% { transform: translateX(-12px) rotate(-1.5deg); }
          75% { transform: translateX(12px) rotate(1.5deg); }
        }

        @keyframes clapRightArm {
          0%, 100% { transform: rotate(-30deg); }
          50% { transform: rotate(-85deg); }
        }

        @keyframes clapLeftArm {
          0%, 100% { transform: rotate(30deg); }
          50% { transform: rotate(85deg); }
        }

        .avatar-breathing { animation: avatarBreathing 3s ease-in-out infinite; }
        .avatar-right-arm-raise { animation: raiseRightArm 3s ease-in-out infinite; transform-origin: 275px 175px; }
        .avatar-left-arm-raise { animation: raiseLeftArm 3s ease-in-out infinite; transform-origin: 125px 175px; }
        .avatar-both-arms-right { animation: raiseBothArmsRight 3.2s ease-in-out infinite; transform-origin: 275px 175px; }
        .avatar-both-arms-left { animation: raiseBothArmsLeft 3.2s ease-in-out infinite; transform-origin: 125px 175px; }
        .avatar-right-leg-extend { animation: extendRightLeg 3.5s ease-in-out infinite; transform-origin: 235px 330px; }
        .avatar-left-leg-extend { animation: extendLeftLeg 3.5s ease-in-out infinite; transform-origin: 165px 330px; }
        .avatar-right-leg-march { animation: marchRightLeg 1.6s ease-in-out infinite; }
        .avatar-left-leg-march { animation: marchLeftLeg 1.6s ease-in-out infinite 0.8s; }
        .avatar-walk-left-leg { animation: walkingLeftLeg 1.6s ease-in-out infinite; transform-origin: 175px 310px; }
        .avatar-walk-right-leg { animation: walkingRightLeg 1.6s ease-in-out infinite; transform-origin: 225px 310px; }
        .avatar-walk-left-arm { animation: walkingLeftArm 1.6s ease-in-out infinite; transform-origin: 125px 175px; }
        .avatar-walk-right-arm { animation: walkingRightArm 1.6s ease-in-out infinite; transform-origin: 275px 175px; }
        .avatar-shoulder-roll { animation: shoulderRoll 2.8s ease-in-out infinite; transform-origin: 200px 200px; }
        .avatar-wrist-roll { animation: wristMovement 1.8s ease-in-out infinite; transform-origin: 200px 230px; }
        .avatar-neck-tilt { animation: neckTilt 4s ease-in-out infinite; transform-origin: 200px 145px; }
        .avatar-balance-shift { animation: balanceWeightShift 4s ease-in-out infinite; transform-origin: 200px 480px; }
        .avatar-clap-right { animation: clapRightArm 1.4s ease-in-out infinite; transform-origin: 275px 175px; }
        .avatar-clap-left { animation: clapLeftArm 1.4s ease-in-out infinite; transform-origin: 125px 175px; }
      `}</style>

      {/* Main SVG Avatar Canvas */}
      <svg
        viewBox="0 0 400 520"
        className="w-full max-w-[340px] sm:max-w-[400px] h-auto drop-shadow-xl overflow-visible"
        style={pausedStyle}
      >
        <defs>
          <radialGradient id="floorShadow" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stopColor="#000000" stopOpacity="0.25" />
            <stop offset="100%" stopColor="#000000" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="avatarGlow" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#0d9488" stopOpacity="0.12" />
            <stop offset="100%" stopColor="#0d9488" stopOpacity="0" />
          </linearGradient>
        </defs>

        {/* Ambient Back Glow */}
        <circle cx="200" cy="220" r="160" fill="url(#avatarGlow)" />

        {/* Floor Contact Shadow */}
        <ellipse cx="200" cy="495" rx="110" ry="16" fill="url(#floorShadow)" />

        {/* ================= STURDY CHAIR (Rendered when Seated OR Balance Support) ================= */}
        {isSeated ? (
          <g id="seated-chair">
            {/* Chair Backrest */}
            <rect x="135" y="150" width="130" height="170" rx="16" fill={chairWood} />
            <rect x="145" y="160" width="110" height="150" rx="12" fill={chairFabric} />
            {/* Wooden Slats */}
            <line x1="175" y1="165" x2="175" y2="305" stroke={chairWood} strokeWidth="4" strokeLinecap="round" />
            <line x1="200" y1="165" x2="200" y2="305" stroke={chairWood} strokeWidth="4" strokeLinecap="round" />
            <line x1="225" y1="165" x2="225" y2="305" stroke={chairWood} strokeWidth="4" strokeLinecap="round" />
            {/* Chair Legs */}
            <line x1="140" y1="360" x2="135" y2="490" stroke={chairWood} strokeWidth="10" strokeLinecap="round" />
            <line x1="260" y1="360" x2="265" y2="490" stroke={chairWood} strokeWidth="10" strokeLinecap="round" />
            {/* Chair Seat Cushion */}
            <rect x="125" y="320" width="150" height="24" rx="8" fill={chairWood} />
            <rect x="130" y="318" width="140" height="20" rx="6" fill={chairFabric} />
            {/* Left & Right Wooden Armrests */}
            <rect x="115" y="240" width="16" height="85" rx="6" fill={chairWood} />
            <rect x="269" y="240" width="16" height="85" rx="6" fill={chairWood} />
          </g>
        ) : action === 'balance-supported-standing' || action === 'balance-weight-shift' ? (
          /* Sturdy High-Backed Balance Support Chair on Right Side */
          <g id="balance-support-chair">
            <rect x="290" y="180" width="80" height="180" rx="12" fill={chairWood} />
            <rect x="300" y="190" width="60" height="160" rx="8" fill={chairFabric} />
            <line x1="300" y1="360" x2="295" y2="490" stroke={chairWood} strokeWidth="9" strokeLinecap="round" />
            <line x1="360" y1="360" x2="365" y2="490" stroke={chairWood} strokeWidth="9" strokeLinecap="round" />
            {/* Top Stable Hand Rest Bar with Grip Cue */}
            <rect x="280" y="170" width="100" height="16" rx="8" fill="#5c382b" stroke="#3e2723" strokeWidth="2" />
            <text x="330" y="160" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#0f766e">HOLD HERE</text>
          </g>
        ) : null}

        {/* ================= AVATAR BODY CONTAINER ================= */}
        <g 
          id="avatar-body"
          className={`
            avatar-breathing
            ${action === 'balance-weight-shift' ? 'avatar-balance-shift' : ''}
          `}
          style={pausedStyle}
        >

          {/* ================= LEGS ================= */}
          {isSeated ? (
            /* Seated Legs */
            <g id="seated-legs">
              {/* Left Leg */}
              <g className={
                action === 'extend-left-leg' 
                  ? 'avatar-left-leg-extend' 
                  : action === 'seated-march' || action === 'walking' 
                    ? 'avatar-left-leg-march' 
                    : ''
              } style={pausedStyle}>
                {/* Thigh */}
                <rect x="150" y="315" width="34" height="75" rx="14" fill={pantsColor} />
                {/* Shin */}
                <rect x="152" y="380" width="30" height="85" rx="12" fill={pantsColor} />
                {/* Shoe */}
                <ellipse cx="167" cy="480" rx="20" ry="10" fill={shoeColor} />
              </g>

              {/* Right Leg */}
              <g className={
                action === 'extend-right-leg' 
                  ? 'avatar-right-leg-extend' 
                  : action === 'seated-march' || action === 'walking' 
                    ? 'avatar-right-leg-march' 
                    : ''
              } style={pausedStyle}>
                {/* Thigh */}
                <rect x="216" y="315" width="34" height="75" rx="14" fill={pantsColor} />
                {/* Shin */}
                <rect x="218" y="380" width="30" height="85" rx="12" fill={pantsColor} />
                {/* Shoe */}
                <ellipse cx="233" cy="480" rx="20" ry="10" fill={shoeColor} />
              </g>
            </g>
          ) : (
            /* Standing Legs */
            <g id="standing-legs">
              {/* Left Leg */}
              <g className={action === 'walking' ? 'avatar-walk-left-leg' : ''} style={pausedStyle}>
                <rect x="160" y="300" width="32" height="175" rx="14" fill={pantsColor} />
                <ellipse cx="176" cy="485" rx="22" ry="11" fill={shoeColor} />
              </g>

              {/* Right Leg */}
              <g className={action === 'walking' ? 'avatar-walk-right-leg' : ''} style={pausedStyle}>
                <rect x="208" y="300" width="32" height="175" rx="14" fill={pantsColor} />
                <ellipse cx="224" cy="485" rx="22" ry="11" fill={shoeColor} />
              </g>
            </g>
          )}

          {/* ================= TORSO & OUTFIT ================= */}
          <g id="torso" className={action === 'stretching-shoulders' ? 'avatar-shoulder-roll' : ''} style={pausedStyle}>
            {/* Kurta / Shirt Body */}
            <path
              d={isSeated 
                ? "M145,170 C145,170 170,165 200,165 C230,165 255,170 255,170 L265,335 C265,335 235,345 200,345 C165,345 135,335 135,335 Z"
                : "M145,170 C145,170 170,165 200,165 C230,165 255,170 255,170 L260,320 C260,320 235,325 200,325 C165,325 140,320 140,320 Z"
              }
              fill={outfitColor}
              stroke={outfitTrim}
              strokeWidth="2.5"
            />
            {/* Collar Trim */}
            <path d="M185,165 L200,195 L215,165" fill="none" stroke={outfitTrim} strokeWidth="3" strokeLinecap="round" />
            {/* Gentle Buttons */}
            <circle cx="200" cy="210" r="3" fill={outfitTrim} />
            <circle cx="200" cy="235" r="3" fill={outfitTrim} />
            <circle cx="200" cy="260" r="3" fill={outfitTrim} />
          </g>

          {/* ================= LEFT ARM ================= */}
          <g
            id="left-arm"
            className={
              action === 'raise-left-hand' || action === 'seq-raise-left'
                ? 'avatar-left-arm-raise'
                : action === 'raise-both-hands' || action === 'stretching-arms'
                  ? 'avatar-both-arms-left'
                  : action === 'walking' && !isSeated
                    ? 'avatar-walk-left-arm'
                    : action === 'seq-clap'
                      ? 'avatar-clap-left'
                      : action === 'stretching-wrists'
                        ? 'avatar-wrist-roll'
                        : ''
            }
            style={pausedStyle}
          >
            {/* Upper Arm */}
            <rect x="110" y="170" width="30" height="70" rx="14" fill={outfitColor} />
            {/* Forearm & Hand */}
            <rect x="112" y="235" width="26" height="65" rx="12" fill={skinTone} />
            {/* Hand / Fingers */}
            <circle cx="125" cy="305" r="14" fill={skinTone} />
          </g>

          {/* ================= RIGHT ARM ================= */}
          <g
            id="right-arm"
            className={
              action === 'raise-right-hand' || action === 'seq-raise-right'
                ? 'avatar-right-arm-raise'
                : action === 'raise-both-hands' || action === 'stretching-arms'
                  ? 'avatar-both-arms-right'
                  : action === 'walking' && !isSeated
                    ? 'avatar-walk-right-arm'
                    : action === 'seq-clap'
                      ? 'avatar-clap-right'
                      : action === 'stretching-wrists'
                        ? 'avatar-wrist-roll'
                        : ''
            }
            style={pausedStyle}
          >
            {/* If in balance supported mode, arm rests firmly on chair back */}
            {(!isSeated && (action === 'balance-supported-standing' || action === 'balance-weight-shift')) ? (
              <g id="right-arm-holding-chair">
                <rect x="260" y="170" width="30" height="55" rx="14" fill={outfitColor} transform="rotate(25 260 170)" />
                <rect x="285" y="195" width="26" height="50" rx="12" fill={skinTone} transform="rotate(65 285 195)" />
                <circle cx="330" cy="180" r="14" fill={skinTone} />
              </g>
            ) : (
              <>
                {/* Upper Arm */}
                <rect x="260" y="170" width="30" height="70" rx="14" fill={outfitColor} />
                {/* Forearm & Hand */}
                <rect x="262" y="235" width="26" height="65" rx="12" fill={skinTone} />
                {/* Hand / Fingers */}
                <circle cx="275" cy="305" r="14" fill={skinTone} />
              </>
            )}
          </g>

          {/* ================= HEAD & FRIENDLY ELDERLY FACE ================= */}
          <g id="head" className={action === 'stretching-neck' ? 'avatar-neck-tilt' : ''} style={pausedStyle}>
            {/* Neck */}
            <rect x="186" y="140" width="28" height="30" rx="6" fill={skinShadow} />

            {/* Hair Back */}
            {isFemale ? (
              <>
                <circle cx="200" cy="100" r="48" fill={hairColor} />
                {/* Elegant Bun */}
                <ellipse cx="200" cy="54" rx="24" ry="16" fill={hairColor} stroke="#94a3b8" strokeWidth="2" />
              </>
            ) : (
              <ellipse cx="200" cy="98" rx="46" ry="48" fill={hairColor} />
            )}

            {/* Face Shape */}
            <ellipse cx="200" cy="112" rx="38" ry="42" fill={skinTone} />

            {/* Hair Front Styling */}
            {isFemale ? (
              <path d="M162,105 C175,80 225,80 238,105 C220,95 180,95 162,105 Z" fill={hairColor} />
            ) : (
              <path d="M164,102 C175,76 225,76 236,102 C220,88 180,88 164,102 Z" fill={hairColor} />
            )}

            {/* Kind Eyebrows */}
            <path d="M176,100 Q186,96 193,100" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M207,100 Q214,96 224,100" fill="none" stroke="#64748b" strokeWidth="2.5" strokeLinecap="round" />

            {/* Gentle Spectacles */}
            <rect x="174" y="103" width="22" height="16" rx="5" fill="none" stroke="#334155" strokeWidth="2" />
            <rect x="204" y="103" width="22" height="16" rx="5" fill="none" stroke="#334155" strokeWidth="2" />
            <line x1="196" y1="110" x2="204" y2="110" stroke="#334155" strokeWidth="2" />

            {/* Eyes (Smiling & Kind) */}
            <circle cx="185" cy="111" r="2.8" fill="#1e293b" />
            <circle cx="215" cy="111" r="2.8" fill="#1e293b" />
            <circle cx="186.5" cy="109.5" r="1" fill="#ffffff" />
            <circle cx="216.5" cy="109.5" r="1" fill="#ffffff" />

            {/* Gentle Smile & Nose */}
            <path d="M198,114 Q200,120 202,118" fill="none" stroke={skinShadow} strokeWidth="2" strokeLinecap="round" />
            <path d="M188,130 Q200,140 212,130" fill="none" stroke="#b91c1c" strokeWidth="3" strokeLinecap="round" />

            {/* Gentle Warm Cheeks */}
            <ellipse cx="174" cy="124" rx="7" ry="4" fill="#fca5a5" opacity="0.4" />
            <ellipse cx="226" cy="124" rx="7" ry="4" fill="#fca5a5" opacity="0.4" />

            {/* Bindi for female avatar */}
            {isFemale && <circle cx="200" cy="98" r="2.5" fill="#dc2626" />}
          </g>

        </g>

        {/* Dynamic Movement Arc Visual Clues */}
        {(action === 'raise-right-hand' || action === 'seq-raise-right') && (
          <path d="M300,290 C340,250 340,160 280,80" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" opacity="0.8" />
        )}
        {(action === 'raise-left-hand' || action === 'seq-raise-left') && (
          <path d="M100,290 C60,250 60,160 120,80" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" strokeLinecap="round" opacity="0.8" />
        )}
        {(action === 'raise-both-hands' || action === 'stretching-arms') && (
          <>
            <path d="M300,290 C340,230 330,130 260,70" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" opacity="0.8" />
            <path d="M100,290 C60,230 70,130 140,70" fill="none" stroke="#0d9488" strokeWidth="3" strokeDasharray="6 4" opacity="0.8" />
          </>
        )}
        {action === 'seq-clap' && (
          <g transform="translate(185, 175)">
            <text x="15" y="10" fontSize="20" textAnchor="middle">👏</text>
            <circle cx="15" cy="5" r="18" fill="none" stroke="#f59e0b" strokeWidth="2" strokeDasharray="4 3" opacity="0.8" />
          </g>
        )}
      </svg>

      {/* Movement Label Pill below Avatar */}
      <div className="mt-2 px-3 py-1 rounded-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-slate-200 dark:border-slate-700 shadow-sm flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Avatar: {isFemale ? 'Aita Kamala' : 'Deta Ramesh'} {isPaused ? '(Paused)' : '· Moving slowly'}
        </span>
      </div>

    </div>
  );
};

