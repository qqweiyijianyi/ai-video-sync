import React from "react";
import { Composition } from "remotion";
import { Ep03Remake140s } from "./components/Ep03Remake140s";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="Ep03-Remake-140s"
        component={Ep03Remake140s}
        durationInFrames={4206}
        fps={30}
        width={1920}
        height={1080}
      />
    </>
  );
};
