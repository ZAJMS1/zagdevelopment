"use client";

import Image from "next/image";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";

/** A lightweight version of the three showcase phases. The laptop settles
 * into its own column before the phone appears in the adjacent column. */
export function DeviceMockup({ progress }: { progress?: MotionValue<number> }) {
  const finished = useMotionValue(1);
  const phase = progress ?? finished;
  const lid = useTransform(phase, [0, 0.32], [-72, 0]);
  const laptopX = useTransform(phase, [0.32, 0.5], ["18%", "0%"]);
  const scale = useTransform(phase, [0.32, 0.5], [1.26, 1]);
  const phoneY = useTransform(phase, [0.5, 0.66], ["24%", "0%"]);
  const phoneOpacity = useTransform(phase, [0.5, 0.6], [0, 1]);
  const clipPath = useTransform(phase, [0.68, 0.82], ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]);

  return (
    <div className="device-pair">
      <motion.div className="showcase-laptop" style={{ x: laptopX, scale }}>
        <motion.div className="laptop-lid" style={{ rotateX: lid }}>
          <div className="relative aspect-[16/10] overflow-hidden">
            {progress && <Image src="/showcase/sunpeel-design.jpg" fill sizes="80vw" alt="" />}
            <motion.div className="absolute inset-0" style={{ clipPath }}>
              <Image src="/showcase/sunpeel-desktop.jpg" fill sizes="80vw" alt="Sunpeel Juice Co. sample website on a laptop" />
            </motion.div>
          </div>
        </motion.div>
        <div className="laptop-base" />
      </motion.div>

      <motion.div className="showcase-phone" style={{ y: phoneY, opacity: phoneOpacity }}>
        <div className="relative aspect-[390/844] overflow-hidden rounded-[14%/6.6%]">
          {progress && <Image src="/showcase/sunpeel-phone.jpg" fill sizes="22vw" alt="" />}
          <motion.div className="absolute inset-0" style={{ clipPath }}>
            <Image src="/showcase/sunpeel-phone-menu.jpg" fill sizes="22vw" alt="Sunpeel Juice Co. sample website on a phone" />
          </motion.div>
          <div className="absolute left-1/2 top-[2%] h-[3.5%] w-[30%] -translate-x-1/2 rounded-full bg-black" />
        </div>
      </motion.div>
    </div>
  );
}
