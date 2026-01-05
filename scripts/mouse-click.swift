import Foundation
import CoreGraphics

func click(x: Double, y: Double) {
    let point = CGPoint(x: x, y: y)
    
    // Create mouse events
    let mouseDown = CGEvent(mouseEventSource: nil, mouseType: .leftMouseDown, mouseCursorPosition: point, mouseButton: .left)
    let mouseUp = CGEvent(mouseEventSource: nil, mouseType: .leftMouseUp, mouseCursorPosition: point, mouseButton: .left)
    
    // Post events to the system
    mouseDown?.post(tap: .cghidEventTap)
    Thread.sleep(forTimeInterval: 0.05) // Subtle delay for realism/processing
    mouseUp?.post(tap: .cghidEventTap)
}

// Parse arguments
let args = CommandLine.arguments
if args.count == 3, let x = Double(args[1]), let y = Double(args[2]) {
    click(x: x, y: y)
} else {
    print("Usage: mouse-click <x> <y>")
}
