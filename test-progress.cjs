const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm')
const html=fs.readFileSync('ScanType.html','utf8')
const source=html.split('// BEGIN LOCAL PROFILE MODEL')[1].split('// END LOCAL PROFILE MODEL')[0]
const api=()=>vm.runInNewContext(source+'\n;({newProfile,cleanProfile,wordUnlocks,WordLedger,trainAttempt,encodeID,decodeID,ID_PREFS,segmentWords})')
const a=api()
let passed=0
function test(label,fn){fn();passed++;console.log('PASS '+label)}
test('newly appended completed words; Unicode and punctuation',()=>{
 const l=new a.WordLedger();let t='',w=0,c=0
 for(const char of 'bonjour dünya! hello\n'){const v=l.edit(t,t.length,t.length,char,true);t+=char;w+=v.words;c+=v.characters}
 assert.equal(w,3);assert.equal(c,[...'bonjour dünya! hello\n'].length)
})
test('paste, reopen, editing and undo-like replacement do not count words',()=>{
 const l=new a.WordLedger();let t='imported words';assert.equal(l.edit('',0,0,t,false).words,0)
 assert.equal(l.edit(t,0,1,'I',true).words,0)
 const copy=new a.WordLedger({frontier:t.length});assert.equal(copy.edit(t,t.length,t.length,' ',true).words,0)
 assert.equal(copy.edit(t,t.length-5,t.length,'',false).words,0)
 assert.equal(copy.edit(t.slice(0,-5),t.length-5,t.length-5,'words ',true).words,0)
})
test('recommendation requires two good intervals; low accuracy slowdown; consent separate',()=>{
 const t=a.newProfile().training;let report
 for(let i=0;i<50;i++)report=a.trainAttempt(t,true)
 assert.equal(report.recommend,null);assert.equal(t.velocity,1)
 for(let i=0;i<50;i++)report=a.trainAttempt(t,true)
 assert.equal(report.recommend,'increase');assert.equal(t.velocity,1)
 t.cooldown=3;t.streak=0
 for(let i=0;i<50;i++)report=a.trainAttempt(t,true)
 assert.equal(report.recommend,null);assert.equal(t.cooldown,2)
 t.cooldown=0;for(let i=0;i<20;i++)a.trainAttempt(t,false);for(let i=0;i<50;i++)report=a.trainAttempt(t,true)
 assert.equal(report.recommend,'decrease');assert.ok(report.accuracy<.85)
})
test('advanced uses longer intervals and smaller suggestion',()=>{let t=a.newProfile().training;t.status='completed';t.advanced='active';let r;for(let i=0;i<200;i++)r=a.trainAttempt(t,true,true);assert.equal(t.advancedIntervals,2);assert.equal(r.multiplier,1.025)})
test('word milestone crossings unlock all once',()=>{const p=a.newProfile();p.stats.words=5000;p.stats.characters=30000;assert.equal(a.wordUnlocks(p).length,6);assert.equal(a.wordUnlocks(p).length,0)})
test('portable ID restores offline in fresh context',()=>{
 const p=a.newProfile();p.stats.words=5000;p.stats.characters=30000;p.stats.bestWpm=12.34;p.stats.activeMs=12345678;p.training.velocity=1.5125;p.training.previous=1.44;p.training.status='completed';p.achievements.push('training-flash');a.wordUnlocks(p)
 p.prefs={mode:'precision',theme:'reef',reverse:.75,safety:18,snow:false,threshold:500};p.privateDocument='never encode this';p.stats.days={'2026-12-23':12}
 const code=a.encodeID(p), fresh=api(),result=fresh.decodeID(code.toLowerCase())
 assert.equal(result.stats.words,5000);assert.equal(result.training.velocity,1.5125);assert.equal(result.stats.activeMs,12345678);assert.equal(result.training.status,'completed');assert.equal(result.prefs.safety,18);assert.equal(result.prefs.snow,false);assert.equal(result.achievements.length,7);assert.equal(result.privateDocument,undefined);assert.equal(result.stats.days['2026-12-23'],undefined)
 assert.equal(fresh.encodeID(result),code)
 console.log('portable code length:',code.length)
})
test('corrupt, oversized, unsupported and inconsistent codes rejected',()=>{
 const p=a.newProfile(),code=a.encodeID(p)
 assert.throws(()=>a.decodeID(code.slice(0,-2)+'ZZ'))
 assert.throws(()=>a.decodeID('ST3-'+code.slice(4)))
 assert.throws(()=>a.decodeID('ST2-'+''.padEnd(1500,'A')))
 p.stats.words=5000;p.stats.characters=10000;assert.throws(()=>a.decodeID(a.encodeID(p)))
})
test('ST3 gaze counters and preferences restore; local calibration does not transfer',()=>{
 const p=a.newProfile();p.stats.words=1;p.stats.characters=8;a.wordUnlocks(p);p.gaze.direct.words=1;p.gaze.direct.characters=8;p.gaze.direct.selections=10;p.gaze.direct.fixationMs=9000;p.gaze.direct.intervalAttempts=5;p.gaze.direct.intervalCorrect=4;p.gaze.direct.attempts=5;p.gaze.direct.correct=4;p.gaze.prefs.dwell=700;p.gaze.prefs.targetScale=1.15;p.gaze.calibration={face:'private'};p.achievements.push('gaze-first-direct');
 const code=a.encodeID(p),r=api().decodeID(code);assert.ok(code.startsWith('ST3-'));assert.equal(r.gaze.direct.words,1);assert.equal(r.gaze.prefs.dwell,700);assert.equal(r.gaze.prefs.targetScale,1.15);assert.equal(r.gaze.calibration,undefined);assert.ok(r.achievements.includes('gaze-first-direct'))
})
console.log('PROGRESS '+passed+' tests passed')

