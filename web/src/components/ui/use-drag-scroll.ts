import { useRef, type DragEvent, type MouseEvent, type PointerEvent } from 'react'

const DRAG_THRESHOLD = 5
const PRIMARY_BUTTON = 1

type Drag = { startX: number; startScrollLeft: number; pressed: boolean; moved: boolean }

export function useDragScroll() {
  const drag = useRef<Drag>({ startX: 0, startScrollLeft: 0, pressed: false, moved: false })

  function release() {
    drag.current.pressed = false
  }

  return {
    onPointerDown(event: PointerEvent<HTMLElement>) {
      const mouse = event.pointerType === 'mouse' && event.button === 0
      drag.current = { startX: event.clientX, startScrollLeft: event.currentTarget.scrollLeft, pressed: mouse, moved: false }
    },
    onPointerMove(event: PointerEvent<HTMLElement>) {
      const { startX, startScrollLeft, pressed, moved } = drag.current
      if (!pressed) {
        return
      }
      if ((event.buttons & PRIMARY_BUTTON) === 0) {
        release()
        return
      }
      const distance = event.clientX - startX
      if (!moved && Math.abs(distance) <= DRAG_THRESHOLD) {
        return
      }
      if (!moved) {
        drag.current.moved = true
        event.currentTarget.setPointerCapture(event.pointerId)
      }
      event.currentTarget.scrollLeft = startScrollLeft - distance
    },
    onPointerUp: release,
    onPointerCancel: release,
    onClickCapture(event: MouseEvent<HTMLElement>) {
      const fromPointer = event.detail > 0
      if (drag.current.moved && fromPointer) {
        event.preventDefault()
        event.stopPropagation()
      }
      drag.current.moved = false
    },
    onDragStart(event: DragEvent<HTMLElement>) {
      event.preventDefault()
    },
  }
}
