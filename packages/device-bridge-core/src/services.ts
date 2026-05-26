import type {
  DeviceIdentity,
  DevicePresence,
  DiscoveredDevice,
  TransferSession,
  TrustedDevice
} from "./models";
import type { BridgeControlMessage } from "./protocol";

export type Unsubscribe = () => void;

export interface DiscoveryService {
  start(): Promise<void>;
  stop(): Promise<void>;
  announceSelf(): Promise<void>;
  onDeviceSeen(listener: (device: DiscoveredDevice) => void): Unsubscribe;
}

export interface PairingService {
  createPairingSession(): Promise<{ pairingSessionId: string; pairingSecret: string }>;
  acceptPairingSession(pairingSessionId: string, pairingSecret: string): Promise<void>;
  confirmTrustedDevice(device: TrustedDevice): Promise<void>;
}

export interface PresenceService {
  start(): Promise<void>;
  stop(): Promise<void>;
  updateLocalPresence(state: DevicePresence["state"]): Promise<void>;
  onPresenceChanged(listener: (presence: DevicePresence) => void): Unsubscribe;
}

export interface TransferService {
  offerTransfer(peerDeviceId: string, filePath: string): Promise<TransferSession>;
  acceptTransfer(transferId: string): Promise<void>;
  rejectTransfer(transferId: string, reason?: string): Promise<void>;
  onTransferChanged(listener: (session: TransferSession) => void): Unsubscribe;
}

export interface TrustedDeviceStore {
  getLocalIdentity(): Promise<DeviceIdentity>;
  listTrustedDevices(): Promise<TrustedDevice[]>;
  saveTrustedDevice(device: TrustedDevice): Promise<void>;
  removeTrustedDevice(deviceId: string): Promise<void>;
}

export interface ControlChannel {
  connect(peerAddress: string, peerPort: number): Promise<void>;
  disconnect(): Promise<void>;
  send(message: BridgeControlMessage): Promise<void>;
  onMessage(listener: (message: BridgeControlMessage) => void): Unsubscribe;
}

export interface BridgeDependencies {
  discovery: DiscoveryService;
  pairing: PairingService;
  presence: PresenceService;
  transfers: TransferService;
  trustedDevices: TrustedDeviceStore;
  controlChannel: ControlChannel;
}

export interface BridgeApplicationShell {
  target: "desktop" | "mobile";
  localDeviceName: string;
  plannedFeatures: string[];
  dependencies: Partial<BridgeDependencies>;
}

// TODO: Add runtime implementations for Tauri and React Native adapters.
// TODO: Add concrete persistence, sockets, QR scanning, and HTTP transfer services.
