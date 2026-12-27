"use client";

import { useMemo, useState } from "react";

import { IntroStory } from "@/components/motion/intro-story";

import { LOG_INTRO_COOKIE } from "./intro-cookie";
import { logScenes } from "./intro-scenes";
import { LogForm } from "./log-form";

type LogFlowProps = {
  code: string;
  nextPlace: number; // for the story's picture; the real place comes from the log
  showIntro: boolean; // first visit: the story plays before the form
};

/** The intro story on a first visit, then the log form. */
export function LogFlow({ code, nextPlace, showIntro }: LogFlowProps) {
  const [view, setView] = useState<"intro" | "form">(showIntro ? "intro" : "form");
  const [cameFromIntro, setCameFromIntro] = useState(false);
  const scenes = useMemo(() => logScenes(nextPlace), [nextPlace]);

  function finishIntro() {
    document.cookie = `${LOG_INTRO_COOKIE}=seen; Max-Age=31536000; Path=/; SameSite=Lax`;
    setCameFromIntro(true);
    setView("form");
  }

  if (view === "intro") {
    return <IntroStory label="How logging a toy works" scenes={scenes} finalLabel="Log this toy" onFinish={finishIntro} />;
  }

  return <LogForm code={code} onReplayIntro={() => setView("intro")} focusOnMount={cameFromIntro} />;
}
