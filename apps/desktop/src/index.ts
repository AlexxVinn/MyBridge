import type { BridgeApplicationShell } from "@mybridge/device-bridge-core";

export const desktopShell: BridgeApplicationShell = {
  target: "desktop",
  localDeviceName: "MyBridge Desktop",
  plannedFeatures: [
    "trusted device list",
    "presence indicator",
    "send files from desktop",
    "receive files on desktop"
  ],
  dependencies: {}
};

// TODO: Replace this composition stub with a Tauri shell and React UI.
// TODO: Add Windows firewall guidance and file system adapter wiring.
