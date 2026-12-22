import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// The app page once said "80 activities" (written before the first release) next to app screens that add up to 300
// goals. The counts now have to match the topic data exported from the app, so the copy cannot drift from it again.
const root = new URL('../', import.meta.url);
const topics = JSON.parse(readFileSync(new URL('src/data/bridge-library-cards.json', root), 'utf8'));
const topicCount = topics.length;
const goalCount = topics.reduce((sum, topic) => sum + topic.lessons.length, 0);
const COPY = {
  ko: { counts: `${topicCount}개 주제와 ${goalCount}개 학습 목표`, audio: `낱말과 문장 음성 ${goalCount}개` },
  ja: { counts: `${topicCount}のテーマと${goalCount}の学習目標`, audio: `単語と文の音声${goalCount}個` },
  en: { counts: `${topicCount} topics and ${goalCount} learning goals`, audio: `${goalCount} word and sentence clips` },
};

for (const [lang, copy] of Object.entries(COPY)) test(`${lang}: the Korean Bridge page states the app's own topic and goal counts`, () => {
  const html = readFileSync(new URL(`dist/${lang}/apps/pipi-bridge/index.html`, root), 'utf8');
  assert.ok(html.includes(copy.counts), copy.counts);
  assert.ok(html.includes(copy.audio), copy.audio);
  const description = html.match(/<meta name="description" content="([^"]*)"/)[1];
  assert.ok(description.includes(String(topicCount)) && description.includes(String(goalCount)), description);
  assert.doesNotMatch(html, /80개 활동|80のアクティビティ|80 activities|300개 문장|300文|300 sentence/);
});
