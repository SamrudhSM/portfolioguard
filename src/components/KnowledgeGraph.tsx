"use client";

import React, { useEffect, useState, useRef } from "react";
import dynamic from "next/dynamic";

// Force graph needs to be dynamically imported with ssr: false because it uses Canvas
const ForceGraph2D = dynamic(() => import("react-force-graph-2d"), { ssr: false });

type Node = {
  id: string;
  name: string;
  type: string;
  group: number;
};

type Link = {
  source: string;
  target: string;
  label: string;
};

type GraphData = {
  nodes: Node[];
  links: Link[];
};

export default function KnowledgeGraph({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const [data, setData] = useState<GraphData>({ nodes: [], links: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 0, height: 0 });
  const fgRef = useRef<any>();

  useEffect(() => {
    // Fetch graph data
    const fetchGraphData = async () => {
      try {
        const response = await fetch("http://localhost:8000/api/graph");
        if (!response.ok) throw new Error("Failed to fetch graph data");
        const result = await response.json();
        
        if (result.status === "success" && result.data.nodes.length > 0) {
          setData(result.data);
        } else {
          setError("Graph is empty or disconnected.");
        }
      } catch (err: any) {
        setError(err.message);
      } finally {
        setIsLoading(false);
      }
    };

    fetchGraphData();
  }, [refreshTrigger]);

  useEffect(() => {
    if (!containerRef.current) return;

    const updateDim = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const w = rect.width || containerRef.current.clientWidth || 800;
        const h = rect.height || containerRef.current.clientHeight || 400;
        
        setDimensions({ width: w, height: h });
      }
    };

    const resizeObserver = new ResizeObserver(() => {
      updateDim();
    });

    resizeObserver.observe(containerRef.current);
    
    // Slight delay to ensure flex layout is resolved
    setTimeout(updateDim, 100);

    return () => resizeObserver.disconnect();
  }, []);

  if (isLoading) {
    return (
      <div className="w-full h-full flex flex-col items-center justify-center">
        <span className="w-6 h-6 border-2 border-[#ff6600] border-t-transparent rounded-full animate-spin mb-2"></span>
        <span className="text-xs text-[#888] tracking-widest uppercase">Initializing Graph Uplink...</span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="w-full h-full flex items-center justify-center">
        <div className="bg-black/60 px-4 py-2 rounded-lg border border-[#333] text-center backdrop-blur-md">
          <span className="text-red-500 block text-sm font-bold tracking-widest uppercase mb-1">Uplink Failed</span>
          <span className="text-xs text-[#888] tracking-widest uppercase">{error}</span>
        </div>
      </div>
    );
  }

  const getNodeColor = (group: number) => {
    switch (group) {
      case 1: return "#ff6600"; // Countries (Orange)
      case 2: return "#44aaff"; // Companies (Blue)
      case 3: return "#44ff44"; // Sectors (Green)
      case 4: return "#ff4444"; // Events (Red)
      default: return "#888888";
    }
  };

  return (
    <div className="w-full h-full min-h-[300px] flex items-center justify-center overflow-hidden" ref={containerRef}>
      <ForceGraph2D
        ref={fgRef}
        width={dimensions.width || 800}
        height={dimensions.height || 400}
        graphData={data}
        nodeLabel="name"
        nodeColor={(node: any) => getNodeColor(node.group)}
        nodeRelSize={6}
        linkColor={() => "rgba(255, 255, 255, 0.2)"}
        linkDirectionalArrowLength={3.5}
        linkDirectionalArrowRelPos={1}
        linkCurvature={0.2}
        linkLabel="label"
        backgroundColor="#00000000" // transparent
        cooldownTicks={100}
        onEngineStop={() => fgRef.current?.zoomToFit(400, 20)}
        onNodeDragEnd={(node: any) => {
          node.fx = node.x;
          node.fy = node.y;
        }}
        nodeCanvasObjectMode={() => "replace"}
        nodeCanvasObject={(node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
          const label = node.name;
          const fontSize = Math.max(10 / globalScale, 3);
          const r = 6;

          // Draw circle
          ctx.beginPath();
          ctx.arc(node.x, node.y, r, 0, 2 * Math.PI);
          ctx.fillStyle = getNodeColor(node.group);
          ctx.fill();

          // Draw label below node
          ctx.font = `${fontSize}px monospace`;
          ctx.fillStyle = "#e0e0e0";
          ctx.textAlign = "center";
          ctx.textBaseline = "top";
          
          // Truncate long names
          const maxLen = 15;
          const displayLabel = label.length > maxLen ? label.substring(0, maxLen) + "..." : label;
          ctx.fillText(displayLabel, node.x, node.y + r + 2);
        }}
      />
    </div>
  );
}
