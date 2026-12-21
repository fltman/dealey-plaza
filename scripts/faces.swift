// swift scripts/faces.swift <image>...  → prints "file cx cy size" (pixels, top-left origin)
// of the largest face found by Vision, or "file -" when none is found.
import Vision
import AppKit
for path in CommandLine.arguments.dropFirst() {
  guard let img=NSImage(contentsOfFile:path),let cg=img.cgImage(forProposedRect:nil,context:nil,hints:nil) else {print(path,"-");continue}
  let req=VNDetectFaceRectanglesRequest()
  try? VNImageRequestHandler(cgImage:cg).perform([req])
  let w=Double(cg.width),h=Double(cg.height)
  if let f=(req.results ?? []).max(by:{$0.boundingBox.width*$0.boundingBox.height<$1.boundingBox.width*$1.boundingBox.height}){
    let b=f.boundingBox
    print(path,Int((b.midX)*w),Int((1-b.midY)*h),Int(b.width*w))
  } else {print(path,"-")}
}
