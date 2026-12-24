import {useState,useRef,useCallback} from 'react'
import {View,Text,Image,Canvas} from '@tarojs/components'
import {useCardTaro,useReady,useDidShow,useDidHide,useUnload} from '@tarojs/taro'
import {navigateToMiniProgram} from '@open-dy/vibecoding-sdk-opencard/interest-card/runtime/opencard'
import {createBand} from './rules'
import {makeStage} from './stage'
import {actors} from './actors'
import {AVATARS} from './avatars'
import {groupNames,voiceById,lineForPerson} from './scene'
import './index.css'

const miniAppPreloadAppList = [APP_ID].filter((id) => id.length > 0)
const STAGE_SLOT_ORDER = [4, 0, 2, 1, 3]

type StageCanvasNode = {
  width: number
  height: number
  getContext(type: '2d'): CanvasRenderingContext2D | null
}
type CanvasQueryInfo = {
  node?: StageCanvasNode
  width?: number
  height?: number
}

function fresh(room: number) {
  const g = createBand(Math.random, false)
  if (room) g.band.select([5, 6, 7, 8, 9])
  return g
}

export default function IndexPage() {
  const [g, setG] = useState(() => fresh(0))
  const [talkId, setTalkId] = useState(-1)
  const [actor, setActor] = useState(4)
  const [compact, setCompact] = useState(false)
  const [compactPage, setCompactPage] = useState(0)
  const [canvasFailed, setCanvasFailed] = useState(false)
  const [, update] = useState(0)

  const taroRef = useRef<openCardTaro | undefined>(undefined)
  const readyRef = useRef(false)
  const shownRef = useRef(false)
  const activeRef = useRef(true)
  const preloadAttemptedRef = useRef(false)
  const cleanupRef = useRef<(() => void) | undefined>(undefined)
  const stageStateRef = useRef<any>({
    g,
    clock: 0,
    when: 0,
    ev: null,
    end: null,
    tap: null,
  })
  stageStateRef.current.g = g

  const tryPreloadMiniApps = useCallback(() => {
    if (preloadAttemptedRef.current || !readyRef.current || !shownRef.current) return
    const taro = taroRef.current
    if (!taro) return
    preloadAttemptedRef.current = true
    if (miniAppPreloadAppList.length === 0) return
    if (typeof taro?.preloadMiniApp !== 'function') return
    try {
      void Promise.resolve(taro.preloadMiniApp({ appList: miniAppPreloadAppList })).catch(() => undefined)
    } catch {
      // best-effort
    }
  }, [])

  const releaseCanvas = useCallback(() => {
    const stop = cleanupRef.current
    cleanupRef.current = undefined
    stop?.()
  }, [])

  const startCanvas = useCallback(() => {
    const taro = taroRef.current
    if (!taro || !readyRef.current || !activeRef.current || cleanupRef.current) return
    setCanvasFailed(false)
    let timer: ReturnType<typeof setTimeout> | undefined
    let observer: ReturnType<openCardTaro['createIntersectionObserver']> | undefined
    let waiting = false
    let observerAttempted = false

    const cancel = () => {
      if (timer !== undefined) clearTimeout(timer)
      observer?.disconnect?.()
    }
    cleanupRef.current = cancel

    const query = (misses = 0) => {
      if (cleanupRef.current !== cancel) return
      waiting = false
      if (timer !== undefined) clearTimeout(timer)
      const id = setTimeout(() => {
        if (cleanupRef.current !== cancel || timer !== id) return
        if (misses < 6) return query(misses + 1)
        releaseCanvas()
        setCanvasFailed(true)
      }, 220)
      timer = id

      const q = taro.createSelectorQuery() as unknown as {
        select(sel: string): {
          fields(opt: { node?: boolean; rect?: boolean; size?: boolean }): unknown
          boundingClientRect(): unknown
        }
        exec(cb: (res: unknown[]) => void): void
      }
      q.select('#card-stage').fields({ node: true, rect: true, size: true })
      q.select('.widget-root').boundingClientRect()
      q.exec((results) => {
        if (cleanupRef.current !== cancel || timer !== id) return
        const rootRect = results?.[1] as { height?: number } | undefined
        if (rootRect && typeof rootRect.height === 'number' && rootRect.height > 0) {
          setCompact(rootRect.height < 350)
        }
        const info = results?.[0] as CanvasQueryInfo | undefined
        if (!info?.node) return
        if (!info.width || !info.height) {
          clearTimeout(id)
          waiting = true
          const next = setTimeout(() => {
            if (timer === next) query()
          }, 1000)
          timer = next
          if (observerAttempted) return
          observerAttempted = true
          try {
            observer = taro.createIntersectionObserver?.({ thresholds: [0, 0.01] })
            observer?.relativeToViewport()
            observer?.observe('#card-stage', ({ intersectionRatio = 0 }) => {
              if (waiting && intersectionRatio > 0) query()
            })
          } catch {
            // fallback to timer re-check
          }
          return
        }
        releaseCanvas()
        try {
          const node = info.node
          node.width = 768
          node.height = 432
          const stage: any = makeStage(node, null, actors)
          let frameId: ReturnType<typeof setTimeout> | null = null
          let disposed = false
          let last = Date.now()

          const drawFrame = () => {
            if (disposed || !activeRef.current) return
            frameId = null
            try {
              const now = Date.now()
              const st = stageStateRef.current
              st.clock += Math.min(120, now - last) / 1000
              last = now
              const game = st.g
              const s = game.state
              const team = game.band.team()
              const finish = s.early || s.turn === 9
              const cur = finish ? st.end : null
              const age = st.clock - st.when
              const ev = cur ? null : st.ev
              const show = {
                team,
                live: null,
                age: cur ? age % 5 : age,
                ev,
                stats: cur ? [34, 78, 10] : team.stats,
                focus: 1,
                guest: cur ? null : s.visitor,
                riot: s.riot && !cur,
                left: cur ? cur.id === 6 : s.left,
                cucumis: cur?.id === 7 || !!ev?.cucumis,
                curtain: cur ? { ...cur, age: age % 5 } : null,
                tap: st.tap && st.clock - st.tap.time < 0.55 ? st.tap : null,
              }
              stage.draw(st.clock, ev?.fx === 'spring' && age < 4.5 ? st.when : Infinity, 42, show)
              if (!disposed && activeRef.current) {
                const idle = !finish && age > 2.5 && (!st.tap || st.clock - st.tap.time > 0.8)
                frameId = setTimeout(drawFrame, idle ? 60 : 42)
              }
            } catch (err) {
              console.warn('[opencard-stage] frame failed', err)
              disposed = true
              setCanvasFailed(true)
            }
          }
          drawFrame()
          cleanupRef.current = () => {
            disposed = true
            if (frameId !== null) {
              clearTimeout(frameId)
              frameId = null
            }
          }
        } catch (err) {
          console.warn('[opencard-stage] init failed', err)
          setCanvasFailed(true)
        }
      })
    }
    query()
  }, [releaseCanvas])

  useCardTaro((taro) => {
    taroRef.current = taro
    tryPreloadMiniApps()
    startCanvas()
    return () => {
      taroRef.current = undefined
      releaseCanvas()
    }
  })

  useReady(() => {
    readyRef.current = true
    tryPreloadMiniApps()
    startCanvas()
  })

  useDidShow(() => {
    shownRef.current = true
    activeRef.current = true
    tryPreloadMiniApps()
    startCanvas()
  })

  useDidHide(() => {
    activeRef.current = false
    releaseCanvas()
  })

  useUnload(() => {
    activeRef.current = false
    releaseCanvas()
  })

  const s = g.state
  const team = g.band.team()
  const room = g.band.run.lineup.includes(6) ? 1 : 0
  const finish = s.early || s.turn === 9
  const livePhase = finish || s.turn >= 6
  const last: any = s.history[s.history.length - 1]
  const end = finish ? g.results()[0] : null
  const title = end?.title || last?.title || '今天先练哪一项？'
  const body = end?.body || last?.body || '点乐手听吐槽，连送两次黄瓜解锁蔬菜乐队！'
  const leftSteps = finish ? 0 : 3 - (s.turn % 3)
  const seats: number[] = Array.isArray(team.seats) ? team.seats : []
  const showCompactStats = compact && compactPage === 1

  function toggleBand() {
    setTalkId(-1)
    const st = stageStateRef.current
    if (finish) {
      const nextG = fresh(1 - room)
      st.ev = null
      st.end = null
      st.when = st.clock
      setActor(1 - room ? 7 : 4)
      setG(nextG)
    } else {
      g.band.select(room ? [0, 1, 2, 3, 4] : [5, 6, 7, 8, 9])
      st.ev = null
      setActor(room ? 4 : 7)
      update((n) => n + 1)
    }
  }

  function act(k: string) {
    setTalkId(-1)
    if (compactPage !== 0) setCompactPage(0)
    const st = stageStateRef.current
    if (finish) {
      const nextG = fresh(room)
      st.ev = null
      st.end = null
      st.when = st.clock
      setActor(room ? 7 : 4)
      setG(nextG)
      return
    }
    const ev = g.act(k)
    if (!ev) return
    st.ev = ev
    st.when = st.clock
    setActor(ev.actor ?? (room ? 7 : 4))
    if (g.state.early || g.state.turn === 9) {
      st.end = g.results()[0]
    }
    update((n) => n + 1)
  }

  function tapPerson(personId: number) {
    if (personId < 0 || personId >= voiceById.length) return
    stageStateRef.current.tap = { i: personId, time: stageStateRef.current.clock }
    setActor(personId)
    setTalkId(talkId === personId ? -1 : personId)
  }

  function enterLanding() {
    const taro = taroRef.current
    if (!taro) return
    void navigateToMiniProgram(taro, {
      path: 'pages/index/index?room=' + room,
    })
  }

  const keyTone = ['k-rose', 'k-aqua', 'k-gold', 'k-lav']
  const keyGlyph = ['♥', '♪', '⚡', '❖']
  const stampLabel = '票根 ' + ((end?.id ?? 0) + 1) + ' / 30'

  return (
    <View className={compact ? 'widget-root is-compact' : 'widget-root'}>
      <View className="widget-body widget-adaptive" __lynx_timing_flag="__lynx_timing_actual_fmp">
        {/* Top console bar */}
        <View className={room === 1 ? 'bar is-opera' : 'bar'}>
          <View className="onair-dot" />
          <Text className="filename">{finish ? 'LIVE END' : '第' + (1 + Math.floor(s.turn / 3)) + '天 · ' + leftSteps + '步'}</Text>
          <View className="cam" onClick={toggleBand}>
            <Text className="camLabel">{groupNames[room] + ' ⇄'}</Text>
          </View>
          {compact && (
            <View className="page-pill" onClick={() => setCompactPage(compactPage === 0 ? 1 : 0)}>
              <Text className="page-pill-text">{compactPage === 0 ? '状态 ›' : '‹ 舞台'}</Text>
            </View>
          )}
        </View>

        {/* Live 2x Crisp Pixel Stage Canvas (kept mounted; hidden cleanly on compact Page 2) */}
        <View className={showCompactStats ? 'room is-hidden-stage' : 'room'}>
          <Canvas id="card-stage" type="2d" className="stage-canvas" />
          <View className="hitbox-wrap">
            <View className="hitbox-stage">
              {STAGE_SLOT_ORDER.map((orderIdx, slotIdx) => {
                const personId = team.order[orderIdx]
                return (
                  <View
                    key={'s-' + slotIdx}
                    className="hit"
                    ariaLabel={'互动成员' + (voiceById[personId]?.[0] || '')}
                    onClick={() => tapPerson(personId)}
                  />
                )
              })}
            </View>
            {!s.left && seats.length > 0 && (
              <View className="hitbox-front">
                <View className="hit-gap" />
                {seats.slice(0, 2).map((seatId, idx) => (
                  <View
                    key={'f-' + idx}
                    className="hit-seat"
                    ariaLabel={'互动观众' + (voiceById[seatId]?.[0] || '')}
                    onClick={() => tapPerson(seatId)}
                  />
                ))}
                <View className="hit-gap-r" />
              </View>
            )}
          </View>
          {talkId >= 0 && (
            <View className="speak" onClick={() => setTalkId(-1)}>
              <Text className="line">{lineForPerson(talkId, livePhase)}</Text>
            </View>
          )}
          {finish && (
            <View className="stamp" onClick={enterLanding}>
              <Text className="stampText">{stampLabel}</Text>
            </View>
          )}
          {canvasFailed && (
            <View className="retry-mask" onClick={startCanvas}>
              <Text className="retry-text">像素舞台加载中 · 点击重试</Text>
            </View>
          )}
        </View>

        {/* Compact Page 2: Dedicated readable status & story sheet (no cramped 10px/clipped text) */}
        {showCompactStats && (
          <View className="compact-stats-page">
            <View className="cs-list">
              {g.labels.map((name, i) => (
                <View className="cs-row" key={name}>
                  <View className="cs-head">
                    <View className={'m-dot d' + i} />
                    <Text className={'cs-name n' + i}>{name}</Text>
                    <Text className="cs-status">{g.status(i, team.stats)}</Text>
                    <Text className="cs-num">{String(team.stats[i])}</Text>
                  </View>
                  <View className="rail">
                    <View className={'fill f' + i} style={{ width: team.stats[i] + '%' }} />
                    <View className="ticks">
                      <View className="tick" />
                      <View className="tick" />
                      <View className="tick" />
                      <View className="tick" />
                      <View className="tick-end" />
                    </View>
                  </View>
                </View>
              ))}
            </View>
            <View className="cs-story">
              <Text className="cs-story-title">{title}</Text>
              <Text className="cs-story-body">{body}</Text>
            </View>
          </View>
        )}

        {/* Three Segmented Meters (standard full-size card only) */}
        {!compact && (
          <View className="readings">
            {g.labels.map((name, i) => (
              <View className="item" key={name}>
                <View className="legend">
                  <View className={'m-dot d' + i} />
                  <Text className={'stat n' + i}>{name}</Text>
                  <Text className="status-txt">{g.status(i, team.stats)}</Text>
                  <Text className="num">{String(team.stats[i])}</Text>
                </View>
                <View className="rail">
                  <View className={'fill f' + i} style={{ width: team.stats[i] + '%' }} />
                  <View className="ticks">
                    <View className="tick" />
                    <View className="tick" />
                    <View className="tick" />
                    <View className="tick" />
                    <View className="tick-end" />
                  </View>
                </View>
              </View>
            ))}
          </View>
        )}

        {/* Retro Console Desk */}
        <View className="desk">
          {!showCompactStats && (
            <View className="readout">
              <View className="portrait">
                <Image className="portrait-img" src={AVATARS[actor] || AVATARS[4]} mode="aspectFit" />
              </View>
              <View className="talk">
                <View className="headline">
                  {finish ? (
                    <View className="end-banner">
                      <Text className="end-banner-star">★</Text>
                      <Text className="end-banner-title">{title}</Text>
                      <Text className="end-banner-star">★</Text>
                    </View>
                  ) : (
                    <View className="title-row">
                      <View className={s.stats[2] >= 75 ? 'title-badge is-warn' : 'title-badge'}>
                        <Text className="title-badge-ch">{s.stats[2] >= 75 ? '!' : '♪'}</Text>
                      </View>
                      <Text className="title">{title}</Text>
                    </View>
                  )}
                  <Text className="ref">{finish ? '可续七日' : s.turn + '/9'}</Text>
                </View>
                <Text className="bodyText">{body}</Text>
              </View>
            </View>
          )}

          {/* Four-color 3D Arcade Keys */}
          <View className="choices">
            {finish ? (
              <View className="key k-gold" onClick={() => act('close')}>
                <View className="key-shine" />
                <View className="key-inner">
                  <View className="k-badge ico-star"><Text className="k-badge-ch">↻</Text></View>
                  <Text className="choice">再排一次</Text>
                </View>
              </View>
            ) : (
              [
                ['close', '靠近点'],
                ['play', '合奏'],
                ['wild', '整活'],
                ['green', '黄瓜'],
              ].map(([k, txt], idx) => {
                const isEgg = k === 'green' && g.secretFor('green')
                return (
                  <View
                    key={k}
                    className={'key ' + (isEgg ? 'k-coral' : keyTone[idx])}
                    onClick={() => act(k)}
                  >
                    <View className="key-shine" />
                    <View className="key-inner">
                      <View className={'k-badge ' + (isEgg ? 'ico-egg' : 'ico-' + idx)}>
                        <Text className="k-badge-ch">{isEgg ? '★' : keyGlyph[idx]}</Text>
                      </View>
                      <Text className="choice">{isEgg ? '蔬菜出道' : txt}</Text>
                    </View>
                  </View>
                )
              })
            )}
          </View>
        </View>
      </View>
    </View>
  )
}
