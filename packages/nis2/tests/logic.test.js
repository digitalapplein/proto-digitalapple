const N = require('../source/short/logic.js');
let fail=0, n=0;
function eq(a,b,msg){n++; if(a!==b){fail++;console.log('FAIL',msg,'got',a,'want',b);}}
const all=v=>Object.fromEntries(N.QUESTIONS.map(q=>[q.id,v]));
// Scoring cut-offs (Excel B25/B26)
eq(N.score(all('yes')).stage.id,'largely','all yes');
eq(N.score(all('no')).stage.id,'not','all no');
eq(N.score(all('partly')).stage.id,'partly','all partly = 66.7%');
eq(N.score(all('notsure')).stage.id,'not','all not sure = 33%');
// exactly 80%: 24/30 -> 6 yes(18)+3 partly(6)+1 no(0) =24
let a=all('yes'); ['eff','sys','hyg'].forEach(k=>a[k]='partly'); a.bc='no';
eq(N.score(a).points,24,'24 pts'); eq(N.score(a).stage.id,'largely','80% boundary');
// exactly 50%: 15/30 -> 5 yes(15) + 5 no
a=all('no'); ['gov','sup','eff','sys','hyg'].forEach(k=>a[k]='yes');
eq(N.score(a).stage.id,'partly','50% boundary');
// 14/30 -> not
a=all('no'); ['gov','sup','eff','sys'].forEach(k=>a[k]='yes'); a.hyg='partly';
eq(N.score(a).points,14,'14 pts'); eq(N.score(a).stage.id,'not','46.7%');
// sections
a=all('yes'); a.inc='notsure'; a.bc='no';
const s=N.score(a); eq(s.sections[2].stage.id,'not','resp section 1/6'); eq(s.sections[0].stage.id,'largely','gov');
// Excel per-question Strong/Developing/Needs attention consistency: single area
eq(N.stageFor(3/3).id,'largely','area 3'); eq(N.stageFor(2/3).id,'partly','area 2'); eq(N.stageFor(1/3).id,'not','area 1');
// Scope (Excel F9/F11)
const sc=(e,t,sec,sup)=>N.scope({employees:e,turnover:t,sector:sec,supplier:sup}).id;
eq(sc('250+','gt50','energy','no'),'essential','annex I large');
eq(sc('50-249','10-50','transport','no'),'important','annex I medium');
eq(sc('250+','gt50','manufacturing','no'),'important','annex II large');
eq(sc('50-249','10-50','food','no'),'important','annex II medium');
eq(sc('10-49','le10','energy','no'),'outside','small annex I');
eq(sc('10-49','le10','energy','yes'),'supply','small supplier');
eq(sc('50-249','10-50','other','yes'),'supply','other sector supplier');
eq(sc('50-249','10-50','other','notsure'),'outside','supplier not sure -> outside (Excel F11)');
eq(sc('notsure','10-50','energy','no'),'review','staff not sure');
eq(sc('50-249','notsure','energy','no'),'review','turnover not sure');
eq(sc('50-249','10-50','notsure','yes'),'review','sector not sure');
eq(sc('10-49','10-50','energy','no'),'important','under 50 but turnover >10m = medium (conservative, no balance sheet)');
eq(sc('1-9','gt50','health','no'),'important','micro staff high turnover -> medium');
// Mapping
eq(N.solutionsFor('not').lead.key,'review','not lead'); eq(N.solutionsFor('partly').lead.key,'mdr','partly lead'); eq(N.solutionsFor('largely').lead.key,'soc','largely lead');
eq(N.solutionsFor('largely').more[0].why.startsWith('Under NIS2, customers'),true,'ssc largely why');
eq(N.solutionsFor('partly').more[1].why.startsWith('NIS2 makes'),true,'ssc partly why');
// CRM
eq(N.crmBusinessSize('10-49'),'10-249','crm map'); eq(N.crmBusinessSize('50-249'),'10-249','crm map2');
eq(N.QUESTIONS.length,10,'10 questions');
console.log(`${n-fail}/${n} passed`); process.exit(fail?1:0);
