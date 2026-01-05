import { OSController } from '../types/OSController';

export abstract class BaseAdapter implements OSController {
    abstract click(x: number, y: number): Promise<void>;
    abstract doubleClick(x: number, y: number): Promise<void>;
    abstract rightClick(x: number, y: number): Promise<void>;
    abstract moveMouse(x: number, y: number): Promise<void>;
    abstract type(text: string): Promise<void>;
    abstract press(key: string): Promise<void>;
    abstract scroll(amount: number): Promise<void>;

    async wait(seconds: number): Promise<void> {
        return new Promise(resolve => setTimeout(resolve, seconds * 1000));
    }

    abstract captureScreen(): Promise<string>;
    abstract getScreenMetadata(): Promise<any>;
    abstract speak(text: string, language?: string, emotion?: string): Promise<void>;
    abstract runCommand(command: string): Promise<string>;
    abstract checkPermissions(): Promise<{ accessibility: boolean; fullDiskAccess: boolean }>;

    /**
     * Helper to validate coordinates before action
     */
    protected validateCoordinates(x: number, y: number): void {
        if (x < 0 || y < 0) {
            throw new Error(`Invalid coordinates: (${x}, ${y})`);
        }
    }
}
