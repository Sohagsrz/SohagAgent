import axios from 'axios';

export class LLMService {
    private baseURL: string = 'http://localhost:4141/v1';

    async getCompletion(messages: any[], model: string = 'gpt-4o'): Promise<string> {
        try {
            const response = await axios.post(`${this.baseURL}/chat/completions`, {
                model: model,
                messages: messages,
                stream: false
            });

            return response.data.choices[0].message.content;
        } catch (error) {
            console.error('[LLMService] Error fetching completion:', error);
            throw new Error('Failed to get LLM completion');
        }
    }

    async listModels(): Promise<string[]> {
        try {
            const response = await axios.get(`${this.baseURL}/models`);
            return response.data.data.map((m: any) => m.id);
        } catch (error) {
            console.error('[LLMService] Error listing models:', error);
            return [];
        }
    }
}
