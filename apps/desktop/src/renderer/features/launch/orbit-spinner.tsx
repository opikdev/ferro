import Claude from "@thesvg/react/claude";
import Gemini from "@thesvg/react/gemini";
import OpenAI from "@thesvg/react/openai";
import type { ComponentType, CSSProperties, SVGProps } from "react";

import ferroIcon from "@/assets/ferro-icon.png";

/** One turn of the orbit; slow enough to read as calm, not busy. */
const TURN = "6s";
const ORBIT_RADIUS = 50;

/** The AI accounts Ferro works with, a third of the orbit apart, the first at the top. */
const MARKS: readonly { name: string; Mark: ComponentType<SVGProps<SVGSVGElement>> }[] = [
  { name: "claude", Mark: Claude },
  { name: "openai", Mark: OpenAI },
  { name: "gemini", Mark: Gemini },
];
const STEP_DEGREES = 360 / MARKS.length;

const turning: CSSProperties = { animationDuration: TURN };
// Turning back at the same speed keeps each mark upright while the orbit carries it round.
const upright: CSSProperties = { animationDuration: TURN, animationDirection: "reverse" };

/** Ferro's icon with the AI accounts' marks circling it, cut into the orbit line. */
export function OrbitSpinner() {
  return (
    <div aria-hidden className="relative flex size-32 items-center justify-center">
      <div className="absolute inset-3.5 rounded-full border border-border" />
      <img src={ferroIcon} alt="" className="size-14" />
      <div className="absolute inset-0 animate-spin motion-reduce:animate-none" style={turning}>
        {MARKS.map(({ name, Mark }, index) => (
          <div
            key={name}
            className="absolute top-1/2 left-1/2 -m-3"
            style={{
              transform: `rotate(${index * STEP_DEGREES}deg) translateY(-${ORBIT_RADIUS}px) rotate(-${index * STEP_DEGREES}deg)`,
            }}
          >
            <div
              className="flex size-6 animate-spin items-center justify-center rounded-full bg-card motion-reduce:animate-none"
              style={upright}
            >
              <Mark className="size-4 text-foreground" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
