"use client";
import { useEffect } from "react";
import dynamic from "next/dynamic";
import { useGatesReady } from "../gatesContext";

const ScratchDate = dynamic(() => import("./ScratchDate"));
const Countdown = dynamic(() => import("./Countdown"));
const Venue = dynamic(() => import("./Venue"));
const Timeline = dynamic(() => import("./Timeline"));
const Footer = dynamic(() => import("./Footer"));

export default function BelowFold() {
  const ready = useGatesReady();

  useEffect(() => {
    if (!ready) return;
    let id = setTimeout(() => {
      import("gsap/ScrollTrigger").then(({ ScrollTrigger }) => ScrollTrigger.refresh());
    }, 250);
    return () => clearTimeout(id);
  }, [ready]);

  if (!ready) return null;

  return (
    <>
      <ScratchDate />
      <Countdown />
      <Venue />
      <Timeline />
      <Footer />
    </>
  );
}
