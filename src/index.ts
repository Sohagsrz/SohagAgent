import { MacOSAdapter } from './adapters/MacOSAdapter';
import { Agent } from './core/Agent';
import config from '../config.json';

async function main() {
    console.log("Starting SohagAgent in Production Mode...");

    const osAdapter = new MacOSAdapter();
    const jarvis = new Agent(config.agent_name, osAdapter);

    console.log(`Hello, I'm ${jarvis.getName()}.`);

    // Example intent to demonstrate the loop
    await jarvis.execute("Please type 'Hello World'");
}

main().catch(console.error);
