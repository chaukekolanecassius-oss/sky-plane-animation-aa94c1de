export function FloatingClouds() {
  return (
    <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden opacity-[0.04]">
      <div
        className="absolute"
        style={{
          width: 300,
          height: 100,
          top: "8%",
          left: "-5%",
          background: "radial-gradient(ellipse, white 0%, transparent 70%)",
          animation: "cloud-drift-1 45s linear infinite",
        }}
      />
      <div
        className="absolute"
        style={{
          width: 250,
          height: 80,
          top: "25%",
          left: "-10%",
          background: "radial-gradient(ellipse, white 0%, transparent 70%)",
          animation: "cloud-drift-2 60s linear infinite",
        }}
      />
      <div
        className="absolute"
        style={{
          width: 200,
          height: 70,
          top: "55%",
          left: "-8%",
          background: "radial-gradient(ellipse, white 0%, transparent 70%)",
          animation: "cloud-drift-3 55s linear infinite",
        }}
      />
      <style>{`
        @keyframes cloud-drift-1 {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(100vw + 300px)); }
        }
        @keyframes cloud-drift-2 {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(100vw + 250px)); }
        }
        @keyframes cloud-drift-3 {
          0% { transform: translateX(0); }
          100% { transform: translateX(calc(100vw + 200px)); }
        }
      `}</style>
    </div>
  );
}
