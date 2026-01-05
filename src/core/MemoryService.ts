import * as fs from 'fs';
import * as path from 'path';

export interface ChatMessage {
    role: 'user' | 'assistant' | 'system';
    content: string;
}

export class MemoryService {
    private historyPath: string;
    private maxHistory: number = 20;

    constructor() {
        const memoryDir = path.join(process.cwd(), 'memory', 'persistent');
        if (!fs.existsSync(memoryDir)) {
            fs.mkdirSync(memoryDir, { recursive: true });
        }
        this.historyPath = path.join(memoryDir, 'chat_history.json');
    }

    /**
     * Load chat history from disk
     */
    public loadHistory(): ChatMessage[] {
        try {
            if (fs.existsSync(this.historyPath)) {
                const data = fs.readFileSync(this.historyPath, 'utf8');
                return JSON.parse(data);
            }
        } catch (error) {
            console.error('[MemoryService] Failed to load history:', error);
        }
        return [];
    }

    /**
     * Save message to persistent history
     */
    public async addMessage(role: 'user' | 'assistant', content: string): Promise<void> {
        const history = this.loadHistory();
        history.push({ role, content });

        // Keep only last N messages
        if (history.length > this.maxHistory) {
            history.shift();
        }

        try {
            fs.writeFileSync(this.historyPath, JSON.stringify(history, null, 2));
        } catch (error) {
            console.error('[MemoryService] Failed to save history:', error);
        }
    }

    /**
     * Clear local history
     */
    public clear(): void {
        if (fs.existsSync(this.historyPath)) {
            fs.unlinkSync(this.historyPath);
        }
    }
}
