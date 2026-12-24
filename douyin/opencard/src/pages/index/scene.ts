export const bandPictures = ['https://lf-aihub.douyinpic.com/obj/developer/card_7722148834616773386_ext/7d842d34484b.webp', 'https://lf-aihub.douyinpic.com/obj/developer/card_7722148834616773386_ext/5fcb09feb06d.webp', 'https://lf-aihub.douyinpic.com/obj/developer/card_7722148834616773386_ext/eb92beb0350f.webp', 'https://lf-aihub.douyinpic.com/obj/developer/card_7722148834616773386_ext/576d26f93245.webp']
export const groupNames = ['MyGO!!!!!','Ave Mujica']
export const voices = [
 [
  ['千早爱音','我在海报上有多大？','这次也给我一个特写吧！'],
  ['椎名立希','灯没事吧？我说的是舞台灯。','先听灯把话说完。'],
  ['高松灯','明天的排练室也订好了吗？','这首歌，想唱给你们听。'],
  ['要乐奈','抹茶芭菲。加一份。','有趣。再弹一遍。'],
  ['长崎素世','没关系呀。我真的没关系。','这一次，我也想弹。']
 ],[
  ['若叶睦','……今天的黄瓜，很好。','我想把这首弹完。'],
  ['祐天寺若麦','没开直播呀。刚关。','这段能剪进花絮吧？'],
  ['三角初华','窗外已经能看到星星了。','第一句，由我来唱吧。'],
  ['丰川祥子','日程发过了。请查收附件。','请各位，按剧本来。'],
  ['八幡海铃','下个排练室就在隔壁。','安可？我还有五分钟。']
 ]
]
// The two rehearsal rooms are cameras on the same incident log.
const aveEvents=[6,9,10,12,13,15,19,21,31,32,34,35,37,38,43,46,50,52,53]
export function roomFor(id:number){return aveEvents.includes(id)?1:0}
export function lineFor(band:number,i:number,live:boolean){
 const v=voices[band][i]
 return v[0]+' · '+v[live?2:1]
}
export function getBandNotice(id:number,choice:number,chaos:number){
 const hints:Record<number,string[]> = {
  0:['回收站已清空 · 乐奈有备份','新建文件 · 真心话.txt'],
  1:['排班中 · 剩余 36500 天','已同步 · 明天见'],
  2:['立希.exe 已停止响应','驱动正常 · 灯已点亮'],
  3:['名单错误 · 查无此人','检测到新硬件 · 门铃'],
  4:['快递拦截失败','新建座位 · 靠近出口'],
  6:['直播中 · 47:00','加密成功 · 面具 × 2'],
  7:['芭菲补给完成','有趣程度 · 100%'],
  8:['对方撤回了一条消息','检测到第二间排练室'],
  9:['收到文件 · 黄瓜.jpg','对话时长 · 40:00'],
  11:['队服打印中 · 等 × 4','乐队数量异常'],
  12:['正在转接至你本人','服务评价 · ★★★★★'],
  13:['新增邮件 · 黄瓜 × 2','发现新成员 · 黄瓜'],
  15:['节目类型已修改','导出中 · 争吵.wav'],
  16:['无法删除 · 重要石头','旧乐谱已恢复'],
  17:['群聊数量 · 7','已进入面对面模式']
 }
 return (hints[id] && hints[id][choice])||(chaos>=75?'过载警告 · 请立即沟通':'')
}
