# TaskIAP PCC LAN room

A dependency-free Node.js prototype for the fictional Harbour Island planning exercise. It is separate from the browser-only demo. Two independent clients can connect to a single host and see proposals and facilitator decisions over Server-Sent Events (SSE). **Staging Area 5 east gate remains on HOLD** regardless of the selected decision.

## Run it

1. With Node.js 18 or later, run `node host.cjs` from this folder for a local-only demo at `http://127.0.0.1:8787`.
2. For a trusted LAN exercise, explicitly run `HOST=0.0.0.0 node host.cjs`. Use the host computer's LAN address and port (default 8787). Other devices need to be on the same network; guest Wi-Fi may isolate clients. Do not forward the port or expose it to the internet.
3. Open the printed PCC display path on the host screen. It shows a big room code and the shared board. On a phone or tablet, open the host's base address, enter that code, and choose a participant role.
4. Submit a proposal from a participant device. It should appear on the PCC screen. For a fictional facilitator decision, open the controls on the PCC display and enter the separate token printed in the terminal. Do not show or share that token. A decision only parks a proposal or carries it forward for review. It cannot release the hold.
5. Stop the process when finished. The room is reset when the server restarts.

## Limits

Trusted local demo only. Plain HTTP; no accounts, TLS, durable storage, per-person authorization, or audit trail. The room code grants read and proposal access, not facilitator authority, and is not intended as a security boundary. Use no production or personal data. This is not an authorization system. No deployment is included.

## Verification

Two separate loopback HTTP SSE clients received the same initial board, participant proposal and facilitator result. An incorrect facilitator token was rejected, the token was absent from the returned page and state, and the hold remained unchanged. To verify on hardware, repeat with a phone on the same LAN and a PCC display on the host computer.
