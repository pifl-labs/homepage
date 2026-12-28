import type { Lang } from '../i18n/ui';

// Editorial questions for readers, not quotations, translations or simulated replies.
const questions: Record<string, Record<Lang, string>> = {
  meditations: {
    ko: '아침에 일어나기 싫은 날에도 나를 움직이게 하는 일은 뭘까?',
    ja: '朝、布団から出たくないときでも、これなら起きようと思えることは何だろう？',
    en: 'On a morning when I want to stay in bed, what feels worth getting up for?',
  },
  discourses: {
    ko: '면접 결과는 내 손에 없더라도, 면접을 앞둔 지금 내가 정할 수 있는 건 뭘까?',
    ja: '面接の結果は決められなくても、面接前の今、自分で決められることは何だろう？',
    en: 'I can’t decide who gets the job. What can I decide before the interview?',
  },
  enchiridion: {
    ko: '답장이 늦다는 사실에 나는 어떤 해석을 덧붙이고 있을까?',
    ja: '返事が遅いという事実に、私はどんな意味を付け足しているだろう？',
    en: 'Someone is slow to reply. What story am I adding to that fact?',
  },
  'letters-to-lucilius': {
    ko: '오늘 한 시간을 돌려받는다면 누구와 어떻게 보내고 싶을까?',
    ja: '今日の一時間を取り戻せるなら、誰とどう過ごしたい？',
    en: 'If I could reclaim one hour of today, who would I spend it with, and how?',
  },
  'on-the-shortness-of-life': {
    ko: '일정이 꽉 찬 오늘, 내가 원해서 잡은 약속은 몇 개일까?',
    ja: '今日の予定はぎっしり。でも、自分から入れたかった予定はいくつあるだろう？',
    en: 'My calendar is full. How many of today’s plans did I actually want to make?',
  },
  'plato-apology': {
    ko: '내가 안다고 자신했던 것을 모른다고 인정한 건 언제였을까?',
    ja: 'よく知っているつもりだったことを、実は知らないと認めたのはいつだろう？',
    en: 'When did I last admit I didn’t know something I thought I understood?',
  },
  'plato-euthyphro': {
    ko: '옳은 일이라서 칭찬할까, 사람들이 칭찬해서 옳아 보일까?',
    ja: '正しいから褒めるのか、それともみんなが褒めるから正しく見えるのか？',
    en: 'Do we praise an act because it’s right, or does it seem right because people praise it?',
  },
  'plato-meno': {
    ko: '답을 모르는 문제에서 정답을 만났다는 걸 어떻게 알아볼까?',
    ja: '答えを知らずに探し始めたら、見つけたときに正解だとどうして分かるのだろう？',
    en: 'If I don’t know the answer, how will I recognize it when I find it?',
  },
  'epicurus-letter-to-menoeceus': {
    ko: '꼭 필요하다고 여겼는데, 막상 없어도 즐거웠던 건 뭘까?',
    ja: 'なくても楽しかったのに、前は欠かせないと思っていたものは何だろう？',
    en: 'What did I once think I needed, only to find I was happy without it?',
  },
  'epicurus-sayings': {
    ko: '친구에게 도움을 받는 것과 부탁할 수 있다고 아는 것 중 무엇이 더 든든할까?',
    ja: '友人に助けてもらうことと、いつでも頼れると知っていること。どちらが心強い？',
    en: 'Which comforts me more: a friend’s help, or knowing I can ask for it?',
  },
  'nietzsche-aphorisms': {
    ko: '내가 즐겨 쓰는 한마디가 생각을 열어 줄 때와 가로막을 때는 언제일까?',
    ja: '好きな一言が考えるきっかけになるのはいつで、考えるのをやめる口実になるのはいつだろう？',
    en: 'When does my favorite saying spark a thought, and when does it stop me thinking?',
  },
  'nietzsche-gay-science': {
    ko: '오늘을 그대로 다시 살아야 한다면, 어떤 순간이 가장 반가울까?',
    ja: '今日をそっくりそのまま繰り返すなら、どの瞬間がいちばん待ち遠しい？',
    en: 'If I had to live this exact day again, which moment would I look forward to?',
  },
  'nietzsche-zarathustra': {
    ko: '남이 정한 규칙을 거절한 뒤, 그 자리에 어떤 규칙을 새로 세울까?',
    ja: '人が決めたルールに「ノー」と言った後、自分ならどんなルールを作るだろう？',
    en: 'After saying no to someone else’s rules, what rule would I make for myself?',
  },
};

export function readingQuestion(slug: string, lang: Lang) {
  return questions[slug]?.[lang];
}
