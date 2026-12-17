// Prints 1 when some app is using a microphone (a call in any app, a dictation such as Wispr
// Flow), 0 otherwise. Same signal as macOS's orange dot. It only asks Core Audio whether an
// input device is running: it never opens the microphone, so macOS shows no prompt.
// Core Audio wants C pointers; JXA hands them over as NSData buffers.
ObjC.import('CoreAudio'); ObjC.import('Foundation')
ObjC.bindFunction('AudioObjectGetPropertyData', ['int', ['unsigned int', 'void *', 'unsigned int', 'void *', 'void *', 'void *']])
ObjC.bindFunction('AudioObjectGetPropertyDataSize', ['int', ['unsigned int', 'void *', 'unsigned int', 'void *', 'void *']])
var B64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
function words(data) { // NSData of little-endian uint32 -> JS numbers
  var s = data.base64EncodedStringWithOptions(0).js.replace(/=+$/, ''), bytes = [], buf = 0, bits = 0
  for (var i = 0; i < s.length; i++) { buf = (buf << 6) | B64.indexOf(s[i]); bits += 6; if (bits >= 8) { bits -= 8; bytes.push((buf >> bits) & 255) } }
  var out = []; for (var j = 0; j + 3 < bytes.length; j += 4) out.push((bytes[j] | bytes[j+1] << 8 | bytes[j+2] << 16 | bytes[j+3] << 24) >>> 0); return out
}
function block(list) { // JS numbers -> NSMutableData of uint32
  var raw = ''; list.forEach(function (v) { for (var k = 0; k < 4; k++) raw += String.fromCharCode((v >>> (8 * k)) & 255) })
  var enc = ''; for (var i = 0; i < raw.length; i += 3) { var n = raw.charCodeAt(i) << 16 | (raw.charCodeAt(i+1) || 0) << 8 | (raw.charCodeAt(i+2) || 0); enc += B64[n >> 18 & 63] + B64[n >> 12 & 63] + (i + 1 < raw.length ? B64[n >> 6 & 63] : '=') + (i + 2 < raw.length ? B64[n & 63] : '=') }
  return $.NSMutableData.alloc.initWithBase64EncodedStringOptions(enc, 0)
}
function sizeOf(obj, sel, scope) { var n = block([0]); return $.AudioObjectGetPropertyDataSize(obj, block([sel, scope, 0]).mutableBytes, 0, null, n.mutableBytes) === 0 ? words(n)[0] : 0 }
function read(obj, sel, scope, count) {
  var out = block(new Array(count).fill(0)), n = block([4 * count])
  if ($.AudioObjectGetPropertyData(obj, block([sel, scope, 0]).mutableBytes, 0, null, n.mutableBytes, out.mutableBytes) !== 0) return []
  return words(out).slice(0, words(n)[0] / 4)
}
function run() {
  var G = 0x676c6f62, I = 0x696e7074 // 'glob', 'inpt'
  var devices = read(1, 0x64657623, G, sizeOf(1, 0x64657623, G) / 4) // 'dev#': every audio device
  for (var i = 0; i < devices.length; i++) {
    if (!sizeOf(devices[i], 0x73746d23, I)) continue // 'stm#' in input: not a microphone
    if (read(devices[i], 0x676f6e65, G, 1)[0]) return '1' // 'gone': running somewhere
  }
  return '0'
}
