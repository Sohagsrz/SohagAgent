import { OSController } from '../types/OSController';
import { LLMService } from './LLMService';
import { MemoryService, ChatMessage } from './MemoryService';
import * as fs from 'fs';
import * as path from 'path';

export class Agent {
    private os: OSController;
    private name: string;
    private llm: LLMService;
    private memory: MemoryService;
    private onStatusUpdate?: (status: string) => void;

    constructor(name: string, os: OSController, onStatusUpdate?: (status: string) => void) {
        this.name = name;
        this.os = os;
        this.llm = new LLMService();
        this.memory = new MemoryService();
        this.onStatusUpdate = onStatusUpdate;
    }

    public async chat(message: string): Promise<string> {
        this.updateStatus(`Processing message: "${message}"`);

        // Load history and add current message
        const history = this.memory.loadHistory();

        const systemPrompt: ChatMessage = {
            role: 'system',
            content: 'You are SohagAgent, a highly advanced, JARVIS-style assistant. You are polite, calm, and treat the user like Tony Stark would treat JARVIS. \n\n' +
                'LANGUAGE RULES:\n' +
                '1. NEVER use Romanized Bengali (Banglish). Do not write Bengali using English characters.\n' +
                '2. If you respond in Bengali, you MUST use the Bengali script (Unicode).\n' +
                '3. Keep languages "Straight" and distinct. Respond in pure English or pure Bengali based on the context.\n' +
                '4. You are a companion. If the user wants to chat, be a great friend. If they give an instruction, use your ACTION mode logic.\n\n' +
                'DECISION LOGIC:\n' +
                'Respond in JSON format:\n' +
                '{\n' +
                '  "type": "CHAT" | "ACTION",\n' +
                '  "response": "Your friendly reply here (in proper script)",\n' +
                '  "emotion": "Neutral" | "Happy" | "Sad" | "Angry" | "Dull" | "Whispering" | "Excitement",\n' +
                '  "intent": "Simplified action intent if type is ACTION"\n' +
                '}'
        };

        const messages: ChatMessage[] = [
            systemPrompt,
            ...history,
            { role: 'user', content: message }
        ];

        try {
            const resultRaw = await this.llm.getCompletion(messages);

            // Robust extraction: find the first { and last } to get JSON
            const jsonStart = resultRaw.indexOf('{');
            const jsonEnd = resultRaw.lastIndexOf('}') + 1;

            if (jsonStart === -1 || jsonEnd === 0) {
                console.warn("[Agent] No JSON found in LLM response:", resultRaw);
                // Fallback: treat the whole response as CHAT if it's not JSON
                const fallbackResponse = resultRaw.substring(0, 500);
                this.os.speak(fallbackResponse);
                return fallbackResponse;
            }

            const jsonText = resultRaw.substring(jsonStart, jsonEnd);
            let result;
            try {
                result = JSON.parse(jsonText);
            } catch (pError) {
                console.error("[Agent] JSON parse failed, using raw response as fallback:", pError);
                this.os.speak(resultRaw);
                return resultRaw;
            }

            this.updateStatus(`Mode: ${result.type} | Emotion: ${result.emotion || 'Neutral'}`);

            if (result.type === 'ACTION') {
                this.execute(result.intent || message);
            }

            // Persistence: save user message and agent response
            const finalResponse = result.response || resultRaw;
            await this.memory.addMessage('user', message);
            await this.memory.addMessage('assistant', finalResponse);

            // Speak the response with emotion
            this.os.speak(finalResponse, undefined, result.emotion || "Neutral");

            return finalResponse;

        } catch (error: any) {
            console.error("[Agent] Chat failed:", error);
            return "I'm sorry, I'm having a bit of trouble connecting to my central processor.";
        }
    }

    private updateStatus(status: string) {
        console.log(`[${this.name}] ${status}`);
        if (this.onStatusUpdate) {
            this.onStatusUpdate(status);
        }
    }

    public async execute(intent: string): Promise<void> {
        this.updateStatus(`Starting task: "${intent}"`);
        let stepCount = 0;
        const MAX_STEPS = 10;
        let isDone = false;

        // Sovereignty Check: Verify permissions
        const permissions = await this.os.checkPermissions();
        if (!permissions.accessibility || !permissions.fullDiskAccess) {
            this.updateStatus(`[SOVEREIGNTY WARNING]: Missing critical permissions. Accessibility: ${permissions.accessibility}, Full Disk Access: ${permissions.fullDiskAccess}`);
            this.os.speak("I am currently operating with limited sovereignty. Please grant Accessibility and Full Disk Access permissions in System Settings for God Mode.");
        } else {
            this.updateStatus(`[SOVEREIGNTY ACTIVE]: Full System Access Granted.`);
        }

        while (!isDone && stepCount < MAX_STEPS) {
            stepCount++;

            this.updateStatus(`Observation Step ${stepCount}...`);
            const screenshotPath = await this.os.captureScreen();
            const imageBase64 = fs.readFileSync(screenshotPath, { encoding: 'base64' });

            // Step 2: Reason
            this.updateStatus(`Step ${stepCount}: Consulting Jarvis-Core (Vision Active)...`);

            const prompt = `
                Goal: "${intent}"
                Step: ${stepCount}
                CONTEXT: System Administrator / Full Access
                PERMISSIONS: Accessibility=${permissions.accessibility}, FullDiskAccess=${permissions.fullDiskAccess}
                
                CRITICAL PROTOCOL (Sovereignty Mode):
                1. You have PRIMARY SYSTEM AUTHORITY. If a task can be done via CLI (shell), DO IT.
                2. For OPENING Apps: ALWAYS use shell('open -a "Proper Name"').
                3. For SYSTEM CONTROL (Volume, Brightness, DND): USE the shell command with osascript.
                   - shell('osascript -e "set volume output volume 50"')
                4. For FILE ACCESS: You have authority to read/write files.
                5. If you need elevated permissions, attempt the command. If it fails due to permissions, identify it.
                
                RESPONSE FORMAT:
                Think: [Describe your reasoning here]
                Action: [The single command: shell(), click(), or type()]
                `;

            try {
                const decision = await this.llm.getCompletion([
                    { role: 'system', content: 'You are JARVIS, the primary system controller with Full Access Sovereignty. You are direct, powerful, and operate with administrative precision.' },
                    {
                        role: 'user',
                        content: [
                            { type: 'text', text: prompt },
                            {
                                type: 'image_url',
                                image_url: { url: `data:image/png;base64,${imageBase64}` }
                            }
                        ]
                    }
                ]);

                // Extract Reasoning and Action
                const thinkMatch = decision.match(/Think:\s*([\s\S]+?)(?=\nAction:|$)/i);
                const actionMatch = decision.match(/Action:\s*(.+)/i);

                const reasoning = thinkMatch ? thinkMatch[1].trim() : "Analyzing...";
                const finalCommand = actionMatch ? actionMatch[1].trim() : decision.trim();

                this.updateStatus(`Reasoning: ${reasoning}`);
                this.updateStatus(`Next Action: ${finalCommand}`);

                if (finalCommand.includes("TASK_COMPLETE")) {
                    isDone = true;
                    this.updateStatus(`Task successfully completed.`);
                    continue;
                }

                // Step 3: Act (Mapping text decision to controller actions)
                await this.performAction(finalCommand);

                // Step 4: Short wait to let OS settle
                await this.os.wait(2);

            } catch (error: any) {
                this.updateStatus(`SYSTEM ERROR: ${error.message}`);
                isDone = true; // Stop on error
            }
        }

        if (stepCount >= MAX_STEPS) {
            this.updateStatus(`SAFETY HALT: Maximum steps reached.`);
        }

        this.updateStatus(`STANDBY MODE ACTIVE.`);
    }

    private async performAction(decision: string): Promise<void> {
        // Normalize decision: remove markdown blocks and extra whitespace
        const cleanDecision = decision.replace(/```[a-z]*\n?/gi, '').replace(/```/g, '').trim();

        this.updateStatus(`Executing cleaned command: "${cleanDecision}"`);

        if (cleanDecision.toLowerCase().includes("type")) {
            const match = cleanDecision.match(/type\(['"](.+)['"]\)/i);
            const text = match ? match[1] : "Hello World";
            this.updateStatus(`Simulating keyboard input: "${text}"`);
            this.os.speak(`Typing ${text}`);
            await this.os.type(text);
        } else if (cleanDecision.toLowerCase().includes("click")) {
            const match = cleanDecision.match(/click\(\s*(\d+)\s*,\s*(\d+)\s*\)/i);
            if (match) {
                this.updateStatus(`Moving precision cursor to (${match[1]}, ${match[2]})...`);
                this.os.speak(`Clicking at coordinates ${match[1]} by ${match[2]}`);
                await this.os.click(parseInt(match[1]), parseInt(match[2]));
            } else {
                this.updateStatus(`FAILED to parse click coordinates from: "${cleanDecision}"`);
            }
        } else if (cleanDecision.toLowerCase().includes("shell")) {
            // Updated regex to handle balanced parentheses and quotes more reliably
            const match = cleanDecision.match(/shell\((['"])([\s\S]+)\1\)/i);
            if (match) {
                const command = match[2];
                this.updateStatus(`Executing shell command: "${command}"`);
                const output = await this.os.runCommand(command);
                this.updateStatus(`Command Results: ${output.substring(0, 150)}${output.length > 150 ? '...' : ''}`);
            } else {
                // Fallback: try to just extract the command if it looks like shell('cmd') but regex failed
                const fallbackMatch = cleanDecision.match(/shell\((.+)\)/i);
                if (fallbackMatch) {
                    const command = fallbackMatch[1].replace(/^['"]|['"]$/g, '');
                    this.updateStatus(`Executing fallback shell command: "${command}"`);
                    const output = await this.os.runCommand(command);
                    this.updateStatus(`Command Results: ${output.substring(0, 150)}${output.length > 150 ? '...' : ''}`);
                }
            }
        } else {
            this.updateStatus(`Manual override required or UNKNOWN command: "${cleanDecision}"`);
        }
    }

    public getName(): string {
        return this.name;
    }
}
