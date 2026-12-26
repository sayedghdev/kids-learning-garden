const fs=require('fs'),assert=require('assert');
const babel=require(require('path').join(require('path').dirname(require.resolve('playwright')),'lib/transform/babelBundle.js'));
const html=fs.readFileSync('../distribution/v2.7.1/Yusef-Garden-2.7.1.html','utf8');
const source=html.split('<script>')[1].split('</script>')[0];
const ast=babel.babelParse(source,"game.js",false);let nodes=0;
function visit(n){if(!n||typeof n!=='object')return;if(n.type){nodes++;assert(!n.async,'async requires newer Chrome');assert(!['OptionalMemberExpression','OptionalCallExpression','AwaitExpression','ObjectMethod','ClassProperty'].includes(n.type),'new syntax '+n.type);assert(!(n.type==='CatchClause'&&!n.param),'optional catch');assert(!['??','??=','&&=','||=','**'].includes(n.operator),'new operator');if(n.type==='SpreadElement')assert(n.argument,'spread');}for(const k in n){if(k==='loc'||k==='extra'||k==='tokens'||k==='comments')continue;const v=n[k];if(Array.isArray(v))v.forEach(visit);else if(v&&typeof v==='object')visit(v)}}
visit(ast);assert(!html.includes('__WRITING_JS__'));assert(!html.includes('__RULES_JS__'));console.log('Legacy startup syntax audit OK ('+nodes+' AST nodes; this is not an Android device test)');
