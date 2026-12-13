import { loadFont } from "@remotion/google-fonts/Montserrat";
import {
  AbsoluteFill,
  Composition,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { TransitionSeries, linearTiming } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { Play, Rocket, Sparkles, Check } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { theme } from "./theme";

const { fontFamily } = loadFont("normal", {
  weights: ["600", "700", "800", "900"],
  subsets: ["latin"],
});

const FPS = 30;
const WIDTH = 1920;
const HEIGHT = 1080;
const DURATION_IN_FRAMES = 30 * FPS; // 900 frames = 30 s
const TRANSITION_DURATION = 20;
const SCENE_1_DURATION = 300;
const SCENE_2_DURATION = 300;
const SCENE_3_DURATION = 340;
// 300 - 20 + 300 - 20 + 340 = 900

const clamp = {
  extrapolateLeft: "clamp",
  extrapolateRight: "clamp",
} as const;

/* ------------------------------------------------------------------ */
/* Entrance: spring + opacity / translateY / scale, faster exit       */
/* ------------------------------------------------------------------ */
const Entrance: React.FC<{
  delay?: number;
  sceneDuration: number;
  children: ReactNode;
}> = ({ delay = 0, sceneDuration, children }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = spring({
    frame: frame - delay,
    fps,
    config: theme.spring.smooth,
  });
  const exit = interpolate(
    frame,
    [sceneDuration - 16, sceneDuration - 2],
    [0, 1],
    { easing: theme.ease.in, ...clamp },
  );
  return (
    <div
      style={{
        opacity: interpolate(p, [0, 1], [0, 1], clamp) * (1 - exit),
        transform: `
          translateY(${
            interpolate(p, [0, 1], [44, 0], clamp) - exit * 36
          }px)
          scale(${interpolate(p, [0, 1], [0.94, 1], clamp)})`,
      }}
    >
      {children}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Word-by-word kinetic reveal (spring per word, staggered)           */
/* ------------------------------------------------------------------ */
const WordReveal: React.FC<{
  text: string;
  delay?: number;
  accent?: boolean;
  fontSize?: number;
}> = ({ text, delay = 0, accent = false, fontSize = 116 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return (
    <div
      style={{
        display: "flex",
        flexWrap: "wrap",
        justifyContent: "center",
        gap: "24px",
        fontFamily,
        fontSize,
        fontWeight: 900,
        lineHeight: 1.05,
        letterSpacing: -1,
        color: theme.colors.text,
        textAlign: "center",
      }}
    >
      {text.split(" ").map((word, i) => {
        const p = spring({
          frame: frame - delay - i * 5,
          fps,
          config: theme.spring.snappy,
        });
        return (
          <span
            key={`${word}-${i}`}
            style={{
              display: "inline-block",
              opacity: interpolate(p, [0, 1], [0, 1], clamp),
              transform: `
                translateY(${interpolate(p, [0, 1], [52, 0], clamp)}px)
                rotate(${interpolate(p, [0, 1], [-3, 0], clamp)}deg)
                scale(${interpolate(p, [0, 1], [0.9, 1], clamp)})`,
              ...(accent
                ? {
                    backgroundImage: `linear-gradient(92deg, ${theme.colors.primary} 0%, ${theme.colors.pink} 48%, ${theme.colors.accent} 100%)`,
                    WebkitBackgroundClip: "text",
                    backgroundClip: "text",
                    color: "transparent",
                  }
                : {}),
            }}
          >
            {word}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* Background: animated gradient mesh + drifting orbs + dot grid      */
/* ------------------------------------------------------------------ */
const BgMesh: React.FC<{ primary: string; accent: string; pink: string }> = ({
  primary,
  accent,
  pink,
}) => {
  const frame = useCurrentFrame();
  const d1 = Math.sin(frame / 55) * 70;
  const d2 = Math.cos(frame / 70) * 60;
  const d3 = Math.sin(frame / 85 + 1.5) * 50;
  const breathe = 1 + Math.sin(frame / 40) * 0.04;
  const sweep = interpolate(frame, [0, 300], [-500, 500], {
    easing: theme.ease.inOut,
    ...clamp,
  });

  return (
    <AbsoluteFill
      style={{
        background: `linear-gradient(135deg, ${theme.colors.bg} 0%, ${theme.colors.bgAlt} 48%, #071826 100%)`,
        overflow: "hidden",
      }}
    >
      {/* dot grid, slow parallax drift */}
      <AbsoluteFill
        style={{
          backgroundImage:
            "radial-gradient(circle, rgba(255,255,255,0.16) 1.5px, transparent 1.7px)",
          backgroundSize: "56px 56px",
          backgroundPosition: `${(frame * 0.35) % 56}px ${(frame * 0.2) % 56}px`,
          opacity: 0.35,
        }}
      />
      {/* blurred colour orbs */}
      <div
        style={{
          position: "absolute",
          width: 1200,
          height: 1200,
          borderRadius: "50%",
          top: -480,
          left: -320 + d1,
          transform: `scale(${breathe})`,
          filter: "blur(60px)",
          background: `radial-gradient(circle, ${primary}55, transparent 62%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 950,
          height: 950,
          borderRadius: "50%",
          bottom: -450,
          right: -260 - d2,
          filter: "blur(70px)",
          background: `radial-gradient(circle, ${accent}40, transparent 65%)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 750,
          height: 750,
          borderRadius: "50%",
          top: 320 + d3,
          right: 380 - d1 * 0.6,
          filter: "blur(80px)",
          background: `radial-gradient(circle, ${pink}38, transparent 65%)`,
        }}
      />
      {/* outlined rings, idle breathing */}
      <div
        style={{
          position: "absolute",
          width: 560,
          height: 560,
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.10)",
          top: -180,
          right: 140,
          transform: `scale(${breathe}) translateY(${Math.sin(frame / 35) * 8}px)`,
        }}
      />
      <div
        style={{
          position: "absolute",
          width: 340,
          height: 340,
          borderRadius: "50%",
          border: "2px solid rgba(255,255,255,0.08)",
          bottom: -110,
          left: 180,
          transform: `scale(${2 - breathe})`,
        }}
      />
      {/* diagonal light sweep */}
      <div
        style={{
          position: "absolute",
          width: 1600,
          height: 320,
          top: 380,
          left: sweep - 300,
          transform: "rotate(-22deg)",
          filter: "blur(40px)",
          background:
            "linear-gradient(90deg, transparent, rgba(255,255,255,0.07), transparent)",
        }}
      />
    </AbsoluteFill>
  );
};

const Grade: React.FC = () => (
  <AbsoluteFill style={{ pointerEvents: "none" }}>
    <AbsoluteFill
      style={{
        backgroundColor: theme.colors.primary,
        mixBlendMode: "soft-light",
        opacity: 0.18,
      }}
    />
    <AbsoluteFill
      style={{
        background:
          "linear-gradient(180deg, rgba(0,0,0,0.10), transparent 28%, transparent 72%, rgba(0,0,0,0.22))",
      }}
    />
  </AbsoluteFill>
);

const Grain: React.FC = () => {
  const frame = useCurrentFrame();
  const noise = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='220' height='220'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3C/filter%3E%3Crect width='220' height='220' filter='url(%23n)' opacity='0.5'/%3E%3C/svg%3E")`;
  return (
    <AbsoluteFill
      style={{
        pointerEvents: "none",
        backgroundImage: noise,
        backgroundSize: "220px",
        backgroundPosition: `${(frame * 7) % 220}px ${(frame * 13) % 220}px`,
        opacity: 0.05,
        mixBlendMode: "overlay",
      }}
    />
  );
};

const Vignette: React.FC = () => (
  <AbsoluteFill
    style={{
      pointerEvents: "none",
      background:
        "radial-gradient(ellipse at center, transparent 56%, rgba(0,0,0,0.24) 100%)",
    }}
  />
);

/* ------------------------------------------------------------------ */
/* Scene shell                                                        */
/* ------------------------------------------------------------------ */
type SceneLine = { text: string; accent?: boolean };

const Scene: React.FC<{
  sceneDuration: number;
  index: string;
  eyebrow: string;
  lines: SceneLine[];
  subtitle: string;
  pills: string[];
  Icon: LucideIcon;
  primary: string;
  accent: string;
  pink: string;
}> = ({
  sceneDuration,
  index,
  eyebrow,
  lines,
  subtitle,
  pills,
  Icon,
  primary,
  accent,
  pink,
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const breathe = 1 + Math.sin(frame / 22) * 0.015;
  const floatY = Math.sin(frame / 30) * 5;
  const barP = spring({
    frame: frame - 58,
    fps,
    config: theme.spring.smooth,
  });

  return (
    <AbsoluteFill style={{ fontFamily }}>
      <BgMesh primary={primary} accent={accent} pink={pink} />

      {/* scene counter */}
      <Entrance delay={24} sceneDuration={sceneDuration}>
        <div
          style={{
            position: "absolute",
            top: 72,
            right: 96,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 4,
            color: theme.colors.textDim,
          }}
        >
          {index} <span style={{ opacity: 0.45 }}>/ 03</span>
        </div>
      </Entrance>
      <Entrance delay={24} sceneDuration={sceneDuration}>
        <div
          style={{
            position: "absolute",
            top: 72,
            left: 96,
            fontSize: 24,
            fontWeight: 700,
            letterSpacing: 4,
            color: theme.colors.textDim,
          }}
        >
          REMOTION TEST
        </div>
      </Entrance>

      <AbsoluteFill
        style={{
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "column",
          padding: "0 160px",
        }}
      >
        <Entrance delay={6} sceneDuration={sceneDuration}>
          <div
            style={{
              width: 136,
              height: 136,
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              background: "rgba(255,255,255,0.07)",
              border: "2px solid rgba(255,255,255,0.18)",
              boxShadow: `0 0 70px ${theme.colors.glow}`,
              transform: `scale(${breathe}) translateY(${floatY}px)`,
              marginBottom: 44,
            }}
          >
            <Icon size={66} color={accent} strokeWidth={2.2} />
          </div>
        </Entrance>

        <Entrance delay={12} sceneDuration={sceneDuration}>
          <div
            style={{
              fontSize: 26,
              fontWeight: 700,
              letterSpacing: 7,
              color: accent,
              textTransform: "uppercase",
              border: "2px solid rgba(255,255,255,0.16)",
              borderRadius: 999,
              padding: "12px 28px",
              background: "rgba(255,255,255,0.05)",
              marginBottom: 42,
            }}
          >
            {eyebrow}
          </div>
        </Entrance>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            gap: 10,
          }}
        >
          {lines.map((line, i) => (
            <WordReveal
              key={line.text}
              text={line.text}
              delay={20 + i * 12}
              accent={line.accent}
              fontSize={lines.length > 2 ? 104 : 118}
            />
          ))}
        </div>

        <div
          style={{
            width: 180,
            height: 9,
            borderRadius: 999,
            marginTop: 44,
            background: `linear-gradient(90deg, ${primary}, ${pink}, ${accent})`,
            transform: `scaleX(${interpolate(barP, [0, 1], [0, 1], clamp)})`,
            boxShadow: `0 0 28px ${theme.colors.glow}`,
          }}
        />

        <Entrance delay={66} sceneDuration={sceneDuration}>
          <div
            style={{
              marginTop: 38,
              fontSize: 38,
              fontWeight: 600,
              lineHeight: 1.35,
              color: theme.colors.textDim,
              textAlign: "center",
              maxWidth: 1350,
            }}
          >
            {subtitle}
          </div>
        </Entrance>

        <div
          style={{
            display: "flex",
            flexDirection: "row",
            gap: 20,
            marginTop: 46,
          }}
        >
          {pills.map((pill, i) => (
            <Entrance
              key={pill}
              delay={82 + i * 6}
              sceneDuration={sceneDuration}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 10,
                  fontSize: 24,
                  fontWeight: 700,
                  color: theme.colors.text,
                  background: "rgba(255,255,255,0.08)",
                  border: "2px solid rgba(255,255,255,0.14)",
                  borderRadius: 999,
                  padding: "12px 24px",
                }}
              >
                <Check size={22} color={accent} strokeWidth={3} />
                {pill}
              </div>
            </Entrance>
          ))}
        </div>
      </AbsoluteFill>

      <Grade />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ */
/* Composition                                                        */
/* ------------------------------------------------------------------ */
export const VideoTest: React.FC = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const progress = interpolate(frame, [0, durationInFrames], [0, 100], clamp);

  return (
    <AbsoluteFill style={{ backgroundColor: theme.colors.bg, fontFamily }}>
      <TransitionSeries>
        <TransitionSeries.Sequence durationInFrames={SCENE_1_DURATION}>
          <Scene
            sceneDuration={SCENE_1_DURATION}
            index="01"
            eyebrow="Bienvenue"
            lines={[
              { text: "Bienvenue sur", accent: false },
              { text: "notre test Remotion", accent: true },
            ]}
            subtitle="Un pipeline propre, du premier frame au rendu final."
            pills={["Remotion 4", "1920 × 1080"]}
            Icon={Play}
            primary={theme.colors.primary}
            accent={theme.colors.accent}
            pink={theme.colors.pink}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_2_DURATION}>
          <Scene
            sceneDuration={SCENE_2_DURATION}
            index="02"
            eyebrow="Motion design"
            lines={[
              { text: "Des animations fluides", accent: false },
              { text: "et professionnelles", accent: true },
            ]}
            subtitle="Spring, easing et stagger — chaque mot arrive à sa place."
            pills={["spring()", "Easing", "Transitions"]}
            Icon={Sparkles}
            primary={theme.colors.accent}
            accent={theme.colors.pink}
            pink={theme.colors.primary}
          />
        </TransitionSeries.Sequence>

        <TransitionSeries.Transition
          presentation={fade()}
          timing={linearTiming({ durationInFrames: TRANSITION_DURATION })}
        />

        <TransitionSeries.Sequence durationInFrames={SCENE_3_DURATION}>
          <Scene
            sceneDuration={SCENE_3_DURATION}
            index="03"
            eyebrow="Rendu terminé"
            lines={[
              { text: "Généré automatiquement", accent: false },
              { text: "par Kilo", accent: true },
            ]}
            subtitle="30 secondes • 1920 × 1080 • 30 fps — prêt à être réutilisé."
            pills={["30 secondes", "Full HD", "MP4 H.264"]}
            Icon={Rocket}
            primary={theme.colors.pink}
            accent={theme.colors.accent}
            pink={theme.colors.primary}
          />
        </TransitionSeries.Sequence>
      </TransitionSeries>

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          height: 8,
          width: `${progress}%`,
          background: `linear-gradient(90deg, ${theme.colors.primary}, ${theme.colors.pink}, ${theme.colors.accent})`,
          zIndex: 10,
        }}
      />
      <Grain />
      <Vignette />
    </AbsoluteFill>
  );
};

export const MyComposition = () => {
  return (
    <Composition
      id="video-test"
      component={VideoTest}
      durationInFrames={DURATION_IN_FRAMES}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};

// Kept for compatibility with the default template export.
export const MyComponent = VideoTest;
