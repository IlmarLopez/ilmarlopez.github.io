import { FLY_EVENT, flownOf } from '~/utils/journey/flight'
import { easeLoop, followPointer, type Point } from '~/utils/scene/ease'

const MAX_DEG = 3

const clamp = (value: number) => Math.min(1, Math.max(-1, value))

/**
 * Leans the first role card toward the pointer while the hero is in front. The lean fades as the card comes
 * forward, so it is flat by the time it is read and its link is pressed. Returns a function that undoes it.
 */
export function mountTilt(journey: HTMLElement): () => void {
  const pin = journey.querySelector<HTMLElement>('.viewport')
  const card = journey.querySelector<HTMLElement>('.plane[data-lead]')
  if (!pin || !card) return () => {}

  let shown = ''
  const render = ({ x, y, on }: Readonly<Point>) => {
    const strength = MAX_DEG * on * (1 - Math.min(1, flownOf(journey)))
    const rx = (-clamp((y / pin.offsetHeight) * 2 - 1) * strength).toFixed(2)
    const ry = (clamp((x / pin.offsetWidth) * 2 - 1) * strength).toFixed(2)
    if (shown === `${rx} ${ry}`) return
    shown = `${rx} ${ry}`
    card.style.setProperty('--rx', `${rx}deg`)
    card.style.setProperty('--ry', `${ry}deg`)
  }

  const loop = easeLoop(render)
  const unfollow = followPointer(pin, loop)
  const onFly = () => render(loop.now)
  journey.addEventListener(FLY_EVENT, onFly)
  return () => {
    unfollow()
    journey.removeEventListener(FLY_EVENT, onFly)
    card.style.removeProperty('--rx')
    card.style.removeProperty('--ry')
  }
}
