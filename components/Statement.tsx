import React, { useRef } from 'react';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';

/** Giant type that slides sideways as you scroll past. */
const Statement: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  // Phones deliver scroll updates unevenly; a light spring turns the jumps into a glide.
  const smooth = useSpring(scrollYProgress, { stiffness: 160, damping: 32, mass: 0.35, restDelta: 0.0005 });
  const left = useTransform(smooth, [0, 1], ['8%', '-38%']);
  const right = useTransform(smooth, [0, 1], ['-40%', '4%']);

  return (
    <section ref={ref} aria-label="No memberships. No contracts. Just train." className="bg-app-bg py-16 md:py-28 overflow-hidden">
      <div aria-hidden="true" className="display whitespace-nowrap text-[18vw] md:text-[13vw] leading-[0.88]">
        <motion.div style={{ x: left }} className="text-outline will-change-transform [backface-visibility:hidden]">No memberships. No contracts.</motion.div>
        <motion.div style={{ x: right }} className="text-white will-change-transform [backface-visibility:hidden]">Just train. <span className="text-app-lime">Just train.</span> Just train.</motion.div>
      </div>
    </section>
  );
};

export default Statement;
