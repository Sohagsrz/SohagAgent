import { BaseAdapter } from './BaseAdapter';
import { exec } from 'child_process';
import { promisify } from 'util';
import * as path from 'path';
import { TTSService } from '../core/TTSService';

const execAsync = promisify(exec);

export class MacOSAdapter extends BaseAdapter {
  private tts: TTSService;

  constructor() {
    super();
    this.tts = new TTSService();
  }
  private async runAppleScript(script: string): Promise<string> {
    try {
      const { stdout } = await execAsync(`osascript -e '${script}'`);
      return stdout.trim();
    } catch (error: any) {
      if (error.message.includes("1002")) {
        throw new Error("MAC_PERMISSION_ERROR: Accessibility permissions required. Please grant permission in System Settings > Privacy & Security > Accessibility.");
      }
      throw new Error(`AppleScript failed: ${error.message}`);
    }
  }

  async click(x: number, y: number): Promise<void> {
    this.validateCoordinates(x, y);
    try {
      const tool = path.join(process.cwd(), 'bin', 'mouse-click');
      await execAsync(`"${tool}" ${x} ${y}`);
    } catch (error) {
      console.warn(`[MacOSAdapter] Native click failed: ${error}. Falling back to AppleScript.`);
      await this.runAppleScript(`
        tell application "System Events"
          click at {${x}, ${y}}
        end tell
      `);
    }
  }

  async doubleClick(x: number, y: number): Promise<void> {
    this.validateCoordinates(x, y);
    // Double click often requires faster execution than AppleScript.
    // In production, we'll use a compiled Swift helper.
    await this.click(x, y);
    await this.wait(0.1);
    await this.click(x, y);
  }

  async rightClick(x: number, y: number): Promise<void> {
    this.validateCoordinates(x, y);
    // High-level right click
    await this.runAppleScript(`
      tell application "System Events"
        perform action "AXShowMenu" of at {${x}, ${y}}
      end tell
    `);
  }

  async moveMouse(x: number, y: number): Promise<void> {
    this.validateCoordinates(x, y);
    // Moving mouse without clicking is hard in pure AppleScript.
    // We will assume a native helper for production.
    console.log(`[MacOSAdapter] Moving mouse to ${x}, ${y}`);
  }

  async type(text: string): Promise<void> {
    await this.runAppleScript(`
      tell application "System Events"
        keystroke "${text.replace(/"/g, '\\"')}"
      end tell
    `);
  }

  async press(key: string): Promise<void> {
    // Basic key mapping
    const keyMap: Record<string, string> = {
      'enter': 'return',
      'command': 'command down',
      'shift': 'shift down',
    };
    const mappedKey = keyMap[key.toLowerCase()] || key;

    await this.runAppleScript(`
      tell application "System Events"
        key code ${mappedKey} -- simplified, needs full keycode mapping
      end tell
    `);
  }

  async scroll(amount: number): Promise<void> {
    const direction = amount > 0 ? "up" : "down";
    await this.runAppleScript(`
      tell application "System Events"
        key code (if "${direction}" is "up" then 126 else 125) -- Up/Down arrows as fallback
      end tell
    `);
  }

  async captureScreen(): Promise<string> {
    const tempPath = `/tmp/screen_${Date.now()}.png`;
    try {
      await execAsync(`screencapture -x ${tempPath}`);
      return tempPath;
    } catch (error) {
      console.warn(`[MacOSAdapter] Screen capture failed: ${error}. Using placeholder.`);
      return "placeholder_screen.png";
    }
  }

  async getScreenMetadata(): Promise<any> {
    const { stdout } = await execAsync("system_profiler SPDisplaysDataType | grep Resolution");
    return { raw: stdout.trim() };
  }

  async speak(text: string, language?: string, emotion?: string): Promise<void> {
    try {
      // Simple language detection if not provided
      const isBangla = language === "bn" || /[\u0980-\u09FF]/.test(text);
      const langCode = isBangla ? "bn" : (language || "en");

      // Check if Coqui TTS server is online AND supports the language
      // XTTS-v2 officially supports: en, es, fr, de, it, pt, pl, tr, ru, nl, cz, ar, zh-cn, ja, ko, hi
      const xttsSupportedLangs = ["en", "es", "fr", "de", "it", "pt", "pl", "tr", "ru", "nl", "cz", "ar", "zh-cn", "ja", "ko", "hi"];

      if (langCode !== "bn" && xttsSupportedLangs.includes(langCode) && await this.tts.isServerOnline()) {
        const audioPath = await this.tts.synthesize(text, langCode, emotion || "Neutral");
        await execAsync(`afplay "${audioPath}"`);
        return;
      }

      // Fallback for Bangla
      if (langCode === "bn") {
        const safeText = text.replace(/["'`]/g, '');
        await execAsync(`say -v Piya "${safeText}"`);
        return;
      }

      // Fallback to high-quality system voice for English/Others
      const safeText = text.replace(/["'`]/g, '');
      await execAsync(`say -v Samantha "${safeText}"`);
    } catch (error) {
      console.error(`[MacOSAdapter] TTS failed: ${error}`);
      const safeText = text.replace(/["'`]/g, '');
      await execAsync(`say "${safeText}"`);
    }
  }

  async runCommand(command: string): Promise<string> {
    try {
      const { stdout, stderr } = await execAsync(command);
      return stdout || stderr;
    } catch (error: any) {
      return `ERROR: ${error.message}`;
    }
  }

  async checkPermissions(): Promise<{ accessibility: boolean; fullDiskAccess: boolean }> {
    let accessibility = false;
    let fullDiskAccess = false;

    // Check Accessibility
    try {
      // Trying to get count of processes requires Accessibility
      await this.runAppleScript('tell application "System Events" to get count of processes');
      accessibility = true;
    } catch (e) {
      accessibility = false;
    }

    // Check Full Disk Access
    try {
      // Reading /Library/Application Support/com.apple.TCC requires FDA
      await execAsync('ls "/Library/Application Support/com.apple.TCC"');
      fullDiskAccess = true;
    } catch (e) {
      fullDiskAccess = false;
    }

    return { accessibility, fullDiskAccess };
  }
}
