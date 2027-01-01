// Offline viewer data. Reads only frozen outputs. Never runs the generator.
const fs=require('node:fs')
const read=name=>JSON.stringify(require('./blind/'+name+'.json'))
const data='const replica='+read('prediction')+'\nconst replicaModel='+read('model')+'\n'
const path=__dirname+'/replication.js'
if(process.argv.includes('--verify'))require('node:assert/strict').equal(fs.readFileSync(path,'utf8'),data)
else fs.writeFileSync(path,data)
