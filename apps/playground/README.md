# Conversational AI Playground

Full-stack validation app for `agora-agent-client-toolkit`. The React frontend
exercises the browser SDK while a local FastAPI server generates the unified
user token and starts or stops the Agora Agent session.

The playground covers transcript rendering, independent Agent activity,
latency metrics, text and image chat, direct Speak, Think instructions,
interrupt, and manual SOS/EOS.

## Architecture

```text
server/.env.local
  AGORA_APP_ID
  AGORA_APP_CERTIFICATE
  AGENT_TTS_VENDOR
  CARTESIA_API_KEY (Cartesia only)
        -> FastAPI + agora-agents
        -> unified RTC/RTM user token and Agent lifecycle

React frontend
        -> RTC audio
        -> RTM message APIs
        -> agora-agent-client-toolkit
```

The App Certificate and Agent credentials stay in the local server. They are
never sent to the browser. The server uses `agora-agents>=2.14.0` with Agora
Ares STT, managed OpenAI `gpt-4o-mini`, and managed MiniMax TTS by default.
To validate Cartesia BYOK, set `AGENT_TTS_VENDOR=cartesia` and
`CARTESIA_API_KEY` in `server/.env.local`.

## Configure

From `apps/playground`:

```bash
agora project env write server/.env.local
```

Alternatively, create the file manually and set the required Agora project
credentials:

```bash
cp server/.env.example server/.env.local
# Set AGORA_APP_ID and AGORA_APP_CERTIFICATE in server/.env.local.
```

Keep the Agent configuration from the template, including `AGENT_TTS_VENDOR`,
`AGENT_PROMPT`, `AGENT_GREETING`, and `AGENT_FAILURE_MESSAGE`. Values are read
from env without built-in defaults. The template also includes `PORT`.
Keep `PORT=8002` unless the proxy in `vite.config.ts` is changed too.

## Run

```bash
pnpm dev
```

When the Python virtual environment is missing, this command creates it and
installs the server dependencies automatically. It does not create or populate
`server/.env.local`; missing or placeholder credentials produce setup
instructions and stop startup.

Open `http://127.0.0.1:3000`. The FastAPI server listens on
`http://127.0.0.1:8002`.

To start only the FastAPI backend, follow the commands in
[server/README.md](./server/README.md#run-the-backend-only).

The startup flow is:

1. `GET /get_config` returns the App ID, unified RTC/RTM token, channel, user
   UID, and Agent UID.
2. The browser joins RTC, logs in to RTM, and subscribes the Toolkit to the RTM
   message channel.
3. `POST /startAgent` starts the Agent session.
4. `POST /stopAgent` stops the tracked session, with stateless SDK fallback.

## Message API Coverage

- Text chat: interrupt, append, and ignore priorities
- Image chat: image URL and generated message UUID
- Speak: interrupt (default), append, and ignore priorities, plus
  `interruptable`
- Think: every listening, thinking, and speaking action, plus `interruptable`
  and optional metadata
- Agent interrupt and manual SOS/EOS controls

## Verify

```bash
pnpm test
pnpm build
```

Frontend API tests mock the FastAPI boundary. Server tests mock the Agent SDK
session boundary and do not call Agora cloud services. A real voice round trip
still requires valid Agora credentials and browser microphone permission.

## Image receipt check

Start an Agent, then select **Controls → Image**. Paste a public image URL or
choose a local JPEG, PNG, or WebP file, and click **Send**. The event log reports
RTM submission with the image UUID. After the Agent processes the image, check
that the receipt has the same UUID, `moduleType: "context"`, and
`messageType: "image"`. An image sent before the first user turn can have
`turnId: 0`.
