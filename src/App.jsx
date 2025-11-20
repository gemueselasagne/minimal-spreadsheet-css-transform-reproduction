import { useLayoutEffect, useMemo, useRef, useState } from 'react'
import Spreadsheet from 'react-spreadsheet'
import './App.css'

const MIN_SCALE = 0.5
const MAX_SCALE = 2
const SCALE_STEP = 0.1
const ROW_COUNT = 100
const COLUMN_COUNT = 50

function App() {
  const [scale, setScale] = useState(1)
  const sheetRef = useRef(null)
  const [sheetSize, setSheetSize] = useState({ width: 0, height: 0 })

  const data = useMemo(
    () =>
      Array.from({ length: ROW_COUNT }, (_, rowIndex) =>
        Array.from({ length: COLUMN_COUNT }, (_, columnIndex) => ({
          value:
            rowIndex === 0
              ? `Column ${columnIndex + 1}`
              : `R${rowIndex + 1}-C${columnIndex + 1}`,
        }))
      ),
    []
  )

  const updateScale = (direction) => {
    setScale((current) => {
      const next =
        direction === 'in'
          ? Math.min(MAX_SCALE, current + SCALE_STEP)
          : Math.max(MIN_SCALE, current - SCALE_STEP)
      return Number(next.toFixed(2))
    })
  }

  useLayoutEffect(() => {
    const node = sheetRef.current
    if (!node || typeof ResizeObserver === 'undefined') {
      return
    }

    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect
      setSheetSize({ width, height })
    })
    observer.observe(node)
    setSheetSize({
      width: node.offsetWidth,
      height: node.offsetHeight,
    })

    return () => {
      observer.disconnect()
    }
  }, [])

  const scaledDimensions = useMemo(() => {
    const width = sheetSize.width * scale
    const height = sheetSize.height * scale
    return {
      width: Number.isFinite(width) && width > 0 ? width : undefined,
      height: Number.isFinite(height) && height > 0 ? height : undefined,
    }
  }, [scale, sheetSize.height, sheetSize.width])

  return (
    <div className="app-shell">
      <div className="demo-container">
        <div className="controls">
          <button onClick={() => updateScale('out')} aria-label="Zoom out">
            −
          </button>
          <span className="zoom-indicator">{Math.round(scale * 100)}%</span>
          <button onClick={() => updateScale('in')} aria-label="Zoom in">
            +
          </button>
        </div>
        <div className="sheet-wrapper">
          <div
            className="sheet-scale"
            style={{
              width: scaledDimensions.width,
              height: scaledDimensions.height,
            }}
          >
            <div
              ref={sheetRef}
              className="sheet-inner"
              style={{ transform: `scale(${scale})` }}
            >
              <Spreadsheet data={data} />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default App
