// Plays one take with a moving place in the stereo field, using macOS's own AVFoundation.
// osascript -l JavaScript play.js <file> <volume 0..1> <path>
// <path> is keyframes "time:pan,time:pan", time from 0 to 1 across the take, pan from -1 to 1.
// The bird glides between keyframes the way it flies: slow off the branch, slow on landing.
ObjC.import('AVFoundation')
var out = $.NSFileHandle.fileHandleWithStandardOutput
var beat = $('.\n').dataUsingEncoding($.NSUTF8StringEncoding)

function run(argv) {
  var player = $.AVAudioPlayer.alloc.initWithContentsOfURLError($.NSURL.fileURLWithPath(argv[0]), null)
  if (!player || player.isNil()) throw new Error('cannot open ' + argv[0])
  var keys = String(argv[2] || '0:0').split(',').map(function (k) { return k.split(':').map(Number) })
  var ease = function (x) { return x * x * (3 - 2 * x) }
  var panAt = function (f) {
    if (f <= keys[0][0]) return keys[0][1]
    for (var i = 1; i < keys.length; i++) {
      if (f <= keys[i][0]) {
        var a = keys[i - 1], b = keys[i]
        return a[1] + (b[1] - a[1]) * ease((f - a[0]) / Math.max(1e-6, b[0] - a[0]))
      }
    }
    return keys[keys.length - 1][1]
  }
  var length = Math.max(0.1, player.duration)
  player.volume = Math.max(0, Math.min(1, parseFloat(argv[1])))
  player.pan = panAt(0)
  player.prepareToPlay
  if (!player.play) throw new Error('cannot play')
  var start = Date.now()
  while (player.playing) {
    delay(0.05)
    player.pan = Math.max(-1, Math.min(1, panAt(Math.min(1, (Date.now() - start) / 1000 / length))))
    out.writeData(beat) // a heartbeat on stdout (console.log would reach the terminal itself), so the mod can stop the bird at once
  }
}
