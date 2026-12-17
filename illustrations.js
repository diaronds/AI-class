// 原創操作示意圖，不代表特定品牌裝置。
const human = '<circle cx="105" cy="45" r="24"/><path d="M105 69V123M75 90L105 76L135 90M105 123L83 157M105 123L127 157"/>';
const device = '<path d="M162 42h31v65h26v22h-57z" fill="#c6e9e0"/><rect x="165" y="23" width="25" height="34" rx="5" fill="#fff"/>';
const drawings = {
  device: '<g transform="translate(-30 0)">' + device + '</g><path d="M80 40v90m-10-78 10-12 10 12m-20 66 10 12 10-12"/>',
  upright: human + '<path d="M160 24v137" stroke-dasharray="5 7"/><path d="m175 85 12 12 25-30" stroke="#16834c"/>',
  exhale: '<circle cx="92" cy="65" r="34"/><path d="M118 60l12 8-12 4M88 99v51M135 70h56m-12-10 12 10-12 10M144 91h34"/>',
  mouth: '<circle cx="94" cy="58" r="32"/><path d="m120 57 12 8-12 4M94 90v58M94 107l50 25 18-55"/><g transform="translate(-18 -37) scale(.9)">' + device + '</g>',
  finish: '<path d="M62 58h55l-7 75H69z" fill="#c6e9e0"/><path d="M76 82h27M160 46v69h48v20h-48z" fill="#fff"/><path d="m163 146 13 12 29-31" stroke="#16834c"/>',
  eyePrep: '<path d="M130 43h28v19h-28zM122 62h44l8 20v65h-60V82z" fill="#fff"/><path d="M115 95h58M127 107h35"/><path d="M55 62c0 0-15 20-15 28a15 15 0 0 0 30 0c0-8-15-28-15-28z" fill="#c6e9e0"/><path d="m46 130 12 12 25-30" stroke="#16834c"/>',
  eyeTilt: '<g transform="rotate(-27 104 83)"><circle cx="103" cy="64" r="34"/><path d="m131 55 14 8-13 7M106 99v51M106 114l-28 18M106 114l28 18"/><circle cx="122" cy="56" r="2" fill="#17796f"/></g><path d="M162 91q16-31-2-54m-10 12 10-12 14 8"/>',
  eyeLid: '<path d="M45 80q75-55 150 0-75 55-150 0z"/><circle cx="120" cy="80" r="19"/><path d="M76 113q44 18 88 0M120 123v34m-11-12 11 12 11-12" stroke="#17796f"/><path d="M147 145q14-16 27-13" stroke-dasharray="4 6"/>',
  eyeDrop: '<circle cx="78" cy="99" r="39"/><path d="m110 83 12 10-13 6M81 137v27"/><g transform="rotate(35 163 48)"><rect x="147" y="15" width="32" height="46" rx="8" fill="#fff"/><path d="M155 61h16l-8 15z" fill="#c6e9e0"/></g><path d="M137 75l10 14" stroke-dasharray="3 6"/><path d="m180 112 12 12 26-31" stroke="#16834c"/>',
  eyeClose: '<path d="M43 86q36 25 72 0M130 86q36 25 72 0M115 82l-5 31h15M104 142q18 8 36 0"/><path d="m58 82-7-13m29 20-3-14m81 14 2-14m25 7 7-13"/><circle cx="123" cy="95" r="5" fill="#c6e9e0"/>',
  eyeDone: '<path d="M79 50h41v23H79zM72 73h55l9 17v56H63V90z" fill="#fff"/><path d="M65 104h69M89 117h22"/><path d="m157 116 16 16 33-42" stroke="#16834c"/>',
  penPrep: '<g transform="rotate(28 135 86)"><rect x="117" y="15" width="36" height="124" rx="10" fill="#fff"/><path d="M117 40h36M117 104h36"/><rect x="125" y="54" width="20" height="32" rx="4" fill="#c6e9e0"/></g><path d="M40 130h37m-18-25v50M45 107l29 45"/>',
  penSite: '<circle cx="120" cy="28" r="17"/><path d="M103 45 68 62 83 111 95 105 93 155h54l-2-50 12 6 15-49-35-17"/><path d="M97 89h46v35H97z" fill="#c6e9e0" stroke-dasharray="5 5"/><path d="M107 101h26m-5-7 5 7-5 7"/>',
  penHold: '<circle cx="92" cy="35" r="22"/><path d="M92 57v94M65 78l27-13 35 14 41 45 25-39M65 78l-15 45M92 151l-20 17m20-17 20 17"/><path d="M153 121q20 10 30-16" stroke-dasharray="4 5"/><rect x="184" y="45" width="15" height="47" rx="5" fill="#c6e9e0"/>',
  penNear: '<circle cx="120" cy="30" r="21"/><path d="M120 51v94M85 72l35-14 35 14 30 45-48 7M85 72l-23 59M120 145l-24 23m24-23 24 23"/><ellipse cx="120" cy="112" rx="26" ry="20" stroke-dasharray="5 6"/><path d="M199 116h-22m7-8-7 8 7 8"/>',
  penUse: '<rect x="52" y="40" width="79" height="110" rx="8" fill="#fff"/><path d="M77 40V27h29v13M66 67h49M66 82h49M66 97h30M66 112h30"/><path d="m151 107 13 13 32-38" stroke="#16834c"/>',
  penDispose: '<path d="M67 74h99l-10 79H77z" fill="#c6e9e0"/><path d="M62 61h109v14H62zM95 61V44h44v17M91 103h51"/><path d="m176 133 13 13 29-34" stroke="#16834c"/>'
};
export function drawCard(name) {
  document.getElementById("illustration").innerHTML = '<svg viewBox="0 0 240 180" role="img" aria-label="操作示意圖" fill="none" stroke="#17796f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">' + drawings[name] + '</svg>';
}

