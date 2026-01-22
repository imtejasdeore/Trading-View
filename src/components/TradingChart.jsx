import React, { useEffect, useRef, useState } from "react";
import { createChart } from "lightweight-charts";

const INTERVALS = [
  { label: "1m", value: "1m", limit: 1000 },
  { label: "5m", value: "5m", limit: 1000 },
  { label: "15m", value: "15m", limit: 1000 },
  { label: "1h", value: "1h", limit: 1000 },
  { label: "4h", value: "4h", limit: 1000 },
  { label: "1d", value: "1d", limit: 1000 },
];

export default function TradingChart() {
  const containerRef = useRef();
  const chartRef = useRef();
  const candleSeriesRef = useRef();
  const clickHandlerRef = useRef();
  const crosshairMoveHandlerRef = useRef();

  const [symbol, setSymbol] = useState("BTCUSDT");
  const [interval, setIntervalState] = useState("1h");

  const [data, setData] = useState([]); 
  const [status, setStatus] = useState("idle");
  const [useFallback, setUseFallback] = useState(false);

  // Replay
  const [startTime, setStartTime] = useState(null);
  const [currentShownTime, setCurrentShownTime] = useState(null);
  const [replayData, setReplayData] = useState([]);
  const [replayIndex, setReplayIndex] = useState(null);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(500);
  const playRef = useRef(null);

  // Drawing
  const [drawingMode, setDrawingMode] = useState(null);
  const [isDrawing, setIsDrawing] = useState(false);
  
  // Horizontal lines
  const [lines, setLines] = useState([]);
  const lineSeriesRefs = useRef([]);
  
  // Boxes
  const [boxes, setBoxes] = useState([]);
  const boxSeriesRefs = useRef([]);
  
  // Drawing state
  const drawingStartPoint = useRef(null);
  const tempLineSeriesRef = useRef(null);
  const tempBoxSeriesRef = useRef(null);

  // Initialize chart
  useEffect(() => {
    const container = containerRef.current;
    chartRef.current = createChart(container, {
      width: container.clientWidth,
      height: 520,
      layout: { backgroundColor: "#fff", textColor: "#000" },
      timeScale: { timeVisible: true, secondsVisible: false },
      rightPriceScale: { borderColor: "#efefef" },
      crosshair: { mode: 1 },
    });

    candleSeriesRef.current = chartRef.current.addCandlestickSeries({
      upColor: "#26a69a",
      downColor: "#ef5350",
      wickVisible: true,
    });

    chartRef.current.addHistogramSeries({
      color: "#26a69a",
      priceFormat: { type: "volume" },
      scaleMargins: { top: 0.8, bottom: 0 },
    });

    const handleResize = () => {
      if (chartRef.current && container) {
        chartRef.current.applyOptions({ width: container.clientWidth });
      }
    };
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (chartRef.current) {
        if (clickHandlerRef.current) {
          try {
            chartRef.current.unsubscribeClick(clickHandlerRef.current);
          } catch (e) {}
        }
        if (crosshairMoveHandlerRef.current) {
          try {
            chartRef.current.unsubscribeCrosshairMove(crosshairMoveHandlerRef.current);
          } catch (e) {}
        }
        chartRef.current.remove();
        chartRef.current = null;
      }
    };
  }, []);

  // Setup drawing handlers
  useEffect(() => {
    if (!chartRef.current) return;
    
    // Clean up previous handlers
    if (clickHandlerRef.current) {
      try {
        chartRef.current.unsubscribeClick(clickHandlerRef.current);
      } catch (e) {}
    }
    if (crosshairMoveHandlerRef.current) {
      try {
        chartRef.current.unsubscribeCrosshairMove(crosshairMoveHandlerRef.current);
      } catch (e) {}
    }

    const handleClick = (param) => {
      if (!param || !param.time || !param.point) return;

      // Drawing logic
      if (drawingMode === "line") {
        if (!isDrawing) {
          // Start drawing a line
          setIsDrawing(true);
          drawingStartPoint.current = { price: param.price, time: param.time };
          
          // Create temporary line
          tempLineSeriesRef.current = chartRef.current.addLineSeries({
            color: "rgba(41, 98, 255, 0.5)",
            lineWidth: 2,
            lineStyle: 2, // Dashed line
            priceLineVisible: false,
          });
          
          // Use different time values to avoid duplicate time error
          tempLineSeriesRef.current.setData([
            { time: param.time - 1, value: param.price },
            { time: param.time, value: param.price },
          ]);
        } else {
          // Finish drawing the line
          setIsDrawing(false);
          setDrawingMode(null);
          
          // Remove temporary line
          if (tempLineSeriesRef.current) {
            chartRef.current.removeSeries(tempLineSeriesRef.current);
            tempLineSeriesRef.current = null;
          }
          
          // Create permanent line
          const lineSeries = chartRef.current.addLineSeries({
            color: "#2962FF",
            lineWidth: 2,
            priceLineVisible: true,
            priceLineWidth: 1,
            priceLineStyle: 2,
          });
          
         if (data.length > 1 && drawingStartPoint.current && drawingStartPoint.current.price != null) {
  lineSeries.setData([
    { time: data[0].time, value: drawingStartPoint.current.price },
    { time: data[data.length - 1].time, value: drawingStartPoint.current.price },
  ]);
}

          
          // Store reference and line data
          lineSeriesRefs.current.push(lineSeries);
          if (drawingStartPoint.current && drawingStartPoint.current.price != null) {
  setLines(prev => [...prev, drawingStartPoint.current.price.toFixed(4)]);
}

          
          drawingStartPoint.current = null;
        }
        return;
      }

     if (drawingMode === "box" && tempBoxSeriesRef.current && drawingStartPoint.current && param.price != null) {
        if (!isDrawing) {
          // Start drawing a box
          setIsDrawing(true);
          drawingStartPoint.current = { price: param.price, time: param.time };
          
          // Create temporary box
          tempBoxSeriesRef.current = chartRef.current.addLineSeries({
            color: "rgba(76, 175, 80, 0.5)",
            lineWidth: 2,
            priceLineVisible: false,
          });
          
          // Initial box with unique time values
          tempBoxSeriesRef.current.setData([
            { time: param.time - 4, value: param.price },
            { time: param.time - 3, value: param.price },
            { time: param.time - 2, value: param.price },
            { time: param.time - 1, value: paraxm.price },
            { time: param.time, value: param.price },
          ]);
        } else {
          // Finish drawing the box
          setIsDrawing(false);
          setDrawingMode(null);
          
          // Remove temporary box
          if (tempBoxSeriesRef.current) {
            chartRef.current.removeSeries(tempBoxSeriesRef.current);
            tempBoxSeriesRef.current = null;
          }
          
          // Create permanent box
          const top = Math.max(drawingStartPoint.current.price, param.price);
          const bottom = Math.min(drawingStartPoint.current.price, param.price);
          const left = Math.min(drawingStartPoint.current.time, param.time);
          const right = Math.max(drawingStartPoint.current.time, param.time);
          
          const boxSeries = chartRef.current.addLineSeries({
            color: "#4CAF50",
            lineWidth: 2,
            priceLineVisible: false,
          });
          
          // Create box data with unique time values
          const boxData = [
            { time: left, value: top },
            { time: right, value: top },
            { time: right, value: bottom },
            { time: left, value: bottom },
            { time: left + 0.001, value: top }, // Slightly different time to avoid duplicates
          ];
          
          boxSeries.setData(boxData);
          boxSeriesRefs.current.push(boxSeries);
          
          setBoxes(prev => [...prev, { 
            left, 
            right, 
            top: top.toFixed(2), 
            bottom: bottom.toFixed(2) 
          }]);
          
          drawingStartPoint.current = null;
        }
        return;
      }

      // Replay logic (only if not in drawing mode)
      const clickedTime =
        typeof param.time === "number"
          ? param.time
          : Math.floor(param.time.getTime() / 1000);
      let idx = data.findIndex((c) => c.time === clickedTime);
      if (idx === -1) idx = data.findIndex((c) => c.time >= clickedTime);
      if (idx === -1) return;

      const chosenTime = data[idx].time;
      setStartTime(chosenTime);
      setCurrentShownTime(chosenTime);

      const sliced = data.slice(idx);
      setReplayData(sliced);
      setReplayIndex(0);

      candleSeriesRef.current.setData([data[idx]]);
    };

    const handleCrosshairMove = (param) => {
      if (!isDrawing || !param || !param.time || !param.point) return;
      
      if (drawingMode === "line" && tempLineSeriesRef.current && drawingStartPoint.current) {
        // Update temporary line with unique time values
        tempLineSeriesRef.current.setData([
          { time: drawingStartPoint.current.time - 1, value: drawingStartPoint.current.price },
          { time: param.time, value: param.price },
        ]);
      }
      
      if (drawingMode === "box" && tempBoxSeriesRef.current && drawingStartPoint.current) {
        // Update temporary box
        const top = Math.max(drawingStartPoint.current.price, param.price);
        const bottom = Math.min(drawingStartPoint.current.price, param.price);
        const left = Math.min(drawingStartPoint.current.time, param.time);
        const right = Math.max(drawingStartPoint.current.time, param.time);
        
        // Create box data with unique time values
        const boxData = [
          { time: left, value: top },
          { time: right, value: top },
          { time: right, value: bottom },
          { time: left, value: bottom },
          { time: left + 0.001, value: top }, // Slightly different time to avoid duplicates
        ];
        
        tempBoxSeriesRef.current.setData(boxData);
      }
    };

    clickHandlerRef.current = handleClick;
    crosshairMoveHandlerRef.current = handleCrosshairMove;
    
    chartRef.current.subscribeClick(handleClick);
    chartRef.current.subscribeCrosshairMove(handleCrosshairMove);

    return () => {
      if (chartRef.current) {
        if (clickHandlerRef.current) {
          try {
            chartRef.current.unsubscribeClick(clickHandlerRef.current);
          } catch (e) {}
        }
        if (crosshairMoveHandlerRef.current) {
          try {
            chartRef.current.unsubscribeCrosshairMove(crosshairMoveHandlerRef.current);
          } catch (e) {}
        }
      }
    };
  }, [data, drawingMode, isDrawing]);

  // Cancel drawing when mode changes
  useEffect(() => {
    if (!drawingMode && isDrawing) {
      setIsDrawing(false);
      
      // Clean up temporary drawing objects
      if (tempLineSeriesRef.current) {
        chartRef.current.removeSeries(tempLineSeriesRef.current);
        tempLineSeriesRef.current = null;
      }
      
      if (tempBoxSeriesRef.current) {
        chartRef.current.removeSeries(tempBoxSeriesRef.current);
        tempBoxSeriesRef.current = null;
      }
      
      drawingStartPoint.current = null;
    }
  }, [drawingMode, isDrawing]);

  // Load data (Binance/fallback) – existing logic intact
  useEffect(() => {
    setStatus("loading");
    setUseFallback(false);

    const limit = 1000;
    const url = `https://api.binance.com/api/v3/klines?symbol=${symbol}&interval=${interval}&limit=${limit}`;

    fetch(url)
      .then((res) => {
        if (!res.ok) throw new Error("Binance fetch failed");
        return res.json();
      })
      .then((json) => {
        const mapped = json.map((c) => ({
          time: Math.floor(c[0] / 1000),
          open: parseFloat(c[1]),
          high: parseFloat(c[2]),
          low: parseFloat(c[3]),
          close: parseFloat(c[4]),
          volume: parseFloat(c[5]),
        }));
        setData(mapped);
        setStatus("loaded");
        setUseFallback(false);

        if (startTime != null) {
          let newStartIndex = mapped.findIndex((c) => c.time >= startTime);
          if (newStartIndex === -1) newStartIndex = mapped.length - 1;
          const sliced = mapped.slice(newStartIndex);
          setReplayData(sliced);

          let resumeIndex = 0;
          if (currentShownTime != null) {
            const absoluteIndex = mapped.findIndex((c) => c.time >= currentShownTime);
            if (absoluteIndex !== -1) resumeIndex = Math.max(0, absoluteIndex - newStartIndex);
          }
          setReplayIndex(resumeIndex);

          const showIndex = Math.min(Math.max(newStartIndex + resumeIndex, 0), mapped.length - 1);
          const sliceToShow = mapped.slice(0, showIndex + 1);
          candleSeriesRef.current.setData(sliceToShow);
        } else {
          candleSeriesRef.current.setData(mapped);
          setReplayData([]);
          setReplayIndex(null);
        }
      })
      .catch((err) => {
        console.error("Binance load error:", err);
        fetch("/data/sample.json")
          .then((r) => r.json())
          .then((s) => {
            const mapped = s.map((c) => ({
              time: c.time,
              open: c.open,
              high: c.high,
              low: c.low,
              close: c.close,
              volume: c.volume,
            }));
            setData(mapped);
            setStatus("loaded-fallback");
            setUseFallback(true);

            if (startTime != null) {
              let newStartIndex = mapped.findIndex((c) => c.time >= startTime);
              if (newStartIndex === -1) newStartIndex = mapped.length - 1;
              const sliced = mapped.slice(newStartIndex);
              setReplayData(sliced);

              let resumeIndex = 0;
              if (currentShownTime != null) {
                const absoluteIndex = mapped.findIndex((c) => c.time >= currentShownTime);
                if (absoluteIndex !== -1) resumeIndex = Math.max(0, absoluteIndex - newStartIndex);
              }
              setReplayIndex(resumeIndex);

              const showIndex = Math.min(Math.max(newStartIndex + resumeIndex, 0), mapped.length - 1);
              const sliceToShow = mapped.slice(0, showIndex + 1);
              candleSeriesRef.current.setData(sliceToShow);
            } else {
              candleSeriesRef.current.setData(mapped);
              setReplayData([]);
              setReplayIndex(null);
            }
          })
          .catch((e) => {
            console.error("No fallback data", e);
            setStatus("error");
          });
      });
  }, [symbol, interval]);

  // Replay loop – unchanged
  useEffect(() => {
    if (playing && replayData.length > 0 && replayIndex != null) {
      if (replayIndex >= replayData.length - 1) {
        setPlaying(false);
        return;
      }
      playRef.current = setInterval(() => {
        setReplayIndex((prev) => {
          const next = prev + 1;
          if (next < replayData.length) {
            setCurrentShownTime(replayData[next].time);
            candleSeriesRef.current.update(replayData[next]);
            return next;
          } else {
            clearInterval(playRef.current);
            setPlaying(false);
            return prev;
          }
        });
      }, speed);
    } else {
      if (playRef.current) {
        clearInterval(playRef.current);
        playRef.current = null;
      }
    }
    return () => {
      if (playRef.current) {
        clearInterval(playRef.current);
        playRef.current = null;
      }
    };
  }, [playing, speed, replayData, replayIndex]);

  // Controls unchanged
  const handleStepForward = () => {
    if (!replayData || replayData.length === 0 || replayIndex == null) return;
    const next = Math.min(replayIndex + 1, replayData.length - 1);
    setReplayIndex(next);
    candleSeriesRef.current.update(replayData[next]);
    setCurrentShownTime(replayData[next].time);
  };

  const handleStepBack = () => {
    if (!replayData || replayData.length === 0 || replayIndex == null) return;
    const prev = Math.max(replayIndex - 1, 0);
    setReplayIndex(prev);
    candleSeriesRef.current.update(replayData[prev]);
    setCurrentShownTime(replayData[prev].time);
  };

  const handleReset = () => {
    setPlaying(false);
    setStartTime(null);
    setCurrentShownTime(null);
    setReplayData([]);
    setReplayIndex(null);
    candleSeriesRef.current.setData(data);
  };

  const handleSetLive = () => {
    setPlaying(false);
    setStartTime(null);
    setCurrentShownTime(null);
    setReplayData([]);
    setReplayIndex(null);
    candleSeriesRef.current.setData(data);
  };

  const clearAllDrawings = () => {
    // Clear lines
    lineSeriesRefs.current.forEach(series => {
      chartRef.current.removeSeries(series);
    });
    lineSeriesRefs.current = [];
    setLines([]);
    
    // Clear boxes
    boxSeriesRefs.current.forEach(series => {
      chartRef.current.removeSeries(series);
    });
    boxSeriesRefs.current = [];
    setBoxes([]);
  };

  return (
    <div>
      <div className="flex justify-between items-center mb-3">
        <div className="flex items-center gap-3">
          <div>
            <label className="text-xs text-gray-500">Symbol</label>
            <input
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
              className="ml-2 border px-2 py-1 rounded"
            />
          </div>

          <div>
            <label className="text-xs text-gray-500">Interval</label>
            <select
              value={interval}
              onChange={(e) => setIntervalState(e.target.value)}
              className="ml-2 border px-2 py-1 rounded"
            >
              {INTERVALS.map((it) => (
                <option key={it.value} value={it.value}>
                  {it.label}
                </option>
              ))}
            </select>
          </div>

          <div className="ml-4 flex gap-2">
            <button
              onClick={handleSetLive}
              className="px-3 py-1 bg-gray-100 rounded"
            >
              Live
            </button>
            <button
              onClick={() => {
                if (drawingMode === "line") {
                  setDrawingMode(null);
                } else {
                  setDrawingMode("line");
                }
              }}
              className={`px-3 py-1 rounded ${
                drawingMode === "line" 
                  ? "bg-blue-600 text-white" 
                  : "bg-blue-500 text-white"
              }`}
            >
              {drawingMode === "line" ? "Drawing Line..." : "+ Horizontal Line"}
            </button>
            <button
              onClick={() => {
                if (drawingMode === "box") {
                  setDrawingMode(null);
                } else {
                  setDrawingMode("box");
                }
              }}
              className={`px-3 py-1 rounded ${
                drawingMode === "box" 
                  ? "bg-green-600 text-white" 
                  : "bg-green-500 text-white"
              }`}
            >
              {drawingMode === "box" ? "Drawing Box..." : "+ Box"}
            </button>
            <button
              onClick={clearAllDrawings}
              className="px-3 py-1 bg-red-500 text-white rounded"
            >
              Clear Drawings
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button onClick={handleReset} className="px-3 py-1 bg-gray-100 rounded">
            Reset
          </button>
          <button
            onClick={() => {
              if (replayIndex == null && replayData.length > 0) {
                setReplayIndex(0);
                candleSeriesRef.current.update(replayData[0]);
                setCurrentShownTime(replayData[0].time);
              }
              setPlaying((p) => !p);
            }}
            className="px-3 py-1 bg-red-600 text-white rounded"
          >
            {playing ? "Pause" : "Play"}
          </button>
          <button onClick={handleStepBack} className="px-3 py-1 bg-gray-100 rounded">
            ◀
          </button>
          <button onClick={handleStepForward} className="px-3 py-1 bg-gray-100 rounded">
            ▶
          </button>
          <label className="text-xs text-gray-600 ml-2">Speed:</label>
          <select
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="ml-1 text-sm"
          >
            <option value={800}>Slow</option>
            <option value={500}>Normal</option>
            <option value={200}>Fast</option>
            <option value={80}>Turbo</option>
          </select>
        </div>
      </div>

      <div ref={containerRef} className="w-full border rounded" />

      <div className="mt-3 text-sm text-gray-700">
        <p>
          <strong>Status:</strong> {status}{" "}
          {useFallback ? "(using fallback sample data)" : ""}
        </p>
        <p>
          <strong>Replay start:</strong>{" "}
          {startTime != null
            ? new Date(startTime * 1000).toUTCString()
            : "not set"}
        </p>
        <p>
          <strong>Current shown candle:</strong>{" "}
          {currentShownTime != null
            ? new Date(currentShownTime * 1000).toUTCString()
            : "n/a"}
        </p>
        {lines.length > 0 && (
          <p>
            <strong>Horizontal Lines:</strong> {lines.join(", ")}
          </p>
        )}
        {boxes.length > 0 && (
          <p>
            <strong>Boxes:</strong> {boxes.map((b, i) => (
              <span key={i}>
                [{b.left}, {b.right}, {b.top}, {b.bottom}]
                {i < boxes.length - 1 ? ", " : ""}
              </span>
            ))}
          </p>
        )}
        <p className="text-xs text-gray-500">
          Instructions: Click a candle to pick a replay start time. Then use
          Play / Step / Reset. When you change timeframe, the player will remap
          the chosen start time. Click <span className="font-bold">+ Horizontal Line</span> or <span className="font-bold">+ Box</span> then click and drag on chart to draw.
        </p>
      </div>
    </div>
  );  
}