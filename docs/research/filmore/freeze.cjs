const {baseline,predict,renderSheet}=require('./model.js')
const fs=require('node:fs')
const files={'prediction.json':JSON.stringify({input:baseline,expected:predict(baseline),
 rubric:'Compare listing fields separately from spatial hypotheses. Counts and categories exact. Dimensions and area within 5% of reference. Skip ambiguous or missing values. Street observer left/right. Zones by center in front/rear half. Width and depth are maximum exterior spans of dwelling excluding garage and open porches. Entry thirds by door center.'},null,2)}
for(const [i,name] of ['C101','A101','A102'].entries())files[name+'.svg']=renderSheet(baseline,i)
for(const [name,data] of Object.entries(files)){
 const path=__dirname+'/'+name
 if(process.argv.includes('--verify'))require('node:assert/strict').equal(fs.readFileSync(path,'utf8'),data)
 else fs.writeFileSync(path,data,{flag:'wx'})
}
