"use client";
import { createContext, useContext } from "react";

// Defaults to true when Invitation is visited directly (/invitation without Gates).
export const GatesReadyContext = createContext(true);
export const useGatesReady = () => useContext(GatesReadyContext);
