import { Config } from "@remotion/cli/config";

// Windows GPU stability & fast frame encoding defaults verified on RTX 5070 Ti
Config.setVideoImageFormat("jpeg");
Config.setOverwriteOutput(true);
Config.setChromiumOpenGlRenderer("angle");
