import {
  AbsoluteFill,
  Img,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Sequence,
} from "remotion";

// ── Timeline (300 frames = 10s @ 30fps) ──────────────────────
// 0–70   : Hero open — warm brand tagline fades in over hero bg
// 70–150 : Product showcase — 4 products slide in one by one
// 150–220: "Elevate Your Space" statement scene
// 220–300: CTA close — logo + artiologi.com + shop now
// ─────────────────────────────────────────────────────────────

const BRAND = {
  cream: "#F5F0E8",
  warmWhite: "#FAF7F2",
  charcoal: "#2C2C2C",
  gold: "#C9A96E",
  darkGold: "#A07840",
  muted: "#8A8078",
};

// Floating dust particles for atmosphere
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  id: i,
  x: 10 + Math.random() * 80,
  y: 10 + Math.random() * 80,
  size: 1.5 + Math.random() * 2.5,
  speed: 0.4 + Math.random() * 0.6,
  phase: Math.random() * Math.PI * 2,
}));

const Particles: React.FC<{ opacity: number }> = ({ opacity }) => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      {PARTICLES.map((p) => (
        <div
          key={p.id}
          style={{
            position: "absolute",
            left: `${p.x + Math.sin(frame * 0.01 * p.speed + p.phase) * 1.5}%`,
            top: `${p.y - (frame * p.speed * 0.02) % 100}%`,
            width: p.size,
            height: p.size,
            borderRadius: "50%",
            background: BRAND.gold,
            opacity: opacity * 0.25,
          }}
        />
      ))}
    </div>
  );
};

// Thin horizontal gold line accent
const GoldLine: React.FC<{ progress: number; y?: string }> = ({ progress, y = "50%" }) => (
  <div
    style={{
      position: "absolute",
      top: y,
      left: "5%",
      height: 1,
      width: `${progress * 90}%`,
      background: `linear-gradient(90deg, transparent, ${BRAND.gold}, transparent)`,
    }}
  />
);

// ── SCENE 1: Hero ─────────────────────────────────────────────
const SceneHero: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const heroScale = interpolate(frame, [0, 70], [1.06, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const heroOpacity = interpolate(frame, [0, 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  const taglineY = spring({ frame, fps, delay: 15, durationInFrames: 35, config: { stiffness: 60, damping: 18 } });
  const taglineOpacity = interpolate(frame, [15, 40], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const subY = spring({ frame, fps, delay: 28, durationInFrames: 30, config: { stiffness: 60, damping: 18 } });
  const subOpacity = interpolate(frame, [28, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const lineProgress = interpolate(frame, [20, 55], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ background: BRAND.charcoal, opacity: heroOpacity }}>
      {/* Hero background image */}
      <Img
        src={staticFile("brand/hero.webp")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${heroScale})`,
          opacity: 0.35,
        }}
      />
      {/* Dark gradient overlay */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: `linear-gradient(135deg, rgba(44,44,44,0.92) 0%, rgba(44,44,44,0.55) 60%, rgba(44,44,44,0.8) 100%)`,
        }}
      />
      <Particles opacity={1} />

      {/* Left-aligned text block */}
      <div
        style={{
          position: "absolute",
          left: "8%",
          top: "50%",
          transform: "translateY(-50%)",
          maxWidth: 520,
        }}
      >
        {/* Brand name */}
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 13,
            letterSpacing: "0.35em",
            color: BRAND.gold,
            textTransform: "uppercase",
            marginBottom: 20,
            opacity: subOpacity,
            transform: `translateY(${(1 - subY) * 20}px)`,
          }}
        >
          Arti-ologi
        </div>

        {/* Gold line */}
        <GoldLine progress={lineProgress} y="auto" />
        <div style={{ height: 1, marginBottom: 24 }} />

        {/* Tagline */}
        <h1
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 62,
            fontWeight: 400,
            lineHeight: 1.1,
            color: BRAND.warmWhite,
            margin: 0,
            opacity: taglineOpacity,
            transform: `translateY(${(1 - taglineY) * 40}px)`,
          }}
        >
          Elevate Your
          <br />
          <span style={{ color: BRAND.gold, fontStyle: "italic" }}>Space</span>
        </h1>

        {/* Sub */}
        <p
          style={{
            fontFamily: "Helvetica Neue, sans-serif",
            fontSize: 15,
            letterSpacing: "0.08em",
            color: BRAND.muted,
            marginTop: 20,
            opacity: subOpacity * 0.9,
            transform: `translateY(${(1 - subY) * 25}px)`,
          }}
        >
          Effortlessly.
        </p>
      </div>
    </AbsoluteFill>
  );
};

// ── SCENE 2: Product Showcase ─────────────────────────────────
const PRODUCTS = [
  { src: "brand/vase.webp",   name: "Fitzgerald Art Deco Vase",     tag: "Decor" },
  { src: "brand/candle.png",  name: '"Montagne" Prism Candle Set',   tag: "Ambiance" },
  { src: "brand/chair.webp",  name: '"Cosmopolita" Cadeira Chair',   tag: "Furniture" },
  { src: "brand/ottoman.webp",name: '"Origami" Ottoman',             tag: "Living" },
];

const ProductCard: React.FC<{ product: typeof PRODUCTS[0]; delay: number }> = ({ product, delay }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const enter = spring({ frame, fps, delay, durationInFrames: 30, config: { stiffness: 70, damping: 20 } });
  const opacity = interpolate(frame - delay, [0, 18], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const nameEnter = spring({ frame, fps, delay: delay + 12, durationInFrames: 25, config: { stiffness: 80, damping: 22 } });
  const nameOpacity = interpolate(frame - delay - 12, [0, 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <div
      style={{
        opacity,
        transform: `translateY(${(1 - enter) * 50}px) scale(${0.92 + enter * 0.08})`,
      }}
    >
      {/* Product image */}
      <div
        style={{
          width: 220,
          height: 220,
          borderRadius: 4,
          overflow: "hidden",
          border: `1px solid rgba(201,169,110,0.2)`,
          background: BRAND.warmWhite,
        }}
      >
        <Img
          src={staticFile(product.src)}
          style={{ width: "100%", height: "100%", objectFit: "cover" }}
        />
      </div>
      {/* Tag */}
      <div
        style={{
          marginTop: 10,
          fontFamily: "Helvetica Neue, sans-serif",
          fontSize: 9,
          letterSpacing: "0.3em",
          color: BRAND.gold,
          textTransform: "uppercase",
          opacity: nameOpacity,
          transform: `translateY(${(1 - nameEnter) * 10}px)`,
        }}
      >
        {product.tag}
      </div>
      {/* Name */}
      <div
        style={{
          marginTop: 5,
          fontFamily: "Georgia, serif",
          fontSize: 13,
          color: BRAND.warmWhite,
          opacity: nameOpacity,
          transform: `translateY(${(1 - nameEnter) * 10}px)`,
          maxWidth: 220,
          lineHeight: 1.4,
        }}
      >
        {product.name}
      </div>
    </div>
  );
};

const SceneProducts: React.FC = () => {
  const frame = useCurrentFrame();
  const bgOpacity = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: BRAND.charcoal,
        opacity: bgOpacity,
      }}
    >
      {/* Subtle top-right vase bg */}
      <Img
        src={staticFile("brand/vase.webp")}
        style={{
          position: "absolute",
          right: -40,
          top: -40,
          width: 400,
          height: 400,
          objectFit: "cover",
          opacity: 0.06,
          filter: "blur(2px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(44,44,44,1) 40%, rgba(44,44,44,0.6) 100%)",
        }}
      />

      {/* Section label */}
      <div
        style={{
          position: "absolute",
          top: "12%",
          left: "6%",
          fontFamily: "Helvetica Neue, sans-serif",
          fontSize: 10,
          letterSpacing: "0.4em",
          color: BRAND.gold,
          textTransform: "uppercase",
          opacity: interpolate(frame, [5, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
        }}
      >
        Featured Collection
      </div>

      {/* Gold rule */}
      <div
        style={{
          position: "absolute",
          top: "20%",
          left: "6%",
          height: 1,
          width: `${interpolate(frame, [8, 40], [0, 88], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}%`,
          background: `linear-gradient(90deg, ${BRAND.gold}, transparent)`,
        }}
      />

      {/* Product grid */}
      <div
        style={{
          position: "absolute",
          top: "26%",
          left: "6%",
          right: "4%",
          display: "flex",
          gap: 28,
        }}
      >
        {PRODUCTS.map((p, i) => (
          <ProductCard key={p.name} product={p} delay={i * 18} />
        ))}
      </div>
    </AbsoluteFill>
  );
};

// ── SCENE 3: Statement ────────────────────────────────────────
const SceneStatement: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgOpacity = interpolate(frame, [0, 25], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const imgScale = interpolate(frame, [0, 70], [1.05, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  const line1 = spring({ frame, fps, delay: 10, durationInFrames: 30, config: { stiffness: 55, damping: 18 } });
  const line2 = spring({ frame, fps, delay: 22, durationInFrames: 30, config: { stiffness: 55, damping: 18 } });
  const line3 = spring({ frame, fps, delay: 34, durationInFrames: 30, config: { stiffness: 55, damping: 18 } });
  const lineRule = interpolate(frame, [12, 45], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill style={{ opacity: bgOpacity }}>
      {/* Medusa portrait as full bleed bg */}
      <Img
        src={staticFile("brand/medusa.jpg")}
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          transform: `scale(${imgScale})`,
          objectPosition: "center 20%",
        }}
      />
      {/* Heavy left gradient so text is readable */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(90deg, rgba(20,18,14,0.96) 45%, rgba(20,18,14,0.15) 100%)",
        }}
      />

      <Particles opacity={0.6} />

      {/* Text block */}
      <div
        style={{
          position: "absolute",
          left: "8%",
          top: "50%",
          transform: "translateY(-50%)",
        }}
      >
        {[
          { text: "Art that speaks.", spring: line1, delay: 10 },
          { text: "Space that breathes.", spring: line2, delay: 22 },
          { text: "A home that's yours.", spring: line3, delay: 34 },
        ].map(({ text, spring: s, delay }, i) => (
          <div
            key={i}
            style={{
              fontFamily: "Georgia, serif",
              fontSize: i === 2 ? 46 : 40,
              fontWeight: 400,
              color: i === 2 ? BRAND.gold : BRAND.warmWhite,
              fontStyle: i === 2 ? "italic" : "normal",
              lineHeight: 1.25,
              opacity: interpolate(frame - delay, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
              transform: `translateX(${(1 - s) * -40}px)`,
              marginBottom: 4,
            }}
          >
            {text}
          </div>
        ))}
        {/* Gold accent rule below text */}
        <div
          style={{
            marginTop: 28,
            height: 1,
            width: `${lineRule * 280}px`,
            background: `linear-gradient(90deg, ${BRAND.gold}, transparent)`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};

// ── SCENE 4: CTA Close ────────────────────────────────────────
const SceneCTA: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();

  const bgIn = interpolate(frame, [0, 20], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const logoScale = spring({ frame, fps, delay: 8, durationInFrames: 35, config: { stiffness: 60, damping: 18 } });
  const logoOpacity = interpolate(frame, [8, 28], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const urlOpacity = interpolate(frame, [22, 42], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const btnOpacity = interpolate(frame, [32, 52], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const btnScale = spring({ frame, fps, delay: 32, durationInFrames: 30, config: { stiffness: 80, damping: 20 } });
  const lineProgress = interpolate(frame, [15, 50], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  // Final fade-out at very end
  const endFade = interpolate(frame, [70, 80], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <AbsoluteFill
      style={{
        background: BRAND.warmWhite,
        opacity: bgIn * endFade,
      }}
    >
      {/* Subtle lounge chair bg */}
      <Img
        src={staticFile("brand/lounge.webp")}
        style={{
          position: "absolute",
          right: "5%",
          bottom: "5%",
          width: 420,
          height: 420,
          objectFit: "contain",
          opacity: 0.12,
        }}
      />

      <Particles opacity={0.5} />

      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 0,
        }}
      >
        {/* Brand name */}
        <div
          style={{
            fontFamily: "Georgia, serif",
            fontSize: 72,
            fontWeight: 400,
            color: BRAND.charcoal,
            letterSpacing: "0.06em",
            opacity: logoOpacity,
            transform: `scale(${0.85 + logoScale * 0.15})`,
          }}
        >
          Arti-ologi
        </div>

        {/* Gold rule */}
        <div
          style={{
            height: 1,
            width: `${lineProgress * 320}px`,
            background: `linear-gradient(90deg, transparent, ${BRAND.gold}, transparent)`,
            marginTop: 16,
            marginBottom: 16,
          }}
        />

        {/* Tagline */}
        <div
          style={{
            fontFamily: "Helvetica Neue, sans-serif",
            fontSize: 13,
            letterSpacing: "0.25em",
            color: BRAND.muted,
            textTransform: "uppercase",
            opacity: urlOpacity,
          }}
        >
          Elevate Your Space · Effortlessly
        </div>

        {/* URL */}
        <div
          style={{
            fontFamily: "Helvetica Neue, sans-serif",
            fontSize: 14,
            letterSpacing: "0.1em",
            color: BRAND.darkGold,
            marginTop: 10,
            opacity: urlOpacity,
          }}
        >
          artiologi.com
        </div>

        {/* CTA button */}
        <div
          style={{
            marginTop: 30,
            padding: "14px 42px",
            background: BRAND.charcoal,
            color: BRAND.cream,
            fontFamily: "Helvetica Neue, sans-serif",
            fontSize: 12,
            letterSpacing: "0.3em",
            textTransform: "uppercase",
            opacity: btnOpacity,
            transform: `scale(${0.92 + btnScale * 0.08})`,
            border: `1px solid ${BRAND.charcoal}`,
          }}
        >
          Shop the Collection
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ── ROOT ──────────────────────────────────────────────────────
export const Main = () => {
  return (
    <AbsoluteFill style={{ background: BRAND.charcoal }}>
      {/* Scene 1: Hero 0–85 */}
      <Sequence from={0} durationInFrames={90}>
        <SceneHero />
      </Sequence>

      {/* Scene 2: Products 75–165 (overlaps hero by 10f) */}
      <Sequence from={75} durationInFrames={95}>
        <SceneProducts />
      </Sequence>

      {/* Scene 3: Statement 155–225 (overlaps products) */}
      <Sequence from={155} durationInFrames={75}>
        <SceneStatement />
      </Sequence>

      {/* Scene 4: CTA 220–300 */}
      <Sequence from={220} durationInFrames={80}>
        <SceneCTA />
      </Sequence>
    </AbsoluteFill>
  );
};
