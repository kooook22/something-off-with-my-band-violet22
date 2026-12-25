const fs = require('node:fs'),path=require('node:path')
const read = name => fs.readFileSync(path.join(__dirname, name),'utf8')
const audio = Object.fromEntries(['cue','steps'].map(id=>[id,fs.readFileSync(path.join(__dirname,id+'.mp3')).toString('base64')]))
const files = ['encore','tour','game','motion','venues','curtain','scene','art','audio','concert','members','app']
const code = files.map(base=>read(base+'.js')).join('\n;\n')
const html = read('page.html').replace('/*CSS*/',()=>read('style.css'))
 .replace('/*DATA*/',()=> 'const cast='+JSON.stringify({...JSON.parse(read('cast.json')),...JSON.parse(read('stage-cast.json'))})+',audioData='+JSON.stringify(audio))
 .replace('/*SCRIPT*/',()=>code)
for(const mode of ['三日排练','七日巡演']){
  const body=html.replace('三日排练</title>',mode+'</title>').replace('/*MODE*/false',()=>String(mode==='七日巡演'))
  fs.writeFileSync(path.join(__dirname,'..',mode+'.html'),body)
  if(mode==='七日巡演'){
    fs.writeFileSync(path.join(__dirname,'..','..','index.html'),body)
  }
}
