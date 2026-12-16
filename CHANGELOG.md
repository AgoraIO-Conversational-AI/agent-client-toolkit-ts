# Changelog

All notable changes to this project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/).
Migration notes for each release should link to the matching section in [MIGRATION.md](./MIGRATION.md).

## [Unreleased]

### Fixed

- Emitted ASR performance metrics through `AGENT_METRICS` instead of discarding the `asr`
  module as unknown.

### Deprecated

- Deprecated `AGENT_STATE_CHANGED` for direct SDK integrations. Use the
  independent `AGENT_LISTENING_CHANGED`, `AGENT_THINKING_CHANGED`, and
  `AGENT_SPEAKING_CHANGED` events when multiple activity flags are needed.
  `AGENT_STATE_CHANGED` remains supported and emitted; React `agentState` APIs
  remain the aggregate compatibility surface.

## [v2.11.1]

### Fixed

- Emit image receipts for `turn_id: 0` and recognize images when
  `resource_type` is inside the `message.info` payload's `message` JSON (TEN-9609).

### Upgrade notes

- Migration guide: see [MIGRATION.md#2110---2111](./MIGRATION.md#2110---2111).

## [v2.11.0] - 2026-11-24

### Fixed

- Word render mode no longer drops a word whose `start_ms` equals an already
  kept word with different text, such as a zero-duration word rounded by
  Cartesia TTS. Duplicates are now identified by word text plus `start_ms`.
  Words inside one message are no longer deduplicated against each other, and
  interrupt marks are kept when later messages for the same turn arrive.
- Demo applications enable `ENABLE_AUDIO_PTS` before creating the RTC client
  so word-level subtitles receive playback timestamps.

### Changed

- Require `agora-rtc-sdk-ng>=4.24.0` and default the Playground to WORD render mode.
- Read Playground Agent text and TTS selection from environment configuration.
- Bumped the core and React npm packages to `2.11.0`.

### Added

- Optional Cartesia BYOK TTS in the local Playground backend, alongside MiniMax.
- Custom Agent API base URL and service namespace configuration, plus redacted
  SDK request, response, and upstream error diagnostics.

### Upgrade notes

- Migration guide: see [MIGRATION.md#2100---2110](./MIGRATION.md#2100---2110).

## [v2.10.0] - 2026-08-13

### Added

- Added RTM-backed `speak(agentUserId, message)` for direct agent TTS with interrupt, append, and ignore priorities.
- Added RTM-backed `think(agentUserId, message)` with independent listening, thinking, and speaking actions, including append behavior and optional metadata.
- Added matching React hook/context controls.
- Migrated the full local Web validation app and its FastAPI Agent server into
  `apps/playground`, including Message API controls for all Speak priorities
  and Think state actions.

### Changed

- Reused the existing `ChatMessagePriority` enum for direct speech requests.
- Bumped the core and React npm packages to `2.10.0`.

### Upgrade notes

- Migration guide: see [MIGRATION.md#291---2100](./MIGRATION.md#291---2100).

## [v2.9.1] - 2026-07-20

### Fixed

- Restored the `ConversationalAIAPI` export and standardized RTM config on top-level `rtmEngine`.
- Fixed WORD-to-TEXT fallback to preserve rendered history and discard pending WORD data.

### Changed

- Bumped the core and React npm packages to `2.9.1`.

### Upgrade notes

- Migration guide: see [MIGRATION.md#290---291](./MIGRATION.md#290---291).

## [v2.9.0] - 2026-07-10

Stable release for the 2.9.0 ConvoAI API line.

### agora-agent-client-toolkit

#### Added

- Added manual turn control APIs: `manualSOS(agentUserId, requestId?)` and `manualEOS(agentUserId, requestId?)`.
- Added server result event types for `user.manual_sos.result`, `user.manual_eos.result`, and `assistant.manual_eos.result`.
- Added turn-finished latency event support through `AGENT_TURN_FINISHED`.

#### Changed

- Version aligned with the 2.9.0 ConvoAI API release line.

#### Upgrade notes

- Upgrade guide: see [MIGRATION.md#12x---290](./MIGRATION.md#12x---290) for `1.2.x -> 2.9.0`.
- RTM is required for `sendText`, `sendImage`, `interrupt`, `manualSOS`, and `manualEOS`.
- `manualSOS()` and `manualEOS()` resolve when RTM publish succeeds. Server validation arrives later through the manual turn result events.
- Applications should register event handlers and subscribe to the channel before starting the agent.

### agora-agent-client-toolkit-react

#### Added

- Added React hook/context accessors for `manualSOS(...)` and `manualEOS(...)`.

#### Changed

- Version aligned with `agora-agent-client-toolkit`.

## [v2.9.0-rc.1] - 2026-07-10

First release candidate for the 2.9.0 ConvoAI API line.

## [v1.2.0] — 2026-04-06

### agora-agent-client-toolkit

#### Changed

- TypeScript public config contracts now use toolkit-owned structural interfaces: `RTCEngine` and `RTMEngine`
- `AgoraVoiceAI.init()` now accepts compatible RTC/RTM client objects without requiring `as unknown as` casts in strict package-manager layouts
- Public type surface no longer depends on `agora-rtm` event/class types (`RTMClient`, `RTMEvents`) for config and transcript event payload typing
- Tightened RTC structural typing with transcript-focused helper interfaces (`RTCStreamMessageLike`, `RTCDataStreamParamsLike`) and stricter `RTCEngine.on/off` overloads for `'stream-message'` and `'audio-pts'`
- Added development-time engine-shape validation in `AgoraVoiceAI.init()` with actionable error messages when required RTC/RTM methods are missing
- Improved public API discoverability with expanded JSDoc for `AgoraVoiceAIConfig`, `renderMode`, React hooks, and `TranscriptHelperItem<T>` generic typing

#### Added

- Interop type-check fixture: `packages/conversational-ai/__typetests__/interop.ts` with `typecheck:interop` script
- Coverage command surface (`test:coverage`) for root, core, and React packages
- CI coverage summary output in GitHub Actions step summary
- Additional lifecycle tests for invalid RTC/RTM engine inputs and React hook test coverage expansion

#### Upgrade notes

- Quick guide: see [MIGRATION.md#11x---120](./MIGRATION.md#11x---120) for `1.1.x -> 1.2.0`.
- `AgoraVoiceAIConfig.rtcEngine` and `RTMConfig.rtmEngine` now use structural contracts (`RTCEngine`, `RTMEngine`) instead of peer SDK class/interface types.
- Existing real Agora RTC/RTM clients continue to work without code changes.
- If your app previously used casts (for example `as unknown as`), they are now redundant and can be removed.
- If you authored custom wrappers, ensure they implement the required methods:
  - RTC: `on`, `off`
  - RTM: `publish`, `addEventListener`, `removeEventListener`
- Runtime checks now fail fast in development when required engine methods are missing; align custom test doubles with the structural contracts.
- Coverage policy now explicitly aligns with the configured Vitest thresholds in `CONTRIBUTING.md`.

### agora-agent-client-toolkit-react

#### Changed

- Removed internal `rtcEngine` cast workaround when passing `useRTCClient()` into `AgoraVoiceAI.init()`

## [v1.1.0] — 2026-03-17

### agora-agent-client-toolkit

#### Fixed

- `ChunkedMessageAssembler`: explicitly reject `rawPartIdx < 1` before normalization — a zero value from the wire (invalid for 1-based format) previously passed through silently as chunk index 0, causing incorrect message assembly
- `ChunkedMessageAssembler`: simplified `part_idx` normalization to `rawPartIdx - 1` now that the `< 1` guard makes the conditional expression redundant
- `CovSubRenderController`: fix uid resolution in `handleTextMessage` and `_handleTranscriptChunk` — uid is now determined by `message.object === MessageType.USER_TRANSCRIPTION` rather than `stream_id` presence, preventing agent transcriptions from being attributed to the wrong uid
- `SubRenderPTS.setPts()`: allow PTS to reset to `0` on stream restart — previous `pts !== 0` guard blocked this, causing word rendering to freeze after reconnection

### agora-agent-client-toolkit-react

#### Fixed

- `context.ts`: updated context exports to correctly reflect renamed core package imports

### Docs

- `README.md`: updated install instructions to use `pnpm add` and removed pre-release note
- `AGENT.md`: added full test file inventory for core and React packages with commands for both
- `CLAUDE.md`: added Test section with commands, added `AGENT_ERROR` vs `MESSAGE_ERROR` routing table
- `CHANGELOG.md`: retroactively corrected v0.1.0 → v1.0.0 for initial release

---

## [v1.0.0] — 2026-03-11

Initial public release.

### agora-agent-client-toolkit

- `AgoraVoiceAI` singleton with async `init()`
- Event system: `TRANSCRIPT_UPDATED`, `AGENT_STATE_CHANGED`, `AGENT_ERROR`, `AGENT_METRICS`, `AGENT_INTERRUPTED`, `MESSAGE_ERROR`, `MESSAGE_RECEIPT_UPDATED`, `MESSAGE_SAL_STATUS`, `DEBUG_LOG`
- RTC-only mode — RTM is optional; methods requiring RTM (`sendText`, `sendImage`, `interrupt`) throw `RTMRequiredError`
- `CovSubRenderController` with TEXT, WORD, and AUTO rendering modes
- `ChunkedMessageAssembler` for stream message reassembly with input validation and cache size limits
- Structured error classes: `ConversationalAIError`, `NotInitializedError`, `RTMRequiredError`
- Optional Agora metrics via `enableAgoraMetrics: true` (requires `@agora-js/report`)
- Zero required runtime dependencies

### agora-agent-client-toolkit-react

- `useConversationalAI` — flagship lifecycle hook (init, subscribe, destroy)
- `useTranscript` — standalone transcript observer
- `useAgentState` — standalone agent state observer
- `useAgentError` — standalone error observer (AGENT_ERROR + MESSAGE_ERROR)
- `useAgentMetrics` — standalone metrics observer
