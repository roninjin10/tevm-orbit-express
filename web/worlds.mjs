// Vector artwork for the four destinations. Geography, lighting and motion are decorative.
const terrain = [
  '',
  `<path fill="#d1ffff" d="M0 35 26 21 42 27 62 11 80 15 96 31 82 41 60 37 48 47 18 49Z"/>
  <path fill="#599edb" d="m1 32 21 9 13-12 10 9 10-15 14 16 10-7 24 16v40H0Z"/>
  <path fill="#b9f7ff" d="m4 59 16-9 11 4 22-24 7 13 31 14 19 27H-5Z"/>
  <path fill="#3073be" d="m53 30 7 13 28 13-24-5-13 9 10 3-14 5-21 31H0V70l23-8 17-3Z"/>
  <path fill="#8ee9ff" d="m-2 83 26-15 12 9 33-18 39 10-10 35H0Z"/>
  <path fill="#e8ffff" d="m-2 77 24-9 11 5 13-5-11 11-9-4-32 12M42 56l8-16-1 12Z"/>`,
  `<path fill="#ffb861" d="M-4 18Q30 2 62 17T112 7v18Q90 39 62 27T-4 38Z"/>
  <path fill="#b0372c" d="M-5 44Q23 28 58 38T110 27v50H-5Z"/>
  <path fill="#ffe081" d="M-4 50Q21 30 61 46Q92 55 106 36L97 56Q69 57 65 55Q43 40 12 49Z"/>
  <path fill="#ed522b" d="M0 64Q26 44 64 64T110 55v38L3 97Z"/>
  <path fill="#752f42" d="M0 69Q18 54 38 68T103 76L93 101H0Z"/>
  <path fill="#ffad61" d="M-2 81Q10 68 22 68Q32 68 42 76Q32 73 27 77Q14 71 0 87M40 25Q59 22 77 36L45 29Z"/>
  <ellipse cx="37" cy="57" rx="13" ry="4" fill="#ff7b35"/><ellipse cx="39" cy="57" rx="8" ry="2" fill="#ffc071"/>`,
  `<path fill="#83d76a" d="M5 9h47l11 14-9 10-19-1-6 8-17-5-13 9Zm76 12 19 10 7 41-28 13-22-24 12-15-6-8Z"/>
  <path fill="#377b51" d="m20 27 8-12 15 4 5 9-15-1-6 9Zm39 34 13-15 15-4 14 8 10 41-23-4Z"/>
  <path fill="#bbdf64" d="m3 48 22-4 8 7 16 4-3 15-17 4-6 14-25-9Zm62 24 18 5-2 10-19 4-6-9Z"/>
  <path fill="#e4ffdb" opacity=".8" d="M-2 34Q14 35 22 42Q38 48 53 42Q42 55 15 44L-1 39ZM28 17Q51 17 67 25Q75 28 90 19L89 26Q72 38 55 24ZM6 69Q24 57 52 69Q20 66 4 79Z"/>`
]
const colors = [null,['#b6fbff','#367ade'],['#ff773b','#d22e34'],['#54deb9','#1c619e']]
export function world(i) {
 if (!i) return station
 const [a,b] = colors[i]
 return `<svg viewBox="0 0 140 120" aria-hidden="true">
   <defs>
    <linearGradient id="sea${i}" x2=".3" y2="1"><stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>
    <radialGradient id="night${i}" cx=".22" cy=".22" r=".79">
     <stop stop-color="#fff" stop-opacity=".35"/><stop offset=".48" stop-color="${a}" stop-opacity="0"/>
     <stop offset=".78" stop-color="#101633" stop-opacity=".23"/><stop offset=".81" stop-color="#0e1639" stop-opacity=".53"/>
     <stop offset=".96" stop-color="#081130" stop-opacity=".82"/><stop offset="1" stop-color="${b}" stop-opacity=".76"/>
    </radialGradient>
    <clipPath id="globe${i}"><circle cx="50" cy="50" r="48"/></clipPath>
   </defs>
   <g transform="translate(20 10) rotate(${[0,-15,16,-20][i]} 50 50)" clip-path="url(#globe${i})">
     <rect width="100" height="100" fill="url(#sea${i})"/>${terrain[i]}
     <circle cx="50" cy="50" r="48" fill="url(#night${i})" stroke="${a}" stroke-width="1.5"/>
   </g>
   ${i===1?'<path fill="none" stroke="#b4e4ff" stroke-width="3" d="M24 47C-51 117 157 45 104 27"/><path fill="none" stroke="#85d8ff" d="M24 49C-69 121 164 47 107 30"/>':''}
 </svg>`
}
const station = `<svg viewBox="0 0 180 132" aria-hidden="true">
 <defs><pattern width="7" height="8" id="panels" patternUnits="userSpaceOnUse"><rect width="6" height="7" fill="#4f6fba"/></pattern></defs>
 <g transform="rotate(-18 90 66)">
  <path d="M9 66H171M90 18V116" stroke="#c0cce0" stroke-width="8"/>
  <path d="M9 68H171" stroke="#475576" stroke-width="4"/>
  <path d="M2 37h37v26H2zm0 32h37v26H2zm139-32h37v26h-37zm0 32h37v26h-37z" fill="url(#panels)" stroke="#9dbfff" stroke-width="2"/>
  <ellipse cx="90" cy="69" rx="47" ry="34" stroke="#495778" fill="none" stroke-width="12"/>
  <ellipse cx="90" cy="63" rx="47" ry="34" stroke="#fdf5e2" fill="none" stroke-width="10"/>
  <ellipse cx="90" cy="63" rx="47" ry="34" stroke="#fb8549" stroke-dasharray="15 28" fill="none" stroke-width="11"/>
  <path d="M78 44h24v31H78Z" fill="#8e99af"/>
  <ellipse cx="90" cy="65" rx="18" ry="13" fill="#f6a055" stroke="#2a3650" stroke-width="4"/>
  <ellipse cx="90" cy="60" rx="14" ry="10" fill="#fff"/>
  <ellipse cx="90" cy="58" rx="10" ry="7" fill="#8cfaff" stroke="#4c5f97" stroke-width="3"/>
  <path d="M90 5v40M82 14h16M82 114h16" stroke="#fffded" stroke-width="3"/>
  <circle cx="90" cy="5" r="4" fill="#ff6855"/>
 </g></svg>`
export const ship = `<svg viewBox="0 0 60 38" aria-hidden="true">
 <path fill="currentColor" d="m0 18 19-4v10Z"/>
 <path fill="currentColor" stroke="#141e3a" stroke-width="2" d="M12 3 36 9l13 9-13 11-24 6 5-12V14Z"/>
 <path fill="#f8f5e7" d="M18 11h19l20 7-20 9H18Z"/>
 <path fill="#17243b" d="M38 14l9 4-9 6-4-6Z"/>
 <path fill="#70849b" d="M16 11h7v16h-7Z"/>
</svg>`
