// 도전장 글자에서 점수와 날짜를 읽는다. 게임의 scripts/core/challenge.gd와 같은 규칙(판 번호 4비트 · 검사값 10비트 · 날짜 12 · 점수 17 …).
// 깨진 글이면 null. 판 번호가 달라도 점수 자리는 같아 읽어서 보여 준다(여는 것은 게임이 정한다).
function readLetter(text) {
  var hit = /FLUFF-([0-9A-Z]{12,64})/i.exec(text || '');
  if (!hit) { return null; }
  var alphabet = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  var letters = hit[1].toUpperCase().replace(/O/g, '0').replace(/[IL]/g, '1');
  var bits = [];
  for (var i = 0; i < letters.length; i++) {
    var value = alphabet.indexOf(letters[i]);
    if (value < 0) { return null; }
    for (var b = 4; b >= 0; b--) { bits.push(value >> b & 1); }
  }
  function take(from, count) {
    var out = 0;
    for (var k = 0; k < count; k++) { out = out << 1 | bits[from + k]; }
    return out;
  }
  if (bits.length < 14 + 12 + 17) { return null; }
  var crc = 0x155;
  bits.slice(0, 4).concat(bits.slice(14)).forEach(function (bit) {
    var flip = (crc >> 9 & 1) !== bit;
    crc = crc << 1 & 0x3ff;
    if (flip) { crc ^= 0x233; }
  });
  if (crc !== take(4, 10)) { return null; }
  var date = new Date(Date.UTC(2026, 0, 1) + take(14, 12) * 86400000);
  var score = take(26, 17);
  return score > 0 ? { code: 'FLUFF-' + letters, score: score, month: date.getUTCMonth() + 1, day: date.getUTCDate() } : null;
}
if (typeof module !== 'undefined') { module.exports = readLetter; }
