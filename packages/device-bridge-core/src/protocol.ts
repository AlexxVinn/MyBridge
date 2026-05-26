import type { DeviceIdentity, TransferId, TransferItem } from "./models";

export const BRIDGE_PROTOCOL_VERSION = 1 as const;

export interface DiscoveryAnnouncement {
  kind: "discovery/announce";
  protocolVersion: typeof BRIDGE_PROTOCOL_VERSION;
  identity: DeviceIdentity;
  controlPort: number;
  pairingOpen: boolean;
}

export interface PairingStartMessage {
  kind: "pairing/start";
  pairingSessionId: string;
  requestedBy: DeviceIdentity;
  pairingSecretHint: string;
}

export interface PairingAcceptMessage {
  kind: "pairing/accept";
  pairingSessionId: string;
  acceptedBy: DeviceIdentity;
  responderPublicKey: string;
}

export interface PresenceHeartbeatMessage {
  kind: "presence/heartbeat";
  deviceId: string;
  sentAtIso: string;
}

export interface TransferOfferMessage {
  kind: "transfer/offer";
  transferId: TransferId;
  fromDeviceId: string;
  item: TransferItem;
}

export interface TransferDecisionMessage {
  kind: "transfer/decision";
  transferId: TransferId;
  accepted: boolean;
  receiverAddress?: string;
  receiverPort?: number;
  reason?: string;
}

export interface TransferProgressMessage {
  kind: "transfer/progress";
  transferId: TransferId;
  progressBytes: number;
  totalBytes: number;
}

export interface TransferCompleteMessage {
  kind: "transfer/complete";
  transferId: TransferId;
  completedAtIso: string;
}

export interface ErrorMessage {
  kind: "error";
  code: string;
  message: string;
}

export type BridgeControlMessage =
  | PairingStartMessage
  | PairingAcceptMessage
  | PresenceHeartbeatMessage
  | TransferOfferMessage
  | TransferDecisionMessage
  | TransferProgressMessage
  | TransferCompleteMessage
  | ErrorMessage;
