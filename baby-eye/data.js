// Baby Eye: 고정 데이터 (연습 방, 미션, 이야기 모드, 분류)

const CATS = ['집', '먹거리', '자연', '탈것', '놀잇감', '옷', '그 밖'];

const MODES = [['safe', '안전'], ['tale', '동화'], ['life', '생활'], ['dream', '상상']];

// t: 화면 문구, k: words.js 태그
const MISSIONS = [
  { k: 'r', t: '동그란 것' }, { k: 'f', t: '폭신한 것' }, { k: 's', t: '네모난 것' }, { k: 'h', t: '무언가를 담는 것' }, { k: 'n', t: '소리가 나는 것' },
  { k: 'p', t: '나무나 종이로 된 것' }, { k: 'l', t: '반짝이는 것' }, { k: 'e', t: '먹을 수 있는 것' }, { k: 'w', t: '바퀴가 있는 것' }, { k: 'g', t: '살아서 자라는 것' }
];

// 연습 방: 카메라 없이도 모든 기능을 써 볼 수 있다. b = 400x500 그림 안의 좌표
const ROOM_ITEMS = [
  { n: '시계', e: 'clock', c: '집', b: [48, 48, 132, 132], k: ['round', 'sound'], a: ['접시', '거울'],
    s: '시계야. 바늘이 빙글빙글 돌면서 지금 몇 시인지 알려줘.', q: '똑딱똑딱, 시계 소리를 흉내 내 볼까?',
    stories: {
      safe: '시계는 벽 높은 곳에 걸려 있어. 잡아당기면 쿵 떨어질 수 있으니까 눈으로만 봐. 보고 싶으면 안아 달라고 말하면 안전해.',
      tale: '옛날 사람들은 해님을 보고 시간을 알았대. 그런데 구름이 끼면 알 수가 없었지. 그래서 톱니바퀴를 차곡차곡 모아 시계를 만들었어. 그날부터 시계는 똑딱똑딱 쉬지 않고 시간을 알려준단다.',
      life: '아침에 일어날 때도, 밥 먹을 때도 시계를 봐. 짧은바늘이 9에 가면 코 잘 시간이야. 시계 덕분에 약속을 지킬 수 있어.',
      dream: '시계가 갑자기 말했어. "나 너무 어지러워, 오늘은 거꾸로 돌래!" 그랬더니 저녁밥 다음에 아침밥이 나왔대. 모두 하하 웃었어.' } },
  { n: '전등', e: 'lamp', c: '집', b: [248, 38, 352, 134], k: ['light', 'yellow'], a: ['모자', '종'],
    s: '전등이야. 어두울 때 켜면 방이 환해져.', q: '우리 집에는 전등이 몇 개 있을까?',
    stories: {
      safe: '켜진 전등은 아주 뜨거울 수 있어. 손으로 만지지 말고 스위치로 켜고 끄자. 그러면 안전해.',
      tale: '깜깜한 밤이 무서운 마을이 있었어. 사람들은 촛불을 켰지만 바람이 후 불면 꺼졌지. 그래서 유리 속에 빛을 쏙 넣은 전등을 만들었어. 이제 바람이 불어도 방은 환하단다.',
      life: '저녁이 되면 딸깍 전등을 켜. 밥도 먹고 그림책도 볼 수 있지. 방에서 나갈 때는 딸깍 꺼 주자.',
      dream: '전등이 낮에 심심해서 해님에게 놀러 갔어. "우리 누가 더 밝은지 시합하자!" 전등은 금방 졌지만, 밤에는 자기가 대장이라며 으쓱했대.' } },
  { n: '책', e: 'book', c: '놀잇감', b: [48, 150, 156, 220], k: ['square', 'paper'], a: ['상자', '공책'],
    s: '책이야. 펼치면 그림과 이야기가 가득 들어 있어.', q: '제일 좋아하는 책은 뭐야?',
    stories: {
      safe: '책장 끝은 얇아서 손이 베일 수 있어. 한 장씩 천천히 넘기자. 다 본 책은 바닥 말고 책꽂이에 두면 안전해.',
      tale: '숲속 나무가 이야기를 듣는 걸 참 좋아했어. 나무는 얇은 종이가 되었고, 사람들이 그 위에 그림을 그렸지. 종이를 차곡차곡 모으니 책이 되었단다. 이제 나무가 우리에게 이야기를 들려줘.',
      life: '자기 전에 책을 한 권 골라 봐. 무릎에 앉아 같이 넘기면 더 재미있어. 그림만 보고 이야기를 지어내도 좋아.',
      dream: '밤이 되면 책 속 친구들이 몰래 나와. 공룡은 냉장고에서 우유를 마시고 공주님은 미끄럼틀을 타지. 아침이 되면 모두 후다닥 책 속으로 돌아간대.' } },
  { n: '컵', e: 'cup', c: '집', b: [258, 282, 330, 334], k: ['hold', 'red'], a: ['그릇', '화분'],
    s: '컵이야. 물이나 우유를 담아서 꿀꺽꿀꺽 마셔.', q: '컵에 뭘 담아 마시고 싶어?',
    stories: {
      safe: '컵에 뜨거운 물이 들어 있을 수도 있어. 먼저 "이거 뜨거워?" 하고 물어보자. 두 손으로 잡으면 쏟지 않고 안전해.',
      tale: '말랑말랑한 흙이 있었어. 누군가 흙을 조물조물 빚어서 동그란 모양을 만들었지. 뜨거운 가마에서 푹 구웠더니 단단해졌어. 그렇게 컵이 되었단다.',
      life: '아침에는 우유, 양치할 때는 물을 담아. 다 마시면 개수대에 가져다 놓자. 내 컵을 정해 두면 찾기 쉬워.',
      dream: '컵이 말했어. "나 배고파, 물 말고 별을 담아 줘!" 그래서 밤하늘 별을 하나 퐁당 넣었더니 컵이 반짝반짝 트림을 했대. 꺼억!' } },
  { n: '화분', e: 'plant', c: '자연', b: [14, 282, 116, 446], k: ['grow', 'hold'], a: ['나무', '꽃병'],
    s: '화분이야. 초록 잎이 물과 햇빛을 먹고 쑥쑥 자라.', q: '잎이 몇 장인지 같이 세어 볼까?',
    stories: {
      safe: '잎이나 흙은 입에 넣지 않아. 배가 아플 수 있거든. 살살 쓰다듬고 나서 손을 씻으면 안전해.',
      tale: '작은 씨앗이 흙 이불을 덮고 쿨쿨 자고 있었어. 비가 토독토독 깨우고 해님이 따뜻하게 안아 줬지. 씨앗은 기지개를 쭉 켜고 초록 잎을 내밀었단다.',
      life: '화분은 목이 마르면 잎이 축 처져. 흙을 만져 보고 말랐으면 물을 주자. 창가에 두면 햇빛을 먹고 잘 자라.',
      dream: '화분이 말했어. "나도 걸어 보고 싶어!" 그러더니 뿌리로 살금살금 걸어서 욕실까지 갔대. 샤워기 아래에서 "아, 시원하다!" 하고 노래했어.' } },
  { n: '고양이', e: 'cat', c: '자연', b: [126, 388, 238, 466], k: ['grow', 'soft', 'sound'], a: ['강아지', '쿠션'],
    s: '고양이야. 동그랗게 몸을 말고 낮잠을 자고 있어.', q: '고양이는 어떻게 울까?',
    stories: {
      safe: '자는 고양이를 갑자기 만지면 깜짝 놀라. 먼저 어른에게 물어보고, 등을 살살 쓰다듬자. 꼬리는 당기지 않으면 안전해.',
      tale: '아주 옛날, 고양이는 들판에서 살았어. 어느 날 사람들의 곡식 창고에서 쥐를 잡아 주었지. 사람들은 고마워서 따뜻한 자리를 내주었어. 그때부터 고양이는 사람과 함께 살게 되었단다.',
      life: '고양이는 하루에 절반 넘게 잠을 자. 일어나면 혀로 털을 깨끗하게 핥지. 기분이 좋으면 가르릉 소리를 내.',
      dream: '고양이가 꿈속에서 우주비행사가 되었어. 달에 도착해 보니 달이 커다란 털실 공이지 뭐야! 데굴데굴 굴리다가 그만 달이 다 풀려 버렸대.' } },
  { n: '공', e: 'ball', c: '놀잇감', b: [286, 420, 354, 488], k: ['round', 'red'], a: ['풍선', '사과'],
    s: '공이야. 데굴데굴 구르고 통통 튀어.', q: '또 데굴데굴 구르는 건 뭐가 있을까?',
    stories: {
      safe: '공이 찻길로 굴러가면 따라가지 않아. 꼭 멈추고 어른을 부르자. 넓은 놀이터에서 놀면 안전해.',
      tale: '고무나무에서 하얀 물이 똑똑 떨어졌어. 그걸 모아서 말랑한 고무를 만들었지. 고무 속에 바람을 후 불어 넣으니 통통 튀는 공이 되었단다.',
      life: '공은 굴리고, 던지고, 차면서 놀아. 친구와 주고받으면 더 신나지. 다 놀면 바구니에 쏙 넣어 주자.',
      dream: '공이 너무 높이 튀어서 구름 위에 앉았어. "여기 폭신폭신해!" 구름 친구들과 통통 뛰놀았더니 하늘에서 통통 비가 내렸대.' } }
];

// 복숭이: 이 앱의 마스코트. mood = hi(돋보기), yay(만세), zzz(잠), face(얼굴만)
const PEACH = mood => {
  const eye = x => mood === 'zzz' ? `<path d="M${x - 15} 134q15 13 30 0" class="ln"/>` : mood === 'yay' ? `<path d="M${x - 15} 140q15-20 30 0" class="ln"/>` :
    `<g class="eye"><ellipse cx="${x}" cy="132" rx="17" ry="21" fill="#4A2B36"/><g class="glint"><circle cx="${x + 6}" cy="123" r="7" fill="#fff"/><circle cx="${x - 6}" cy="141" r="3.500" fill="#fff"/></g></g>`;
  const mouth = mood === 'zzz' ? '<path d="M113 160q7 6 14 0" class="ln thin"/>' : '<path d="M106 156q14 5 28 0q-2 20-14 20t-14-20z" fill="#C2405F"/><path d="M112 169q8-6 16 0q-3 7-8 7t-8-7z" fill="#FF9DB0"/>';
  const arms = mood === 'face' ? '' : mood === 'yay' ? '<ellipse cx="24" cy="92" rx="15" ry="23" transform="rotate(-32 24 92)" fill="url(#gP2)"/><ellipse cx="216" cy="92" rx="15" ry="23" transform="rotate(32 216 92)" fill="url(#gP2)"/>' : '<ellipse cx="26" cy="166" rx="15" ry="22" transform="rotate(24 26 166)" fill="url(#gP2)"/>';
  // 돋보기 너머로 한쪽 눈이 커다랗게 보인다
  const glass = mood === 'hi' ? `<g class="glass"><rect x="190" y="160" width="16" height="52" rx="8" transform="rotate(-36 198 186)" fill="url(#gH)"/><circle cx="166" cy="134" r="38" fill="#FFF7F2"/><g class="eye"><ellipse cx="164" cy="136" rx="24" ry="28" fill="#4A2B36"/><g class="glint"><circle cx="172" cy="124" r="10" fill="#fff"/><circle cx="156" cy="149" r="5" fill="#fff"/></g></g><circle cx="166" cy="134" r="38" fill="none" stroke="url(#gH)" stroke-width="11"/><path d="M143 122q6-14 20-16" stroke="#fff" stroke-width="5" stroke-linecap="round" fill="none"/><ellipse cx="212" cy="196" rx="18" ry="15" fill="url(#gP2)"/></g>` : '';
  return `<svg viewBox="0 0 240 256" aria-hidden="true">${mood === 'face' ? '' : '<ellipse cx="120" cy="244" rx="78" ry="10" fill="#5C3A46" opacity=".13"/><ellipse cx="86" cy="233" rx="23" ry="14" fill="url(#gP2)"/><ellipse cx="154" cy="233" rx="23" ry="14" fill="url(#gP2)"/>'}<g class="body">${mood === 'yay' ? arms : ''}
<path d="M120 50q-4-20 6-34" stroke="#A9745C" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M124 40C130 8 172 2 196 18 184 46 148 56 124 40z" fill="url(#gL)"/><path d="M118 42C108 18 76 14 58 28 70 50 98 56 118 42z" fill="url(#gL)"/><path d="M134 34q22-14 46-14" stroke="#fff" stroke-width="4" opacity=".55" stroke-linecap="round" fill="none"/>
<path d="M120 56C148 24 224 42 222 130 220 200 172 236 120 236S20 200 18 130C16 42 92 24 120 56z" fill="url(#gP)"/><path d="M120 56c10 16 13 30 9 48" stroke="#F58C9A" stroke-width="5" stroke-linecap="round" fill="none" opacity=".55"/><ellipse cx="66" cy="82" rx="26" ry="15" transform="rotate(-34 66 82)" fill="#fff" opacity=".6"/>
<ellipse cx="54" cy="160" rx="19" ry="12" fill="#FF7F96" opacity=".5"/><ellipse cx="186" cy="160" rx="19" ry="12" fill="#FF7F96" opacity=".5"/>${eye(78)}${mood === 'hi' ? '' : eye(158)}${mouth}${mood === 'yay' ? '' : arms}${glass}</g></svg>`;
};
// 풀밭과 솜사탕 하늘 (dark: 밤)
const cloud = (x, y, s, c = '') => `<g class="cloud ${c}"><path transform="translate(${x} ${y}) scale(${s})" d="M22 60a22 22 0 0 1 2-44 34 34 0 0 1 64-6 27 27 0 0 1 38 22 15 15 0 0 1-2 28z" fill="#fff"/></g>`;
const bloom = (x, y, s, c) => `<g transform="translate(${x} ${y}) scale(${s})">${[0, 72, 144, 216, 288].map(a => `<circle cx="0" cy="-8" r="7" transform="rotate(${a})" fill="${c}"/>`).join('')}<circle r="5.500" fill="#FFE08A"/></g>`;
const SCENE = `<svg viewBox="0 0 400 800" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><rect width="400" height="800" fill="url(#gS)"/><circle cx="318" cy="128" r="46" fill="#FFF6D6"/><circle cx="318" cy="128" r="66" fill="#FFF6D6" opacity=".4"/>
${cloud(-14, 96, 1.050)}${cloud(238, 190, .9, 'slow')}${cloud(34, 262, .55, 'slow')}
<path d="M0 470c70-62 150-56 214-14s130 34 186-22v366H0z" fill="#D3F2DF"/><path d="M0 548c88-52 176-46 250-14 60 26 104 16 150-14v280H0z" fill="url(#gG)"/>
${bloom(38, 566, 1.200, '#FFB3C4')}${bloom(366, 556, 1.300, '#fff')}${bloom(330, 584, .8, '#FFD0A8')}${bloom(74, 596, .8, '#fff')}</svg>`;
// 랭킹 얼굴: 색 6가지 × 귀 4가지
const FACE_C = [['#FFD7A8', '#F5A860'], ['#BFEBD3', '#6CC79A'], ['#FFC1CE', '#F47F97'], ['#E2D2FF', '#AE8FE8'], ['#FFE79B', '#EFBE3F'], ['#E9CDBB', '#BD8F75']];
const FACE = n => { const [a, b] = FACE_C[n % 6], k = n % 4, ear = [`<circle cx="24" cy="24" r="14" fill="${b}"/><circle cx="76" cy="24" r="14" fill="${b}"/>`, `<path d="M14 38 18 6 44 22zM86 38 82 6 56 22z" fill="${b}" stroke="${b}" stroke-width="5" stroke-linejoin="round"/>`, `<ellipse cx="34" cy="16" rx="9" ry="21" fill="${b}"/><ellipse cx="66" cy="16" rx="9" ry="21" fill="${b}"/>`, `<path d="M50 20C52 2 72 0 82 8 76 24 62 28 50 20zM48 20C44 8 30 6 22 12 28 24 40 26 48 20z" fill="#7CCB9F"/>`][k];
  return `<svg viewBox="-4 -8 108 112" aria-hidden="true">${ear}<circle cx="50" cy="58" r="41" fill="${a}"/><ellipse cx="34" cy="38" rx="10" ry="6" transform="rotate(-30 34 38)" fill="#fff" opacity=".6"/><ellipse cx="35" cy="58" rx="6" ry="7.500" fill="#4A2B36"/><ellipse cx="65" cy="58" rx="6" ry="7.500" fill="#4A2B36"/><circle cx="37" cy="55" r="2.500" fill="#fff"/><circle cx="67" cy="55" r="2.500" fill="#fff"/><circle cx="24" cy="70" r="6" fill="${b}" opacity=".6"/><circle cx="76" cy="70" r="6" fill="${b}" opacity=".6"/><path d="M43 70q7 7 14 0" stroke="#4A2B36" stroke-width="3.500" stroke-linecap="round" fill="none"/></svg>`; };

const ROOM_SVG = `
<rect width="400" height="372" fill="#FFF1CC"/>
<path d="M0 0h400v18H0z" fill="#FFE9B8"/>
<rect y="372" width="400" height="128" fill="#FFC9C2"/><rect y="364" width="400" height="12" fill="#fff"/>
<rect x="196" y="146" width="160" height="116" rx="10" fill="#fff"/><rect x="206" y="156" width="140" height="96" rx="4" fill="#DDF1E4"/>
<path d="M206 230q34-34 72-8t68-10v36a4 4 0 0 1-4 4H210a4 4 0 0 1-4-4z" fill="#9ADBB8"/><circle cx="238" cy="184" r="13" fill="#fff"/><circle cx="253" cy="188" r="10" fill="#fff"/><path d="M273 156h6v96h-6z" fill="#fff"/>
<ellipse cx="200" cy="452" rx="176" ry="38" fill="#9ADBB8"/><ellipse cx="200" cy="452" rx="150" ry="29" fill="#C9EFD9"/>
<path d="M300 0v52" stroke="#C98A9B" stroke-width="4"/><path d="M256 104q4-54 44-54t44 54z" fill="#C98A9B"/><path d="M282 104h36a18 18 0 0 1-36 0z" fill="#FFF6C9"/>
<circle cx="90" cy="90" r="38" fill="#C98A9B"/><circle cx="90" cy="90" r="31" fill="#fff"/><path d="M90 90V68M90 90l15 9" stroke="#C98A9B" stroke-width="5" stroke-linecap="round"/><circle cx="90" cy="90" r="4" fill="#FF7F96"/>
<rect x="34" y="216" width="140" height="10" rx="5" fill="#fff"/><rect x="54" y="160" width="20" height="56" rx="3" fill="#9ADBB8"/><rect x="76" y="168" width="16" height="48" rx="3" fill="#FF7F96"/><rect x="94" y="156" width="22" height="60" rx="3" fill="#C98A9B"/><path d="M121 170l15-5 14 47-15 4z" fill="#9ADBB8"/><path d="M58 170h12M98 168h14M98 174h14" stroke="#fff" stroke-width="3" stroke-linecap="round"/>
<path d="M214 344v90M370 344v90" stroke="#C98A9B" stroke-width="10" stroke-linecap="round"/><rect x="194" y="332" width="196" height="16" rx="8" fill="#C98A9B"/>
<path d="M264 288h46v30a14 14 0 0 1-14 14h-18a14 14 0 0 1-14-14z" fill="#FF7F96"/><path d="M310 297h6a10 10 0 0 1 0 20h-6" fill="none" stroke="#FF7F96" stroke-width="6"/><path d="M272 297v18" stroke="#FFC0CB" stroke-width="5" stroke-linecap="round"/>
<path d="M65 392C62 350 60 330 66 288c18 30 14 70 2 104zM62 392C50 360 34 340 16 334c4 32 22 52 44 58zM68 392c8-34 24-52 46-60 0 34-18 54-44 60z" fill="#66C294"/><path d="M34 388h62l-8 50a8 8 0 0 1-8 7H50a8 8 0 0 1-8-7z" fill="#fff"/><path d="M37 406h56l-2 12H39z" fill="#9ADBB8"/>
<path d="M150 414l-3-22 17 9zM176 401l17-9-2 24z" fill="#F9BE7C"/><path d="M130 440c0-24 20-36 52-36 34 0 54 16 54 36s-18 25-54 25-52-3-52-25z" fill="#F9BE7C"/><path d="M232 442c8 20-26 24-46 18" stroke="#E89A5B" stroke-width="9" stroke-linecap="round" fill="none"/><path d="M152 426q5 5 10 0M176 426q5 5 10 0" stroke="#5C3A46" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M166 433h7l-3.500 4z" fill="#FFC0CB"/>
<circle cx="320" cy="454" r="32" fill="#FF7F96"/><path d="M297 432q23 20 46 0M290 465q30-20 60 0" fill="none" stroke="#fff" stroke-width="7"/>`;
