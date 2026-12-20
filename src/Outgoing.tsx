import { useLayoutEffect, useRef, useState } from "react";
import { motion } from "motion/react";
import { Scene } from "./Scene";
import { Splash, stageOf } from "./Splash";
import { formFrame } from "./formState";
import { displayValues, fieldText } from "./Fields";
import { screens, isIntro } from "./model";
const noop = () => {};
export function Outgoing({
  src,
  offset,
  bar,
  duration,
  done,
}: {
  src: string;
  offset: number;
  bar: number;
  duration: number;
  done: () => void;
}) {
  const el = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(390);
  useLayoutEffect(() => {
    if (el.current) setWidth(el.current.getBoundingClientRect().width);
  }, []);
  const values = displayValues(src);
  return (
    <motion.div
      className="old"
      ref={el}
      aria-hidden
      style={{ animation: "none" }}
      initial={{ opacity: 1 }}
      animate={{ opacity: 0 }}
      transition={{ duration: duration / 1000, ease: "easeOut" }}
      onAnimationComplete={done}
    >
      {isIntro(src) ? (
        <Splash
          stage={stageOf(src)}
          scale={width / 390}
          transition={0}
          serial={0}
          paused={false}
          onSettled={noop}
        />
      ) : (
        <Scene
          id={formFrame(src)}
          textAt={fieldText(formFrame(src), true)}
          width={width}
          offset={offset}
          values={values}
        />
      )}
      {bar > 0 && (
        <div
          style={{
            position: "absolute",
            bottom: 0,
            height: (bar * width) / 390,
            width: "100%",
            overflow: "hidden",
          }}
        >
          <Scene
            id={src}
            width={width}
            offset={screens[src].height - bar}
            values={values}
          />
        </div>
      )}
    </motion.div>
  );
}
