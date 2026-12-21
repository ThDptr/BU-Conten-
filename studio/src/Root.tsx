import React from "react";
import { Composition } from "remotion";
import { Episode1Short, EP1_FRAMES } from "./videos/episode1/Episode1";

export const RemotionRoot: React.FC = () => (
  <Composition
    id="Episode1"
    component={Episode1Short}
    durationInFrames={EP1_FRAMES}
    fps={30}
    width={1080}
    height={1920}
  />
);
