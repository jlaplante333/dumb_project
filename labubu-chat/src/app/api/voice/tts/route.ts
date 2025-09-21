import { NextRequest, NextResponse } from 'next/server';

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json();

    if (!text) {
      return NextResponse.json(
        { error: 'Text is required' },
        { status: 400 }
      );
    }

    // Try VAPI_PUBLIC_KEY first, then fallback to VAPI_PRIVATE_KEY
    const vapiPublicKey = process.env.VAPI_PUBLIC_KEY;
    const vapiPrivateKey = process.env.VAPI_PRIVATE_KEY;
    const vapiApiKey = vapiPublicKey || vapiPrivateKey;

    if (!vapiApiKey) {
      return NextResponse.json(
        { error: 'Vapi API key not configured' },
        { status: 500 }
      );
    }

    console.log(`Using Vapi ${vapiPublicKey ? 'PUBLIC' : 'PRIVATE'} key`);

    // Try Vapi's TTS endpoint directly with different baby/cute voice options
    const voiceOptions = [
      { provider: 'vapi', voiceId: 'lily' }, // Vapi's bubbly, cheerful voice
      { provider: 'openai', voiceId: 'nova' }, // Cute, higher-pitched voice
      { provider: 'openai', voiceId: 'allie' }, // Another cute voice
      { provider: 'openai', voiceId: 'shimmer' }, // Soft, gentle voice
      { provider: 'elevenlabs', voiceId: 'rachel' }, // Clear female voice
    ];

    for (const voice of voiceOptions) {
      try {
        console.log(`Trying Vapi voice: ${voice.provider}/${voice.voiceId}`);
        const response = await fetch('https://api.vapi.ai/tts', {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${vapiApiKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            text: text,
            voice: voice
          }),
        });

        if (response.ok) {
          const audioBuffer = await response.arrayBuffer();
          const base64Audio = Buffer.from(audioBuffer).toString('base64');
          const dataUrl = `data:audio/mpeg;base64,${base64Audio}`;

          console.log(`Vapi TTS generated successfully with ${voice.provider}/${voice.voiceId} voice`);
          
          return NextResponse.json(
            { 
              url: dataUrl, 
              voice: `Vapi ${voice.provider}/${voice.voiceId} (Anime Character Voice)`,
              provider: 'vapi',
              success: true
            },
            {
              headers: {
                'Cache-Control': 'no-store',
              },
            }
          );
        } else {
          const errorText = await response.text();
          console.error(`Vapi TTS API error for ${voice.provider}/${voice.voiceId}:`, errorText);
        }
      } catch (voiceError) {
        console.error(`Failed to try ${voice.provider}/${voice.voiceId}:`, voiceError);
      }
    }

    // If all Vapi voices failed, fall back to browser synthesis
    console.error('All Vapi TTS attempts failed, falling back to browser synthesis');
      
      // Fallback to browser speech synthesis with cute anime voice settings
      const utterance = {
        text: text,
        rate: 0.8, // Slightly faster for more energetic anime voice
        pitch: 1.8, // Even higher pitch for more anime-like voice
        volume: 1,
        voice: 'lily' // Target Lily voice first
      };

    // Return fallback configuration
    return NextResponse.json(
      { 
        utterance: utterance,
        voice: 'Browser Speech Synthesis (Lily Anime Voice)',
        provider: 'browser',
        success: true,
        fallback: true
      },
      {
        headers: {
          'Cache-Control': 'no-store',
        },
      }
    );
  } catch (error) {
    console.error('TTS generation failed:', error);
    return NextResponse.json(
      { error: 'Failed to generate speech' },
      { status: 500 }
    );
  }
}
