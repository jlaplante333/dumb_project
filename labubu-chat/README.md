# Labubu Chat (Safe Sim)

A polished web chat app featuring Labubu, a cute side-character that speaks with a creature voice and lip-syncs. The app simulates comedic flows with UI feedback and mock outputs - no real scraping or messaging is performed.

## Features

- 🎭 **Animated Labubu Avatar**: Cute character with lip-sync animation driven by audio analysis
- 🎤 **Voice Integration**: ElevenLabs TTS for Labubu's creature voice
- 💬 **Interactive Chat Flow**: Three-phase conversation with confirmation modals
- 📊 **Actions Panel**: Real-time task execution logging with timestamps
- 🛡️ **Safe Simulation Mode**: All actions are simulated - no real external API calls
- ♿ **Accessibility**: Keyboard shortcuts, screen reader support, and ARIA labels

## Architecture

- **Frontend**: Next.js 14 (App Router) + TypeScript + Tailwind CSS + Framer Motion
- **Voice**: ElevenLabs TTS + WebAudio API for lip-sync analysis
- **State Management**: Custom finite state machine for chat flow
- **Animation**: Framer Motion for smooth UI transitions

## Setup

### 1. Install Dependencies

```bash
pnpm install
```

### 2. Environment Configuration

Copy `.env.local.example` to `.env.local` and fill in your API keys:

```bash
cp .env.local.example .env.local
```

Required environment variables:
- `ELEVENLABS_API_KEY`: Your ElevenLabs API key
- `ELEVENLABS_VOICE_ID`: Voice ID for Labubu (optional, defaults to a cute voice)
- `VAPI_PUBLIC_KEY`: Vapi public key (for future real-time features)
- `VAPI_PRIVATE_KEY`: Vapi private key (for future real-time features)

### 3. Run Development Server

```bash
pnpm dev
```

Open [http://localhost:3000](http://localhost:3000) to see the app.

## Usage

### Chat Flow

1. **First Message**: Labubu responds with LinkedIn scraping simulation
   - Confirmation modal appears
   - If confirmed: Simulates LinkedIn dating match task
   - If declined: Shows "Simulation only" message

2. **Second Message**: Labubu responds with pizza ordering simulation
   - Confirmation modal appears
   - If confirmed: Shows pizza order task with Manus link preview
   - Displays screenshot gallery and "View Cart" button

3. **Third Message**: Labubu responds with X posts collection simulation
   - Confirmation modal appears
   - If confirmed: Simulates fetching X posts for mom

### Keyboard Shortcuts

- `Enter`: Send message
- `Cmd/Ctrl + K`: Focus input field
- `M`: Toggle microphone (future feature)

### Safety Features

- **Live Mode Toggle**: Currently disabled - all actions are simulated
- **Confirmation Required**: Every action requires explicit user confirmation
- **Stop/Cancel Commands**: Type "stop" or "cancel" to halt any pending tasks
- **No Real API Calls**: All external actions are mocked

## Project Structure

```
src/
├── app/
│   ├── api/
│   │   ├── voice/tts/          # ElevenLabs TTS integration
│   │   └── mock/               # Mock API endpoints
│   │       ├── order/         # Pizza order simulation
│   │       └── thagent/       # X posts simulation
│   └── page.tsx               # Main chat interface
├── components/
│   ├── Chat.tsx               # Chat messages and input
│   ├── LabubuAvatar.tsx       # Animated Labubu character
│   ├── ActionsPanel.tsx       # Task execution log
│   └── ConfirmModal.tsx       # Action confirmation dialog
└── lib/
    ├── flow.ts                # Finite state machine
    └── voice.ts               # Voice and audio analysis
```

## API Endpoints

### `/api/voice/tts`
- **Method**: POST
- **Body**: `{ text: string }`
- **Response**: `{ url: string }` (base64 data URL)
- **Purpose**: Generate speech using ElevenLabs

### `/api/mock/order`
- **Method**: GET
- **Response**: Pizza order simulation data with Manus link
- **Purpose**: Mock pizza ordering flow

### `/api/mock/thagent`
- **Method**: GET
- **Response**: Mock X posts collection data
- **Purpose**: Mock social media content fetching

## Adding Real Integrations

To enable real API integrations (behind Live Mode):

1. **Enable Live Mode**: Uncomment the Live Mode toggle in the UI
2. **Replace Mock Endpoints**: Update API routes to call real services
3. **Add Confirmation Guards**: Ensure all external actions require confirmation
4. **Implement Error Handling**: Add proper error handling for real API calls

### Example: Real WhatsApp Integration

```typescript
// In /api/real/whatsapp/route.ts
export async function POST(req: NextRequest) {
  if (!process.env.LIVE_MODE_ENABLED) {
    return NextResponse.json({ error: 'Live mode disabled' }, { status: 403 });
  }
  
  // Real WhatsApp API integration
  const response = await fetch('https://api.whatsapp.com/send', {
    method: 'POST',
    headers: { 'Authorization': `Bearer ${process.env.WHATSAPP_TOKEN}` },
    body: JSON.stringify(req.body)
  });
  
  return NextResponse.json(await response.json());
}
```

## Development

### Running Tests

```bash
pnpm test
```

### Building for Production

```bash
pnpm build
pnpm start
```

### Linting

```bash
pnpm lint
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.

## Acknowledgments

- ElevenLabs for voice synthesis
- Framer Motion for animations
- Next.js team for the excellent framework
- The Labubu character concept