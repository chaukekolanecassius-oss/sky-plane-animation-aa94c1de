import { useState, useEffect } from "react";
import bg1 from "@/assets/bg-math-1.jpg";
import bg2 from "@/assets/bg-math-2.jpg";
import bg3 from "@/assets/bg-math-3.jpg";
import bg4 from "@/assets/bg-math-4.jpg";

const IMAGES = [bg1, bg2, bg3, bg4];
const INTERVAL = 5000;
const FADE_DURATION = 1500;

export function BackgroundSlideshow() {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentIndex((i) => (i + 1) % IMAGES.length);
    }, INTERVAL);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="absolute inset-0">
      {IMAGES.map((src, i) => (
        <div
          key={i}
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${src})`,
            opacity: i === currentIndex ? 1 : 0,
            transition: `opacity ${FADE_DURATION}ms ease-in-out`,
          }}
        />
      ))}
      <div className="absolute inset-0 bg-background/30" />
    </div>
  );
}
