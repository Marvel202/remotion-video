import { useCurrentFrame } from "remotion";

const FLAKES = Array.from({ length: 60 }, (_, i) => ({
  id: i,
  x: Math.random() * 100,
  size: 2 + Math.random() * 4,
  speed: 0.3 + Math.random() * 0.7,
  delay: Math.random() * 270,
  opacity: 0.4 + Math.random() * 0.6,
  drift: (Math.random() - 0.5) * 30,
}));

export const Snow: React.FC<{ intensity?: number }> = ({ intensity = 1 }) => {
  const frame = useCurrentFrame();

  return (
    <div style={{ position: "absolute", inset: 0, overflow: "hidden", pointerEvents: "none" }}>
      {FLAKES.map((flake) => {
        const elapsed = (frame - flake.delay + 270) % 270;
        const progress = (elapsed / 270) * flake.speed * 3;
        const y = (progress % 1) * 110 - 5;
        const x = flake.x + Math.sin(elapsed * 0.05) * flake.drift * 0.1;

        return (
          <div
            key={flake.id}
            style={{
              position: "absolute",
              left: `${x}%`,
              top: `${y}%`,
              width: flake.size,
              height: flake.size,
              borderRadius: "50%",
              background: "white",
              opacity: flake.opacity * intensity,
            }}
          />
        );
      })}
    </div>
  );
};
