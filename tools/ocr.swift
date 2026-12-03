// Print the text macOS recognizes in each page image named on the command line,
// with a form feed after each page. tools/source.py calls this for a PDF that is
// a scan without a text layer.
import Vision
import AppKit

for path in CommandLine.arguments.dropFirst() {
    guard let img = NSImage(contentsOfFile: path),
          let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
        FileHandle.standardError.write("cannot read \(path)\n".data(using: .utf8)!)
        continue
    }
    let req = VNRecognizeTextRequest()
    req.recognitionLevel = .accurate
    req.usesLanguageCorrection = true
    do { try VNImageRequestHandler(cgImage: cg, options: [:]).perform([req]) } catch { continue }
    for o in req.results ?? [] {
        if let s = o.topCandidates(1).first?.string { print(s) }
    }
    print("\u{0C}")
}
