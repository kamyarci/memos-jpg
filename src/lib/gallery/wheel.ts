const pixelsPerLine = 100 / 3;

export function getMouseWheelDistance(event: WheelEvent, pageSize: number) {
  const { deltaMode, deltaX, deltaY } = event;

  if (event.ctrlKey || event.shiftKey || deltaX !== 0) return 0;
  if (deltaMode === WheelEvent.DOM_DELTA_LINE) return deltaY * pixelsPerLine;
  if (deltaMode === WheelEvent.DOM_DELTA_PAGE) return deltaY * pageSize;

  const { wheelDeltaY = 0 } = event as WheelEvent & { wheelDeltaY?: number };
  const isMouseWheel =
    wheelDeltaY !== 0 && wheelDeltaY % 120 === 0 && wheelDeltaY !== -3 * deltaY;

  return isMouseWheel ? deltaY : 0;
}
