import type { BridgeApplicationShell } from "@mybridge/device-bridge-core";

export const mobileShell: BridgeApplicationShell = {
  target: "mobile",
  localDeviceName: "MyBridge Mobile",
  plannedFeatures: [
    "pair with desktop",
    "send photos from Android",
    "receive files on mobile",
    "show trusted devices"
  ],
  dependencies: {}
};

// TODO: Replace this composition stub with a React Native Android app shell.
// TODO: Add permissions, media picker integration, and local network adapters.
