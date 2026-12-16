import React from "react";
import { Composition } from "remotion";
import { BridgeShort, BRIDGE_FRAMES } from "./videos/bridge/Bridge";
import { CooperShort, COOPER_FRAMES } from "./videos/cooper/Cooper";

export const Root: React.FC = () => (
  <>
    <Composition id="BridgeShort" component={BridgeShort} durationInFrames={BRIDGE_FRAMES} fps={30} width={1080} height={1920} />
    <Composition id="CooperShort" component={CooperShort} durationInFrames={COOPER_FRAMES} fps={30} width={1080} height={1920} />
    {/* Register new shorts here, next to BridgeShort */}
  </>
);
