export const groupNames = ['MyGO!!!!!', 'Ave Mujica']

// Indexed by canonical member ID (0..9) so stage & audience taps always match the right character.
export const voiceById: [string, string, string][] = [
  ['长崎素世', '没关系呀。我真的没关系。', '这一次，我也想弹。'],
  ['椎名立希', '灯没事吧？我说的是舞台灯。', '先听灯把话说完。'],
  ['高松灯', '明天的排练室也订好了吗？', '这首歌，想唱给你们听。'],
  ['要乐奈', '抹茶芭菲。加一份。', '有趣。再弹一遍。'],
  ['千早爱音', '我在海报上有多大？', '这次也给我一个特写吧！'],
  ['若叶睦', '……今天的黄瓜，很好。', '我想把这首弹完。'],
  ['丰川祥子', '日程发过了。请查收附件。', '请各位，按剧本来。'],
  ['三角初华', '窗外已经能看到星星了。', '第一句，由我来唱吧。'],
  ['八幡海铃', '下个排练室就在隔壁。', '安可？我还有五分钟。'],
  ['祐天寺若麦', '没开直播呀。刚关。', '这段能剪进花絮吧？'],
]

export function lineForPerson(personId: number, live: boolean): string {
  const v = voiceById[personId] || voiceById[4]
  return v[0] + ' · ' + v[live ? 2 : 1]
}
