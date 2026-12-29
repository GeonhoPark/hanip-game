import AVFoundation
import AppKit
// mp4 <사진 폴더> <나갈 파일> <초당 장수> <비트레이트>
let a=CommandLine.arguments,dir=a[1],out=URL(fileURLWithPath:a[2]),fps=Int32(a[3])!,rate=Int(a[4])!
let fs=try FileManager.default.contentsOfDirectory(atPath:dir).filter{$0.hasSuffix(".jpg")}.sorted()
func img(_ f:String)->CGImage{let s=CGImageSourceCreateWithURL(URL(fileURLWithPath:dir+"/"+f) as CFURL,nil)!;return CGImageSourceCreateImageAtIndex(s,0,nil)!}
let one=img(fs[0]),w=one.width/2*2,h=one.height/2*2
try? FileManager.default.removeItem(at:out)
let wr=try AVAssetWriter(outputURL:out,fileType:.mp4);wr.shouldOptimizeForNetworkUse=true
let inp=AVAssetWriterInput(mediaType:.video,outputSettings:[AVVideoCodecKey:AVVideoCodecType.h264,AVVideoWidthKey:w,AVVideoHeightKey:h,AVVideoCompressionPropertiesKey:[AVVideoAverageBitRateKey:rate,AVVideoProfileLevelKey:AVVideoProfileLevelH264HighAutoLevel,AVVideoMaxKeyFrameIntervalKey:90]])
let ad=AVAssetWriterInputPixelBufferAdaptor(assetWriterInput:inp,sourcePixelBufferAttributes:[kCVPixelBufferPixelFormatTypeKey as String:kCVPixelFormatType_32BGRA,kCVPixelBufferWidthKey as String:w,kCVPixelBufferHeightKey as String:h])
wr.add(inp);wr.startWriting();wr.startSession(atSourceTime:.zero)
for(i,f)in fs.enumerated(){autoreleasepool{while !inp.isReadyForMoreMediaData{usleep(2000)}
 var b:CVPixelBuffer?;CVPixelBufferPoolCreatePixelBuffer(nil,ad.pixelBufferPool!,&b);CVPixelBufferLockBaseAddress(b!,[])
 let c=CGContext(data:CVPixelBufferGetBaseAddress(b!),width:w,height:h,bitsPerComponent:8,bytesPerRow:CVPixelBufferGetBytesPerRow(b!),space:CGColorSpace(name:CGColorSpace.sRGB)!,bitmapInfo:CGImageAlphaInfo.premultipliedFirst.rawValue|CGBitmapInfo.byteOrder32Little.rawValue)!
 c.draw(img(f),in:CGRect(x:0,y:0,width:w,height:h));CVPixelBufferUnlockBaseAddress(b!,[]);ad.append(b!,withPresentationTime:CMTime(value:Int64(i),timescale:fps))}}
inp.markAsFinished();let s=DispatchSemaphore(value:0);wr.finishWriting{s.signal()};s.wait();print(out.lastPathComponent,fs.count,wr.status.rawValue)
