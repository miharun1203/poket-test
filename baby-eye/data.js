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
// 랭킹 얼굴: 별명의 동물(NICK_B 순서)과 같은 얼굴. 배경색은 별명의 앞말로 정한다
const FACE_BG = ['#FFD9E1', '#FFE9A8', '#CDF0DB', '#E6D9FF', '#FFDCC2', '#FFF'];
const FACE = (() => {
  const c = (x, y, r, f, o = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"${o}/>`, e = (x, y, a, b, f, o = '') => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"${o}/>`, p = (d, f, o = '') => `<path d="${d}" fill="${f}"${o}/>`;
  const two = f => f(1) + `<g transform="matrix(-1 0 0 1 100 0)">${f(-1)}</g>`, line = (d, k, w = 3) => p(d, 'none', ` stroke="${k}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"`), D = '#4A2B36';
  const round = (k, i, r = 12, x = 26, y = 30) => two(() => c(x, y, r, k) + c(x, y, r * .55, i)), tri = (k, i) => two(() => p('M20 44 21 12Q22 8 26 11L48 28z', k) + p('M26 34 27 20 38 28z', i)), long = (k, i) => two(() => e(37, 18, 9, 23, k, ' transform="rotate(-8 37 18)"') + e(37, 18, 4.500, 16, i, ' transform="rotate(-8 37 18)"'));
  const head = f => e(50, 58, 35, 32, f), beak = (f, w = 9) => p(`M${50 - w} 64Q50 58 ${50 + w} 64 50 ${64 + w * 1.300} ${50 - w} 64z`, f), nose = (f = D, a = 5, b = 3.500) => e(50, 64, a, b, f), smile = line('M43 70q3.500 5 7 0 3.500 5 7 0', D, 2.500), whisk = two(() => line('M24 65 12 62M24 70 13 72', D, 2)), tummy = f => e(50, 70, 17, 13, f), feel = k => two(() => line('M42 30Q38 16 29 13', k, 3) + c(29, 13, 4, k));
  // [뒤에 그릴 것, 머리, 얼굴 무늬, 코와 입]
  const A = [
    [round('#C9793F', '#FFD9B8'), '#E39A5B', p('M46 27h8l-2 18h-4z', '#9C5528') + two(() => e(31, 70, 11, 9, '#FFE3C6')), nose() + smile],
    [line('M50 26V14M50 14Q42 4 35 10M50 14Q58 4 65 10', '#A9DCD0', 5), '#9C93D8', p('M17 66Q50 80 83 66 78 90 50 90 22 90 17 66z', '#F3EFFF'), line('M41 70q9 8 18 0', D)],
    [two(() => p('M18 42 20 14 44 28z', '#A8744F')), '#C08A60', two(() => c(35, 56, 14, '#FFF1DC')), beak('#F5A53C', 6)],
    [long('#F7E9E4', '#FFB3C4'), '#FFF6F2', '', nose('#F47F97') + smile],
    [e(50, 50, 46, 38, '#5FAE7D') + line('M22 26 34 38M78 26 66 38M50 12V26', '#8FD0A6', 5), '#A9E0B4', '', line('M42 69q8 7 16 0', D)],
    ['', '#5D5470', p('M50 40Q30 30 25 52 22 84 50 87 78 84 75 52 70 30 50 40z', '#fff'), beak('#F9A93F', 7)],
    [tri('#EE8640', '#5B3A33'), '#F79A52', p('M16 62Q36 60 50 74 64 60 84 62 76 90 50 90 24 90 16 62z', '#FFF6EC'), nose() + smile],
    [round('#A9A3B5', '#F3D3DD', 18, 17, 42), '#BDB7C9', '', e(50, 65, 7, 10, '#4F4659') + line('M43 78q7 5 14 0', D, 2.500)],
    [Array.from({ length: 12 }, (_, i) => c((50 + 37 * Math.cos(i * Math.PI / 6)).toFixed(1), (56 + 35 * Math.sin(i * Math.PI / 6)).toFixed(1), 12, '#D9803A')).join(''), '#FBC668', tummy('#FFF0D0'), nose('#8A4A2B') + smile],
    [round('#8C6249', '#C79B7E', 8, 22, 36), '#A67A5D', e(50, 72, 22, 15, '#F6E3CF'), nose(D, 6, 4) + smile + whisk],
    [p('M8 66 14 52 6 44 18 38 14 26 27 26 28 13 39 19 45 7 52 17 62 8 65 20 77 15 76 28 88 29 84 41 95 47 87 54 92 66 80 80H20z', '#8D6650'), '#FCE0C0', '', nose() + smile],
    [two(() => e(20, 40, 21, 25, '#F9A0B5', ' transform="rotate(-24 20 40)"') + e(22, 76, 15, 15, '#FFCB6B') + c(18, 38, 8, '#FFE3EA')) + feel('#7B5A8E'), '#FFE3A6', '', line('M42 69q8 7 16 0', D)],
    [round('#4B414D', '#4B414D', 13, 22, 30), '#FFFFFF', two(() => e(34, 58, 11, 13, '#4B414D', ' transform="rotate(25 34 58)"')), nose() + smile],
    [line('M50 28Q46 14 54 10M52 28Q58 18 63 18', '#F0B92E', 5), '#FFD95C', '', e(50, 69, 14, 7, '#F78F3A') + line('M38 69q12 5 24 0', '#B85A1C', 2)],
    [round('#A793B8', '#F3C6D4', 9, 26, 30), '#BBA8CC', e(50, 74, 27, 17, '#DACBE6'), two(() => e(41, 69, 3, 4, '#7A6590')) + line('M38 80q12 6 24 0', D)],
    [two(() => line('M39 32V14', '#C98B3C', 5) + c(39, 12, 5.500, '#8F5B2B') + e(17, 42, 11, 6, '#F4C04E', ' transform="rotate(20 17 42)"')), '#FCD468', c(50, 34, 5, '#D99A3E') + two(() => c(24, 48, 5, '#D99A3E')) + e(50, 75, 20, 13, '#FFF0C9'), two(() => e(45, 71, 2, 2.500, '#8F5B2B')) + line('M42 78q8 5 16 0', D)],
    ['', '#7C6270', e(50, 73, 21, 14, '#C9AEB4'), e(50, 66, 9, 7, '#FF9DB2') + line('M43 78q7 5 14 0', D) + whisk],
    [p('M44 30Q46 10 62 8 58 20 64 32z', '#7FBFB6'), '#97D3CB', e(50, 76, 24, 12, '#F0FBF8'), line('M36 72q14 11 28 0', D)],
    ['', '#F6CF9B', two(() => p('M24 32Q4 32 8 62 12 76 22 70 30 56 32 36z', '#B97745')) + tummy('#FFF3DF'), nose(D, 6, 4.500) + smile + e(50, 78, 4, 5, '#F47F97')],
    [tri('#F2B45F', '#FFC9D3'), '#FBC577', line('M50 28V38M41 30l1 7M59 30l-1 7', '#D98A35', 4), nose('#F47F97', 4, 3) + smile + whisk],
    [round('#7E7078', '#D9CBD0', 11, 25, 30), '#A99CA3', p('M17 56Q34 40 50 54 66 40 83 56 76 74 60 68L50 64 40 68Q24 74 17 56z', '#584A55') + tummy('#F1E8EA'), nose() + smile],
    ['', '#F0DCC4', p('M16 52Q18 26 50 26 82 26 84 52 66 40 50 48 34 40 16 52z', '#A9633D') + two(() => c(27, 71, 6, '#6B4437')), beak('#5B4650', 5)],
    [feel('#4B3A44'), '#F2606A', p('M18 48Q24 26 50 26 76 26 82 48 50 36 18 48z', '#4B3A44') + two(() => c(24, 62, 5, '#4B3A44') + c(36, 82, 5, '#4B3A44')), line('M42 69q8 7 16 0', D)],
    [p('M14 70Q4 92 18 92 28 92 28 82 32 98 42 92 46 88 50 92 54 88 58 92 68 98 72 82 72 92 82 92 96 92 86 70z', '#F07F93'), '#FA97A8', two(() => c(33, 36, 4, '#FFC2CC')) + c(50, 31, 3.500, '#FFC2CC'), e(50, 71, 5, 6, '#B63F58')]];
  const eyes = two(() => e(35, 57, 5.500, 7, D) + c(37, 54, 2.300, '#fff')), light = b => [12, 16, 20].includes(b);
  return (b, a) => { const [back, f, mark, mouth] = A[b] || A[12], ring = light(b) ? two(() => c(35, 57, 8.500, '#fff')) : ''; return `<svg viewBox="-6 -4 112 112" aria-hidden="true">${c(50, 52, 54, FACE_BG[(a | 0) % 6])}<g transform="translate(5 7) scale(.9)">${back}${head(f)}${mark}${ring}${eyes}${two(() => e(23, 69, 5.500, 4, '#FF8FA3', ' opacity=".55"'))}${mouth}</g></svg>`; };
})();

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
