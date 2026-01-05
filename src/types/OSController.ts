export interface OSController {
    /**
     * Click at specific coordinates
     */
    click(x: number, y: number): Promise<void>;

    /**
     * Double click at specific coordinates
     */
    doubleClick(x: number, y: number): Promise<void>;

    /**
     * Right click at specific coordinates
     */
    rightClick(x: number, y: number): Promise<void>;

    /**
     * Move the mouse cursor smoothly to coordinates
     */
    moveMouse(x: number, y: number): Promise<void>;

    /**
     * Type text as keyboard input
     */
    type(text: string): Promise<void>;

    /**
     * Press a specific keyboard key
     */
    press(key: string): Promise<void>;

    /**
     * Scroll the mouse wheel
     * @param amount Positive for up, negative for down
     */
    scroll(amount: number): Promise<void>;

    /**
     * Wait for a specified duration in seconds
     */
    wait(seconds: number): Promise<void>;

    /**
     * Capture the current screen state
     * @returns Base64 string or path to image
     */
    captureScreen(): Promise<string>;

    /**
     * Get metadata about the screen (resolution, multi-monitor, etc.)
     */
    getScreenMetadata(): Promise<any>;

    /**
     * Speak text using system TTS
     */
    speak(text: string, language?: string, emotion?: string): Promise<void>;

    /**
     * Run a shell command and return the output
     */
    runCommand(command: string): Promise<string>;

    /**
     * Check if the agent has necessary system permissions
     */
    checkPermissions(): Promise<{ accessibility: boolean; fullDiskAccess: boolean }>;
}
