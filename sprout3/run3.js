// Run a .sp file: node run3.js examples/tour.sp (add any third argument to see the JavaScript stack of an error)
const S=require('./sprout3.js'),fs=require('fs');
if(!process.argv[2]){console.log('usage: node run3.js file.sp');process.exit(2)}
const src=fs.readFileSync(process.argv[2],'utf8');
try{const c=S.load(src);c.run(S.BANG)}catch(e){console.log('ERROR'+(e.line?' line '+e.line:'')+': '+S.errorText(e));if(process.argv[3])console.log(e.stack);process.exitCode=1}
