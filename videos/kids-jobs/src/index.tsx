import { Composition, registerRoot } from "remotion";
import { Short, FRAMES, FPS, W, H } from "./Short";
registerRoot(() => <Composition id="KidsJobs" component={Short} durationInFrames={FRAMES} fps={FPS} width={W} height={H} />);
