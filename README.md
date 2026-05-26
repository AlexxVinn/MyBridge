# MyBridge

## Assumptions

- Single-user, personal device bridge for your own Windows PC and Android phone.
- Same-LAN transfers are the only required path in the MVP.
- Android can stay foregrounded during transfers in the first version.
- The repo foundation should stay lightweight until the protocol and trust model are stable.

## 1) MVP definition

- What the MVP includes
  - Windows desktop client
  - Android mobile client
  - Local network device discovery on the same Wi-Fi/LAN
  - Secure device pairing using QR or short numeric code
  - Real-time online/offline presence while the app is open
  - Direct photo/file transfer over the local network
  - Basic trusted-device management (list, rename, remove)
- What is explicitly out of scope
  - Internet relay or transfers outside the local network
  - Full account system or cloud identity
  - Push notification sync
  - Remote shell/control features
  - Multi-user sharing flows
  - End-to-end polished UI and background-service edge cases

## 2) Recommended stack

- Desktop app
  - Tauri + React + TypeScript
- Mobile app
  - React Native + TypeScript, Android first
- Networking layer / protocol
  - UDP multicast for discovery
  - WebSocket over TCP for control, presence, and transfer coordination
  - HTTP streaming on the local network for actual file payloads
- Local storage
  - SQLite on both clients for trusted devices, session metadata, and transfer history
- Shared code strategy
  - Shared TypeScript packages for protocol contracts, device/domain models, and application service interfaces
  - Platform-specific adapters per app for discovery, sockets, file system, camera/gallery, and OS permissions
- Packaging / dev workflow
  - npm workspaces + TypeScript project references
  - Tauri packaging for Windows
  - React Native Android build via Expo prebuild or bare workflow once native networking adapters are added

Why this stack is the best tradeoff for this project:

- One language across both clients and shared modules keeps the MVP approachable.
- The architecture stays modular because the protocol and service contracts are shared, while platform-specific networking remains isolated.
- Tauri keeps the Windows app lightweight and extensible.
- Android-first React Native is fast enough for iteration while still allowing native escape hatches for mDNS/UDP or file APIs later.
- This setup teaches real protocol design and trust modeling now without forcing a Rust/native-core rewrite before you have validated the product.

## 3) High-level architecture

- desktop client
  - UI shell for trusted devices, presence, and transfer actions
  - Hosts local control server and file transfer endpoint
  - Implements desktop-specific networking and file-system adapters
- mobile client
  - UI shell for pairing, send/receive actions, and trusted device list
  - Hosts local control server and file transfer endpoint when active
  - Implements Android-specific permissions, media picker, and network adapters
- local networking/discovery layer
  - Broadcasts device availability over UDP multicast
  - Listens for peers advertising protocol version, control port, and basic metadata
- transfer/session layer
  - Uses a persistent WebSocket control channel for session negotiation and presence heartbeats
  - Uses HTTP streaming for file payload transfer once both sides agree on a session
- pairing/security layer
  - Exchanges public keys through a short-lived pairing session
  - Stores trusted devices locally after user approval
  - Pins device identity for all future connections
- storage/settings layer
  - Persists trusted devices, local device identity, app settings, and transfer history in SQLite

Simple text architecture diagram:

```text
+--------------------+             UDP multicast              +--------------------+
|   Windows client   | <-----------------------------------> |   Android client   |
|                    |                                       |                    |
| React/Tauri shell  |                                       | RN Android shell   |
| Local WS control   | <--------- control channel ---------> | Local WS control   |
| Local HTTP sender  | <---------- file transfer ----------> | Local HTTP sender  |
| SQLite trust store |                                       | SQLite trust store |
+---------+----------+                                       +----------+---------+
          |                                                                |
          +---------------- shared protocol + core contracts ---------------+
```

## 4) Communication model

- how devices discover each other
  - Each client periodically announces itself on the local network with UDP multicast.
  - The announce packet includes device ID, human-readable name, protocol version, control port, and a short capability list.
- how pairing works
  - Device A starts pairing and shows a QR code or short numeric code.
  - Device B scans/enters it, then opens a direct control connection.
  - Both devices exchange public keys, verify the pairing secret, and require an explicit local accept action.
  - After success, both store each other as trusted.
- how presence is updated
  - Presence is optimistic and local-network based.
  - Devices broadcast discovery beacons and also send WebSocket heartbeats while connected.
  - If heartbeats stop and discovery expires, the device becomes offline.
- how transfers are initiated
  - Sender creates a transfer offer on the control channel with metadata: file name, size, MIME type, checksum placeholder, and transfer ID.
  - Receiver accepts or rejects.
  - On accept, the receiver exposes or confirms an HTTP endpoint and the sender streams the file directly.
- how transfer progress/status is handled
  - Sender emits chunk/progress updates on the control channel.
  - Receiver reports receive-side progress and final status.
  - Both sides persist a local transfer record for retry/error visibility.
- what protocol style to use
  - UDP multicast for discovery
  - WebSocket for control-plane messaging
  - HTTP streaming for file transport

This is practical for an MVP because each concern stays simple:

- discovery is connectionless
- presence rides the control channel
- transfers use a familiar streamable protocol
- debugging is straightforward with readable JSON control messages

## 5) Security model for MVP

- trusted devices
  - Every device has a long-lived device identity and public/private keypair.
  - Only previously paired devices can open authenticated control sessions.
- pairing secret / QR / code flow
  - Pairing starts with a short-lived secret encoded in a QR code or short numeric code.
  - The secret authorizes exactly one pairing window and prevents silent trust enrollment from another local device.
- basic encryption/authentication approach
  - Use device public keys for identity.
  - Use a pairing-time shared secret plus key exchange to authenticate the first trust handshake.
  - Use signed session setup and encrypted transport for trusted control sessions.
  - File transfers should use authenticated session tokens bound to the trusted device and transfer ID.
- what is secure enough for local MVP
  - Trusted-device pinning
  - Explicit pairing approval on both devices
  - Encrypted/authenticated control channel using audited crypto libraries
  - Short-lived transfer tokens instead of open unauthenticated file endpoints
- what to postpone until later
  - Remote relay security
  - Cross-network NAT traversal
  - Key rotation UX
  - Multi-device revocation sync
  - Background hardening for suspended mobile states

## 6) Monorepo / folder structure

```text
.
├─ apps/
│  ├─ desktop/
│  │  ├─ package.json
│  │  ├─ tsconfig.json
│  │  └─ src/
│  │     └─ index.ts
│  └─ mobile/
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ src/
│        └─ index.ts
├─ packages/
│  └─ device-bridge-core/
│     ├─ package.json
│     ├─ tsconfig.json
│     └─ src/
│        ├─ index.ts
│        ├─ models.ts
│        ├─ protocol.ts
│        └─ services.ts
├─ .gitignore
├─ package.json
├─ tsconfig.base.json
└─ tsconfig.json
```

## 7) Core modules to create first

- `packages/device-bridge-core/src/models.ts`
  - Shared device, trust, presence, and transfer types
- `packages/device-bridge-core/src/protocol.ts`
  - Control-plane message contracts and protocol constants
- `packages/device-bridge-core/src/services.ts`
  - App-facing service interfaces for discovery, pairing, presence, transfer, and storage
- `packages/device-bridge-core/src/index.ts`
  - Single export surface for shared contracts
- `apps/desktop/src/index.ts`
  - Desktop app composition root and TODO markers for Tauri wiring
- `apps/mobile/src/index.ts`
  - Mobile app composition root and TODO markers for Android/RN wiring

## 8) Delivery plan

- Phase 1: foundation
  - Create the monorepo, shared protocol/domain contracts, and stub application shells.
  - Outcome: a clean codebase where both clients depend on the same language and message model.
- Phase 2: discovery + pairing
  - Add UDP discovery, a local pairing flow, and trusted-device persistence.
  - Outcome: the phone and PC can find each other and become trusted peers.
- Phase 3: presence
  - Add control-channel connection management and online/offline state updates.
  - Outcome: each client can show whether a trusted peer is currently reachable on the LAN.
- Phase 4: file transfer
  - Add transfer offers, accept/reject flows, streaming, and progress tracking.
  - Outcome: photos/files move directly over the LAN with visible status.
- Phase 5: basic device management
  - Add trusted-device list, rename/remove actions, and last-seen metadata.
  - Outcome: the MVP is usable day to day without digging into debug state.

## 9) Risks / hard parts

- Local network discovery can behave differently across routers, subnets, and Android device states.
- React Native may need native adapters or prebuild configuration for UDP/mDNS and background behavior.
- Pairing must feel simple while still preventing accidental or malicious trust enrollment.
- Presence can become noisy or stale if discovery and heartbeat expiration rules are not tuned carefully.
- Large file transfers need resume/error handling later, but the MVP should still avoid corrupt or half-finished states.
- Windows firewall and Android permissions will cause real-world friction even if the code is correct.

## 10) What NOT to build yet

- Internet relay
- NAT traversal
- Multi-user identity/accounts
- Notification mirroring
- Remote command execution
- Rich transfer history analytics
- Background sync daemons
- Resume-from-anywhere transfer logic
- iOS support
- Fancy UI polish before the protocol is proven

## Current foundation in this repo

This first pass intentionally sets up:

- the monorepo layout
- shared domain/protocol/service contracts
- desktop and mobile composition stubs
- TODO markers for the real networking, storage, and UI implementations

The actual Tauri shell, React Native app shell, discovery sockets, pairing crypto, and file transfer runtime are intentionally deferred until the contracts above are stable.
