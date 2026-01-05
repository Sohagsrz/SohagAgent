import axios from 'axios';
import * as fs from 'fs';
import * as path from 'path';

export class TTSService {
    private baseURL: string = 'http://localhost:8020';

    /**
     * Synthesize speech using local Coqui TTS server
     * @param text The text to speak
     * @returns Path to the generated audio file
     */
    async synthesize(text: string, language: string = "en", emotion: string = "Neutral"): Promise<string> {
        try {
            const outputPath = path.join('/tmp', `tts_${Date.now()}.wav`);

            // Note: Coqui TTS server API might vary based on how it's launched.
            // Typical XTTS-v2 API usage:
            const response = await axios.post(`${this.baseURL}/tts_to_audio`, {
                text: text,
                language: language,
                emotion: emotion,
                // You can specify a speaker_wav for cloning here
                // speaker_wav: "path/to/reference.wav" 
            }, {
                responseType: 'arraybuffer'
            });

            fs.writeFileSync(outputPath, Buffer.from(response.data));
            return outputPath;
        } catch (error) {
            console.error('[TTSService] Synthesis failed:', error);
            throw new Error('TTS_SERVER_OFFLINE');
        }
    }

    async isServerOnline(): Promise<boolean> {
        try {
            await axios.get(`${this.baseURL}/`);
            return true;
        } catch {
            return false;
        }
    }
}
