export type DeviceId = string;
export type TransferId = string;

export type DevicePlatform = "windows" | "android";
export type PairingMethod = "qr" | "numeric-code";
export type PresenceState = "online" | "offline" | "unknown";
export type TransferDirection = "send" | "receive";
export type TransferStatus =
  | "queued"
  | "negotiating"
  | "in-progress"
  | "completed"
  | "failed"
  | "cancelled";

export interface DeviceIdentity {
  id: DeviceId;
  name: string;
  platform: DevicePlatform;
  protocolVersion: 1;
  publicKey: string;
}

export interface DiscoveredDevice {
  identity: DeviceIdentity;
  addresses: string[];
  controlPort: number;
  seenAtIso: string;
  pairingOpen: boolean;
}

export interface TrustedDevice {
  identity: DeviceIdentity;
  pairedAtIso: string;
  pairingMethod: PairingMethod;
  label?: string;
  lastSeenAtIso?: string;
  lastKnownAddress?: string;
}

export interface DevicePresence {
  deviceId: DeviceId;
  state: PresenceState;
  lastSeenAtIso?: string;
  connectedAddress?: string;
}

export interface TransferItem {
  id: string;
  name: string;
  sizeBytes: number;
  mimeType?: string;
  checksumSha256?: string;
}

export interface TransferSession {
  id: TransferId;
  direction: TransferDirection;
  peerDeviceId: DeviceId;
  item: TransferItem;
  status: TransferStatus;
  progressBytes: number;
  createdAtIso: string;
  updatedAtIso: string;
  failureReason?: string;
}
