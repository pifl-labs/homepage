import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const page=dir=>readFileSync(new URL(`../src/pages/${dir}/pipi-hello/privacy.astro`,import.meta.url),'utf8').replace(/<[^>]+>/g,'');
// KanaSprout 1.1.3 keeps {mode, recheckAt, changeLocked, changeId} on the device and nothing the store gave it.
const required={
 ko:['시행일: 2026년 12월 26일','앱 1.1.3 버전부터','법이 요구하는 일부 지역에서만','연령 관련 법을 지키는 데만 사용합니다','달라지는 화면이나 기능은 없으며','회사 서버나 제3자에게 보내지 않습니다','스토어가 준 값은 저장하지 않습니다','성인, 13~17세, 13세 미만, 확인되지 않음','보호자 승인 대기 여부','알려 주지 않아도 모든 기능을','2026년 12월 26일 개정'],
 ja:['施行日: 2026年12月26日','バージョン1.1.3から','法律で求められる一部の地域でのみ','年齢に関する法律を守るためだけに使います','画面や機能が変わることはなく','当社サーバーや第三者に送ることもありません','ストアから受け取った値は保存しません','成人、13〜17歳、13歳未満、未確認','保護者の承認待ちかどうか','共有しなくても、すべての機能を','2026年12月26日改定'],
 en:['Effective Date: December 26, 2026','from app version 1.1.3','only in some regions where the law requires it','only to comply with age-related laws','No screen or feature changes with the result','do not send the age range to our servers or to any third party','We do not store the value the store gives','adult, 13 to 17, under 13, or not confirmed',"whether a guardian's approval is pending",'Every feature stays available without sharing it','Revised December 26, 2026'],
};
for(const [lang,phrases] of Object.entries(required)) test(`${lang}: the KanaSprout policy states the store age check and what stays on the device`,()=>{
 for(const text of [page(`${lang}/apps`),...(lang==='en'?[page('apps')]:[])]) for(const p of phrases) assert.ok(text.includes(p),p);
});
