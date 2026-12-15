import React, { useRef } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';

/** Giant type that slides sideways as you scroll past. */
const Statement: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] });
  const left = useTransform(scrollYProgress, [0, 1], ['8%', '-38%']);
  const right = useTransform(scrollYProgress, [0, 1], ['-40%', '4%']);

  return (
    <section ref={ref} aria-label="No memberships. No contracts. Just train." className="bg-app-bg py-16 md:py-28 overflow-hidden">
      <div aria-hidden="true" className="display whitespace-nowrap text-[18vw] md:text-[13vw] leading-[0.88]">
        <motion.div style={{ x: left }} className="text-outline">No memberships. No contracts.</motion.div>
        <motion.div style={{ x: right }} className="text-white">Just train. <span className="text-app-lime">Just train.</span> Just train.</motion.div>
      </div>
    </section>
  );
};

export default Statement;
