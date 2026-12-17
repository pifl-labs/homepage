import test from'node:test';import assert from'node:assert/strict';import fs from'node:fs';
const read=p=>fs.readFileSync(new URL('../'+p,import.meta.url),'utf8'),c=read('src/components/SpendingPaperLog.astro');
test('English route owns paper section using existing slot without shared edits',()=>{const s=read('src/pages/en/apps/pipi-spend/index.astro');assert.match(s,/SpendingPaperLog slot="before-showcase"/);for(const l of['ko','ja'])assert.doesNotMatch(read('src/pages/'+l+'/apps/pipi-spend/index.astro'),/SpendingPaperLog/);});
test('paper resource is separate, private and optional without account or upload',()=>{for(const s of['up to 18 expenses','on one page','without installing an app or creating an account','Keep filled pages private','no upload is provided','not an app screen or a new app feature'])assert(c.includes(s));assert.doesNotMatch(c,/<form|<input|<script|<iframe|https:\/\/graph\./);});
test('resource CTA names, types, download and title are accessible',()=>{assert(c.includes('aria-labelledby="spend-paper-title"'));assert(c.includes('id="spend-paper-title"'));assert(c.includes('type="application/pdf"'));assert(c.includes('download="payday-spending-log-en-a4.pdf"'));assert(c.includes('Open PDF (A4)'));assert(c.includes('Text version'));});
test('English artifacts exist with no forced truncation',()=>{for(const n of['payday-spending-log-en-a4.pdf','payday-spending-log-en.txt','payday-spending-log-en-OFL.txt'])assert(fs.statSync(new URL('../public/assets/printables/'+n,import.meta.url)).size>100);assert.doesNotMatch(c,/text-overflow\s*:\s*ellipsis|max-height|overflow\s*:\s*hidden/);});
test('resource scoped styles retain responsive wrapping and existing tokens',()=>{for(const s of['min-width: 0','flex-wrap: wrap','max-width: 100%','min-height: 44px','var(--bg-card)','var(--text-secondary)'])assert(c.includes(s));});
test('README preserves separate paper and current optional app cost boundaries',()=>{const s=read('README.md').split('## Free payday spending log')[1];for(const x of['record up to 18 expenses','keep completed pages private','not an app screenshot','Contains ads','one-time Pro purchase, no subscription','financial outcomes are unverified'])assert(s.includes(x));});

test('both paper sizes are labeled and provide exact independent downloads',()=>{
  for(const [file,label] of [['payday-spending-log-en-a4.pdf','Open PDF (A4)'],['payday-spending-log-en-letter.pdf','Open PDF (US Letter)']]){
    assert(c.includes(`href="/assets/printables/${file}" type="application/pdf" hreflang="en" download="${file}">${label}</a>`));
  }
  assert.match(read('public/assets/printables/payday-spending-log-en-letter.pdf'),/\/MediaBox\s*\[\s*0\s+0\s+612\s+792\s*\]/);
  assert.doesNotMatch(c,/white-space\s*:\s*nowrap/);
  assert(c.includes('English PDFs. One page per file.'));
});
