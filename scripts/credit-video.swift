// Burns the art credit into an animation (bottom left) and writes an H.264 MP4.
// Usage: swiftc -O scripts/credit-video.swift -o /tmp/credit-video
//        /tmp/credit-video IN.mp4 OUT.mp4 "Art developed by Mufaddal Gombera, MD"
import AVFoundation
import AppKit

let args = CommandLine.arguments
let asset = AVURLAsset(url: URL(fileURLWithPath: args[1]))
let out = URL(fileURLWithPath: args[2])
let credit = args[3]
try? FileManager.default.removeItem(at: out)

let track = asset.tracks(withMediaType: .video)[0]
let size = track.naturalSize
let comp = AVMutableComposition()
let ct = comp.addMutableTrack(withMediaType: .video, preferredTrackID: kCMPersistentTrackID_Invalid)!
try! ct.insertTimeRange(CMTimeRange(start: .zero, duration: asset.duration), of: track, at: .zero)
ct.preferredTransform = track.preferredTransform

let fontSize = (size.height * 0.026).rounded()
let font = NSFont.systemFont(ofSize: fontSize, weight: .semibold)
let attrs: [NSAttributedString.Key: Any] = [.font: font, .foregroundColor: NSColor.white]
let textSize = (credit as NSString).size(withAttributes: attrs)
let padX = fontSize * 0.7, padY = fontSize * 0.35, margin = size.height * 0.035
let badge = CGSize(width: (textSize.width + padX * 2).rounded(.up), height: (textSize.height + padY * 2).rounded(.up))

// Draw the badge (see-through dark pill and white text) into a bitmap at 2x.
let scale: CGFloat = 2
let rep = NSBitmapImageRep(bitmapDataPlanes: nil, pixelsWide: Int(badge.width * scale), pixelsHigh: Int(badge.height * scale),
  bitsPerSample: 8, samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)!
rep.size = badge
NSGraphicsContext.saveGraphicsState()
NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: rep)
NSColor(calibratedRed: 0.04, green: 0.06, blue: 0.13, alpha: 0.5).setFill()
NSBezierPath(roundedRect: CGRect(origin: .zero, size: badge), xRadius: badge.height / 2, yRadius: badge.height / 2).fill()
(credit as NSString).draw(at: CGPoint(x: padX, y: padY), withAttributes: attrs)
NSGraphicsContext.restoreGraphicsState()

let parent = CALayer(); parent.frame = CGRect(origin: .zero, size: size)
let video = CALayer(); video.frame = parent.frame
parent.addSublayer(video)
let overlay = CALayer()
overlay.frame = CGRect(x: margin, y: margin, width: badge.width, height: badge.height)
overlay.contents = rep.cgImage
parent.addSublayer(overlay)

let vc = AVMutableVideoComposition(propertiesOf: comp)
vc.renderSize = size
vc.animationTool = AVVideoCompositionCoreAnimationTool(postProcessingAsVideoLayer: video, in: parent)

let exp = AVAssetExportSession(asset: comp, presetName: AVAssetExportPreset1280x720)!
exp.videoComposition = vc
exp.outputURL = out
exp.outputFileType = .mp4
exp.shouldOptimizeForNetworkUse = true
let sem = DispatchSemaphore(value: 0)
exp.exportAsynchronously { sem.signal() }
sem.wait()
if exp.status != .completed { print("failed", exp.error as Any); exit(1) }
print("wrote", out.path)
