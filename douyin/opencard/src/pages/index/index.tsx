import {useState} from 'react'
import {View, Text, Image} from '@tarojs/components'
import {createBand} from './rules'
import {bandPictures,groupNames,voices,lineFor} from './scene'
import './index.css'

function fresh(room:number){
 const g=createBand(Math.random,false)
 if(room)g.band.select([5,6,7,8,9])
 return g
}
export default function IndexPage(){
 const [g,set]=useState(()=>fresh(0))
 const [talk,say]=useState(-1)
 const [failed,fail]=useState(false)
 const [,update]=useState(0)
 const s=g.state,room=g.band.run.lineup.includes(6)?1:0
 const finish=s.early||s.turn===9,live=finish||s.turn>=6
 const last:any=s.history[s.history.length-1],end=finish?g.results()[0]:null
 const photo=bandPictures[room*2+(live?1:0)]
 const title=end?.title||last?.title||'今天先练哪一项？'
 const body=end?.body||last?.body||'三天，九次行动。点乐手听对白，试试连续给睦送两次黄瓜。'
 function toggle(){if(finish)set(fresh(1-room));else g.band.select(room?[0,1,2,3,4]:[5,6,7,8,9]);say(-1);fail(false);update(n=>n+1)}
 function act(k:string){say(-1);if(finish)set(fresh(room));else if(g.act(k))update(n=>n+1)}
 return <View className="widget-root"><View className="widget-body widget-adaptive" __lynx_timing_flag="__lynx_timing_actual_fmp">
 <View className="bar"><View className="disk"><View className="slot"/><View className="sticker"/></View>
 <Text className="filename">{finish?'演出报告':'三日排练'}</Text>
 <Text className="day">{finish?'LIVE END':'第 '+(1+Math.floor(s.turn/3))+' 天 · '+(3-s.turn%3)+' 步'}</Text>
 <View className="cam" onClick={toggle}><Text className="camLabel">{groupNames[room]+' ⇄'}</Text></View></View>
 <View className="room">
 {failed?<Text className="back">{groupNames[room]} 排练室</Text>:<Image className="picture" mode="aspectFill" src={photo} onError={()=>fail(true)}/>}
 <View className="hitbox">{voices[room].map((v,i)=><View key={v[1]} className="hit" onClick={()=>say(talk===i?-1:i)}/>)}</View>
 {talk>=0?<View className="speak" onClick={()=>say(-1)}><Text className="line">{lineFor(room,talk,live)}</Text></View>:<View className="bubble" onClick={()=>say(4)}><Text className="symbol">…</Text></View>}
 {finish&&<View className="stamp"><Text className="stampText">票根 {(end?.id??0)+1} / 30</Text></View>}</View>
 <View className="readings">{g.labels.map((name,i)=><View className="item" key={name}><View className="legend"><Text className="stat">{name}</Text><Text className={'num n'+i}>{s.stats[i]}</Text></View><View className="rail"><View className={'fill f'+i} style={{width:s.stats[i]+'%'}}/></View></View>)}</View>
 <View className="dialog"><View className="headline"><Text className="title">{title}</Text><Text className="ref">{finish?'谢幕':'排练 '+s.turn+'/9'}</Text></View>
 <View className="copy"><Text className="bodyText">{body}</Text></View>
 <View className="choices">{(finish?['again']:['close','play','wild','green']).map((k,i)=><View className={i%2?'key alt':'key'} key={k} onClick={()=>act(k)}><Text className="choice">{finish?'再排一次':g.secretFor(k)?'召唤！':g.actions[k][0]}</Text></View>)}</View></View>
 </View></View>
}
