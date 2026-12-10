import * as fs from 'node:fs';
const read=p=>fs.readFileSync(p,'utf8');
fs.mkdirSync('dist/server',{recursive:true});
const model=[read('model.js'),read('plans.js').replace(/^import .*?;\s*/,'')].join('\n').replaceAll('export ','');
const references='const marketData='+JSON.stringify(JSON.parse(read('reference-data.json')))+';';
const page=read('index.html').replace('/* CSS */',read('style.css')+'\n'+read('reference.css')).replace('// CLIENT',()=>model+'\n'+references+'\n'+read('client.js')+'\n'+read('reference-ui.js')+'\n'+read('plan-ui.js')+'\n'+read('budget-ui.js')+'\n'+read('budget-export.js'));
const worker=references+'\n'+read('reference-fetch.js')+'\n'+model+'\n'+read('worker.js').replace(/^(?:import [^\n]+;\s*)+/,'')+'\nconst page='+JSON.stringify(page)+';\n'+read('serve.js');
fs.writeFileSync('dist/server/index.js',worker);

fs.mkdirSync('dist/public',{recursive:true});
fs.writeFileSync('dist/public/index.html',page);
fs.copyFileSync('node_modules/exceljs/dist/exceljs.min.js','dist/public/exceljs.min.js');
