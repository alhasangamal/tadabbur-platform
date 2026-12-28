import React, { useState, useCallback, useEffect, useRef, useMemo } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { X, Search, RotateCcw, Plus, Minus, Maximize2, Database } from "lucide-react";
import { useQuranData } from "../context/QuranDataContext";
import GraphSidePanel from "../components/graph/GraphSidePanel";
import { getRelationLabel } from "../components/graph/relationLabels";
import PageLoader from "../components/common/PageLoader";
import { AnimatePresence, useReducedMotion } from "framer-motion";

// ─── Colors matching i-quran.com ───
const COL = {
  concept:   '#8b6914', // الله - gold
  prophet:   '#1856b0', Prophet: '#1856b0',
  person:    '#7432c9', Person: '#7432c9',
  character: '#7432c9', Character: '#7432c9',
  angel:     '#087e83',
  place:     '#0c7c5a', Place: '#0c7c5a',
  group:     '#944210', Group: '#944210',
  nation:    '#b84c0c',
  event:     '#b41340', Event: '#b41340',
  object:    '#9a7210',
  creature:  '#4a7510',
  book:      '#137a3a',
  default:   '#5a6577'
};
const LBL = {
  concept: 'مفهوم', prophet: 'نبي', Prophet: 'نبي',
  person: 'شخص', Person: 'شخص', character: 'شخصية', Character: 'شخصية',
  angel: 'ملاك', place: 'مكان', Place: 'مكان',
  group: 'جماعة', Group: 'جماعة', nation: 'قوم',
  event: 'حدث', Event: 'حدث', object: 'شيء',
  creature: 'مخلوق', book: 'كتاب', duration: 'مدة', jinn: 'جن', element: 'عنصر',
  structure: 'بناء', alias: 'اسم آخر', default: 'كيان'
};
// Node radii by type — like i-quran.com
const RAD = {
  concept: 10, prophet: 7, Prophet: 7,
  person: 5, Person: 5, character: 5, Character: 5,
  angel: 6, place: 5, Place: 5,
  group: 5, Group: 5, nation: 6,
  event: 4, Event: 4, object: 4,
  creature: 4, book: 5, default: 4
};

// Keeps loosely connected groups near the rest, and shapes the network like the screen
const gravity = (portrait) => {
  const [pullX, pullY] = portrait ? [0.3, 0.1] : [0.12, 0.24];
  let nodes = [];
  const force = (alpha) => nodes.forEach(n => {
    n.vx -= n.x * pullX * alpha;
    n.vy -= n.y * pullY * alpha;
  });
  force.initialize = (all) => { nodes = all; };
  return force;
};

const NO_NEIGHBOURS = new Set();
const INTRO_MS = 1400;
const endId = (end) => (typeof end === 'object' ? end.id : end);

// Circles never shrink below a readable size on screen, however far out the view is
const nodeRadius = (node, gs) => {
  const base = RAD[node.type] || RAD.default;
  return Math.max(base, (base * Math.min(Math.max(gs * 2.2, 0.35), 0.8)) / gs);
};

function hexRgb(h) {
  if (!h || typeof h !== 'string' || h[0] !== '#') return [128, 128, 128];
  return [parseInt(h.slice(1,3),16), parseInt(h.slice(3,5),16), parseInt(h.slice(5,7),16)];
}

export default function GraphPage() {
  const { graphData, graphLoading, graphError, refreshGraph, theme, lang, isRtl } = useQuranData();
  const [filteredData, setFilteredData] = useState(null);
  const [searchValue, setSearchValue] = useState("");
  const [selectedEntity, setSelectedEntity] = useState(null);
  const [showDropdown, setShowDropdown] = useState(false);
  const hoverNodeRef = useRef(null);
  const graphRef = useRef();

  const reducedMotion = useReducedMotion();
  const introStartRef = useRef(null);
  const fittedRef = useRef(false);

  const isLight = theme !== 'dark';

  // Process links to handle deduplication, bidirectional/multi-relationships with curvature
  const processedData = useMemo(() => {
    if (!graphData?.links) return graphData;
    const nodes = graphData.nodes; // Keep nodes as is
    
    // 1. Deduplicate Links (Don't repeat any relation between 2 entities with same label)
    const uniqueLinksMap = new Map();
    graphData.links.forEach(l => {
      const s = typeof l.source === 'object' ? l.source.id : l.source;
      const t = typeof l.target === 'object' ? l.target.id : l.target;
      const labelText = getRelationLabel(l, lang);
      // Sort source and target so direction doesn't duplicate the same relation
      const key = [s, t].sort().join('-') + '-' + labelText;
      if (!uniqueLinksMap.has(key)) {
        uniqueLinksMap.set(key, { ...l });
      }
    });
    const links = Array.from(uniqueLinksMap.values());
    
    // 2. Curvature (Put each different relation on a separate arrow)
    const linkGroups = {};
    links.forEach(l => {
      const s = typeof l.source === 'object' ? l.source.id : l.source;
      const t = typeof l.target === 'object' ? l.target.id : l.target;
      const pairId = [s, t].sort().join('-');
      if (!linkGroups[pairId]) linkGroups[pairId] = [];
      linkGroups[pairId].push(l);
    });

    Object.values(linkGroups).forEach(group => {
      if (group.length > 1) {
        group.forEach((l, i) => {
          const step = 0.7; // Distance between arrows
          const baseCurv = (i - (group.length - 1) / 2) * step;
          const s = typeof l.source === 'object' ? l.source.id : l.source;
          const t = typeof l.target === 'object' ? l.target.id : l.target;
          const isSorted = s < t;
          // Flip curvature for unsorted direction so opposite links separate correctly
          l.curvature = isSorted ? baseCurv : -baseCurv;
        });
      } else {
        group[0].curvature = 0;
      }
    });
    return { nodes, links };
  }, [graphData, lang]);

  // Who is connected to whom, computed once instead of on every frame
  const neighbours = useMemo(() => {
    const map = new Map();
    const add = (a, b) => {
      if (!map.has(a)) map.set(a, new Set());
      map.get(a).add(b);
    };
    processedData?.links?.forEach(l => {
      add(endId(l.source), endId(l.target));
      add(endId(l.target), endId(l.source));
    });
    return map;
  }, [processedData]);

  const visibleData = filteredData || processedData;

  // The best connected entities get their names placed first
  const labelOrder = useMemo(() => {
    const degree = (n) => neighbours.get(n.id)?.size || 0;
    return [...(visibleData?.nodes || [])].sort((a, b) => degree(b) - degree(a));
  }, [visibleData, neighbours]);

  // The canvas fills what the legend and the side panel leave free
  const [size, setSize] = useState(null);
  const observerRef = useRef(null);
  const canvasBoxRef = useCallback((el) => {
    observerRef.current?.disconnect();
    if (!el) return;
    observerRef.current = new ResizeObserver(([entry]) => {
      setSize({ width: entry.contentRect.width, height: entry.contentRect.height });
    });
    observerRef.current.observe(el);
  }, []);

  const hasSize = !!size;
  const portrait = hasSize && size.width < size.height;
  const fitPadding = hasSize && size.width < 640 ? 24 : 60;
  const ready = !graphLoading && !graphError && !!processedData?.nodes?.length;
  useEffect(() => {
    const graph = graphRef.current;
    if (!ready || !hasSize || !graph) return;
    graph.d3Force('charge').strength(-1500).distanceMax(1200);
    graph.d3Force('link').distance(150);
    graph.d3Force('gravity', gravity(portrait));
  }, [ready, hasSize, portrait]);

  const fit = useCallback((delay = 0) => {
    setTimeout(() => graphRef.current?.zoomToFit(reducedMotion ? 0 : 800, fitPadding), delay);
  }, [reducedMotion, fitPadding]);

  const showAll = useCallback(() => {
    setFilteredData(null);
    setSelectedEntity(null);
    fit(500);
    fit(2600);
  }, [fit]);

  // Build type counts for legend
  const typeCounts = {};
  if (processedData?.nodes) {
    processedData.nodes.forEach(n => {
      typeCounts[n.type] = (typeCounts[n.type] || 0) + 1;
    });
  }

  // Click — isolate & zoom
  const onNodeClick = useCallback((node) => {
    if (!node) return;
    setSelectedEntity(node);
    if (processedData) {
      const rl = processedData.links.filter(l => {
        const s = typeof l.source === 'object' ? l.source.id : l.source;
        const t = typeof l.target === 'object' ? l.target.id : l.target;
        return s === node.id || t === node.id;
      });
      const ids = new Set([node.id]);
      rl.forEach(l => {
        ids.add(typeof l.source === 'object' ? l.source.id : l.source);
        ids.add(typeof l.target === 'object' ? l.target.id : l.target);
      });
      setFilteredData({ nodes: processedData.nodes.filter(n => ids.has(n.id)), links: rl });
    }
    fit(700);
    fit(2600); // again once the smaller network has spread out
  }, [processedData, fit]);

  // Hover
  const onHover = useCallback((node) => { hoverNodeRef.current = node; }, []);

  // ─── NODE DRAWING (i-quran.com style) ───
  const drawNode = useCallback((node, ctx, gs) => {
    const c = COL[node.type] || COL[node.type?.toLowerCase()] || COL.default;
    const [cr, cg, cb] = hexRgb(c);
    const isSel = selectedEntity?.id === node.id;
    const isHov = hoverNodeRef.current?.id === node.id;
    const isHL = isSel || isHov;
    const focus = hoverNodeRef.current || selectedEntity;
    const isDim = focus && focus.id !== node.id && !(neighbours.get(focus.id) || NO_NEIGHBOURS).has(node.id);

    let r = nodeRadius(node, gs);
    if (isHL) r *= 1.25;

    // Nodes bloom outwards the first time the network appears
    if (!reducedMotion) {
      introStartRef.current ??= performance.now();
      const spread = Math.min(Math.hypot(node.x, node.y) / 1500, 1) * 0.6;
      const t = Math.min(Math.max((performance.now() - introStartRef.current) / INTRO_MS - spread, 0) / 0.4, 1);
      if (t === 0) return;
      r *= 1 - Math.pow(1 - t, 3);
    }

    ctx.save();
    if (isDim) ctx.globalAlpha = 0.15;

    // Glow
    if (isHL) {
      ctx.beginPath();
      ctx.arc(node.x, node.y, r * 2.8, 0, Math.PI * 2);
      const g = ctx.createRadialGradient(node.x, node.y, r * .3, node.x, node.y, r * 2.8);
      g.addColorStop(0, `rgba(${cr},${cg},${cb},.15)`);
      g.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
      ctx.fillStyle = g;
      ctx.fill();
    }

    // White fill
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = isLight ? '#fff' : '#151d30';
    ctx.fill();

    // Tint
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(${cr},${cg},${cb},${isHL ? .12 : .05})`;
    ctx.fill();

    // Border — thin colored
    ctx.beginPath();
    ctx.arc(node.x, node.y, r, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(${cr},${cg},${cb},${isHL ? .9 : .55})`;
    ctx.lineWidth = (isHL ? 2.5 : 1.5) / gs;
    ctx.stroke();

    ctx.restore();
  }, [selectedEntity, isLight, neighbours, reducedMotion]);

  // ─── LABELS: drawn last, skipping any that would cover another ───
  const drawLabels = useCallback((ctx, gs) => {
    const placed = [];
    const claim = (x, y, w, h) => {
      const pad = 3 / gs;
      const box = [x - w / 2 - pad, y - h / 2 - pad, x + w / 2 + pad, y + h / 2 + pad];
      if (placed.some(p => box[0] < p[2] && box[2] > p[0] && box[1] < p[3] && box[3] > p[1])) return false;
      placed.push(box);
      return true;
    };

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.lineJoin = 'round';

    const focus = hoverNodeRef.current || selectedEntity;
    const linked = focus ? neighbours.get(focus.id) || NO_NEIGHBOURS : null;
    const names = focus
      ? [focus, ...labelOrder.filter(n => n.id !== focus.id && linked.has(n.id))]
      : labelOrder;

    names.forEach(node => {
      if (node.x === undefined) return;
      const lbl = lang === 'ar' ? node.label : (node.name_en || node.label);
      if (!lbl) return;
      const isFocus = focus?.id === node.id;
      const fs = (isFocus ? 24 : 17) / gs;
      ctx.font = `700 ${fs}px Amiri, serif`;
      const y = node.y - nodeRadius(node, gs) * (isFocus ? 1.25 : 1) - fs * 0.65;
      if (!claim(node.x, y, ctx.measureText(lbl).width, fs)) return;
      ctx.strokeStyle = isLight ? 'rgba(248,246,241,.92)' : 'rgba(15,23,42,.92)';
      ctx.lineWidth = 4 / gs;
      ctx.strokeText(lbl, node.x, y);
      ctx.fillStyle = isLight ? '#1a1a2e' : '#e8edf5';
      ctx.fillText(lbl, node.x, y);
    });

    // Relation names only make sense around one entity
    if (focus) {
      const fs = 13 / gs;
      ctx.font = `600 ${fs}px 'IBM Plex Sans Arabic', sans-serif`;
      visibleData.links.forEach(link => {
        if (endId(link.source) !== focus.id && endId(link.target) !== focus.id) return;
        const at = link.labelPoint;
        const text = getRelationLabel(link, lang);
        if (!at || !text) return;
        const w = ctx.measureText(text).width + 16 / gs;
        const h = fs + 8 / gs;
        if (!claim(at.x, at.y, w, h)) return;
        ctx.beginPath();
        ctx.roundRect(at.x - w / 2, at.y - h / 2, w, h, h / 2);
        ctx.fillStyle = isLight ? 'rgba(255,255,255,.95)' : 'rgba(21,29,48,.95)';
        ctx.fill();
        ctx.strokeStyle = isLight ? 'rgba(192,186,174,.5)' : 'rgba(45,212,191,.2)';
        ctx.lineWidth = 0.6 / gs;
        ctx.stroke();
        ctx.fillStyle = isLight ? '#0f766e' : '#2dd4bf';
        ctx.fillText(text, at.x, at.y);
      });
    }
    ctx.restore();
  }, [selectedEntity, lang, isLight, labelOrder, neighbours, visibleData]);

  const paintPointerArea = useCallback((node, color, ctx, gs) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(node.x, node.y, nodeRadius(node, gs) + 4 / gs, 0, Math.PI * 2);
    ctx.fill();
  }, []);

  // ─── LINK DRAWING (Curved for multi-links) ───
  const drawLink = useCallback((link, ctx, gs) => {
    const s = link.source, e = link.target;
    if (typeof s !== 'object' || typeof e !== 'object') return;

    const dx = e.x - s.x;
    const dy = e.y - s.y;
    const d = Math.sqrt(dx*dx + dy*dy);
    if (d < 1) return;

    const ux = dx/d, uy = dy/d;
    const sr = nodeRadius(s, gs) + 1 / gs;
    const tr = nodeRadius(e, gs) + 1 / gs;
    if (d <= sr + tr) return;
    
    // Base points at node boundaries
    const x1 = s.x + ux*sr, y1 = s.y + uy*sr;
    const x2 = e.x - ux*tr, y2 = e.y - uy*tr;

    const curv = link.curvature || 0;
    
    const isHov = hoverNodeRef.current && (s.id === hoverNodeRef.current.id || e.id === hoverNodeRef.current.id);
    const isSel = selectedEntity && (s.id === selectedEntity.id || e.id === selectedEntity.id);
    const isHL = isHov || isSel;
    const anyFocus = hoverNodeRef.current || selectedEntity;
    const isDim = anyFocus && !isHL;

    ctx.save();

    // Determine path
    ctx.beginPath();
    let labelPoint = { x: (x1 + x2) / 2, y: (y1 + y2) / 2 };
    let control = labelPoint;
    let endTangent = { ux, uy };

    if (curv === 0) {
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
    } else {
      // Quadratic curve math
      // Offset midpoint by normal vector * curvature * distance
      const mx = (x1 + x2) / 2;
      const my = (y1 + y2) / 2;
      const nx = -uy, ny = ux;
      const cpX = mx + nx * d * curv;
      const cpY = my + ny * d * curv;
      control = { x: cpX, y: cpY };
      
      ctx.moveTo(x1, y1);
      ctx.quadraticCurveTo(cpX, cpY, x2, y2);
      
      // Label point at curve peak (t=0.5)
      labelPoint = {
        x: 0.25 * x1 + 0.5 * cpX + 0.25 * x2,
        y: 0.25 * y1 + 0.5 * cpY + 0.25 * y2
      };
      // Tangent at end (t=1)
      const tx = 2 * (x2 - cpX), ty = 2 * (y2 - cpY);
      const tl = Math.sqrt(tx*tx + ty*ty);
      endTangent = { ux: tx/tl, uy: ty/tl };
    }

    const linkColor = isDim 
      ? (isLight ? 'rgba(180,170,150,0.1)' : 'rgba(201,168,76,0.06)')
      : isHL 
        ? (isLight ? 'rgba(15,118,110,0.8)' : 'rgba(45,212,191,0.8)')
        : (isLight ? 'rgba(212,181,106,0.45)' : 'rgba(201,168,76,0.3)');
    
    ctx.strokeStyle = linkColor;
    if (isDim) {
      ctx.lineWidth = .4/gs;
    } else if (isHL) {
      ctx.lineWidth = 2.2/gs;
    } else {
      ctx.lineWidth = .9/gs;
    }
    ctx.stroke();

    // Arrowhead (Using tangent)
    if (!isDim) {
      const al = (isHL ? 8 : 5)/gs, aw = (isHL ? 4 : 2.5)/gs;
      ctx.beginPath();
      ctx.moveTo(x2, y2);
      ctx.lineTo(x2 - al*endTangent.ux + aw*endTangent.uy, y2 - al*endTangent.uy - aw*endTangent.ux);
      ctx.lineTo(x2 - al*endTangent.ux - aw*endTangent.uy, y2 - al*endTangent.uy + aw*endTangent.ux);
      ctx.closePath();
      ctx.fillStyle = ctx.strokeStyle; // Match line color exactly
      ctx.fill();
    }

    link.labelPoint = labelPoint; // drawLabels puts the relation name here

    // A light travels along the focused entity's relations, in their direction
    if (isHL && !reducedMotion) {
      const t = (performance.now() / 2200) % 1;
      const u = 1 - t;
      ctx.beginPath();
      ctx.arc(
        u * u * x1 + 2 * u * t * control.x + t * t * x2,
        u * u * y1 + 2 * u * t * control.y + t * t * y2,
        3 / gs, 0, Math.PI * 2
      );
      ctx.fillStyle = isLight ? '#d4af37' : '#fde047';
      ctx.fill();
    }

    ctx.restore();
  }, [selectedEntity, isLight, reducedMotion]);

  // Search
  const suggestions = searchValue && graphData?.nodes
    ? graphData.nodes.filter(n => (n.label?.includes(searchValue))).slice(0, 10)
    : [];

  if (graphLoading) {
    return <PageLoader label="جاري بناء شبكة المعرفة..." />;
  }

  // Handle Error state from API
  if (graphError || !processedData?.nodes?.length) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] bg-sand-50 dark:bg-gray-900 p-8 text-center">
        <div className="bg-white dark:bg-gray-800 p-10 rounded-[3rem] shadow-xl border border-red-100 dark:border-red-900/30 max-w-lg space-y-6">
          <div className="w-20 h-20 bg-red-50 dark:bg-red-900/20 rounded-full flex items-center justify-center mx-auto">
            <Database className="w-10 h-10 text-red-500" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            تعذر تحميل شبكة العلاقات
          </h2>
          <p className="text-gray-500 dark:text-gray-400 leading-relaxed">
            لم نتمكن من الوصول إلى البيانات الآن. تحقق من اتصالك بالإنترنت ثم أعد المحاولة.
          </p>
          <div className="p-4 bg-gray-50 dark:bg-gray-900/50 rounded-2xl text-xs font-mono text-red-600 dark:text-red-400 break-all">
            {graphError || 'Empty nodes received'}
          </div>
          <button 
            onClick={refreshGraph}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold transition-all shadow-lg shadow-emerald-200 dark:shadow-none"
          >
            إعادة المحاولة
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ width:'100%', height:'calc(100dvh - 80px - var(--safe-top) - var(--safe-bottom))', position:'relative', overflow:'hidden', background: isLight ? '#f8f6f1' : '#0f172a' }}>

      {/* ─── Search Bar (top right) ─── */}
      <div style={{ position:'absolute', top:12, right:12, zIndex:50, width:256 }}>
        <div className="relative" style={{
          background: isLight ? 'rgba(255,255,255,.75)' : 'rgba(21,29,48,.75)',
          backdropFilter: 'blur(10px)',
          border: `1px solid ${isLight ? 'rgba(30,41,59,.1)' : 'rgba(30,41,59,.5)'}`,
          borderRadius: 12, padding: '8px 12px 8px 30px',
        }}>
          <Search className="w-3.5 h-3.5" style={{ position:'absolute', left:9, top:'50%', transform:'translateY(-50%)', color:'#64748b', pointerEvents:'none' }} />
          <input
            type="text"
            placeholder="ابحث عن كيان..."
            value={searchValue}
            onChange={(e) => { setSearchValue(e.target.value); setShowDropdown(true); }}
            onFocus={() => setShowDropdown(true)}
            style={{ width:'100%', border:'none', outline:'none', background:'transparent',
              fontFamily:"'IBM Plex Sans Arabic',sans-serif", fontSize:'.9rem',
              color: isLight ? '#1a1a2e' : '#e8edf5', textAlign:'right',
            }}
          />
          {searchValue && (
            <button onClick={() => { setSearchValue(""); setShowDropdown(false); }}
              style={{ position:'absolute', left:30, top:'50%', transform:'translateY(-50%)', background:'none', border:'none', cursor:'pointer' }}>
              <X className="w-3.5 h-3.5" style={{ color:'#64748b' }} />
            </button>
          )}
        </div>

        {showDropdown && suggestions.length > 0 && (
          <div style={{
            background: isLight ? 'rgba(255,255,255,.8)' : 'rgba(21,29,48,.8)',
            backdropFilter: 'blur(12px)',
            border: `1px solid ${isLight ? 'rgba(224,220,212,.8)' : 'rgba(30,41,59,.5)'}`,
            borderRadius: 12, boxShadow: isLight ? '0 10px 30px rgba(0,0,0,.1)' : '0 10px 40px rgba(0,0,0,.4)',
            maxHeight: '50vh', overflowY: 'auto', marginTop: 4,
          }}>
            {suggestions.map(n => {
              const c = COL[n.type] || COL.default;
              return (
                <div key={n.id} onClick={() => { setSearchValue(""); setShowDropdown(false); onNodeClick(n); }}
                  style={{ padding:'7px 10px', cursor:'pointer', display:'flex', alignItems:'center', gap:6,
                    borderBottom:`1px solid ${isLight?'#f0ece4':'#1e293b'}`, fontSize:'.9rem', transition:'background .1s' }}
                  onMouseEnter={e => e.currentTarget.style.background = isLight?'#f8f6f1':'#1a2440'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <span style={{ width:6, height:6, borderRadius:'50%', background:c, flexShrink:0 }} />
                  <span style={{ fontWeight:600, color: isLight?'#1a1a2e':'#e8edf5' }}>{n.label}</span>
                  <span style={{ fontSize:'.75rem', color:'#64748b', direction:'ltr' }}>{n.name_en}</span>
                  <span style={{ fontSize:'.7rem', color:'#fff', padding:'1px 5px', borderRadius:8, background:c, marginRight:'auto', flexShrink:0 }}>{LBL[n.type]||n.type}</span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* ─── Controls (top left) ─── */}
      <div className="absolute top-16 sm:top-3 left-3 z-10 flex flex-col gap-2">
        <div className="flex gap-2">
          {filteredData && (
            <button onClick={showAll}
              className="flex items-center gap-2 glass-card !rounded-xl px-4 py-2 text-sm font-bold text-emerald-700 dark:text-emerald-400 hover:bg-emerald-600 hover:text-white transition-all shadow-lg"
            >
              <RotateCcw className="w-4 h-4" /> عرض الكل
            </button>
          )}
        </div>
        
        
      </div>

      {/* ─── Zoom Controls (bottom left) ─── */}
      <div className="absolute bottom-16 left-3 z-10 flex flex-col gap-1.5">
        {[
          { label: 'تكبير', icon: <Plus className="w-4 h-4" />, action: () => graphRef.current?.zoom(graphRef.current.zoom() * 1.5, 300) },
          { label: 'تصغير', icon: <Minus className="w-4 h-4" />, action: () => graphRef.current?.zoom(graphRef.current.zoom() / 1.5, 300) },
          { label: 'عرض الشبكة كاملة', icon: <Maximize2 className="w-3.5 h-3.5" />, action: () => fit() },
        ].map((b, i) => (
          <button key={i} aria-label={b.label} onClick={b.action} style={{
            width:42, height:42, borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center',
            background: isLight?'rgba(255,255,255,.7)':'rgba(21,29,48,.7)',
            backdropFilter: 'blur(8px)',
            border:`1px solid ${isLight?'rgba(224,220,212,0.8)':'rgba(30,41,59,0.5)'}`,
            cursor:'pointer', color: isLight?'#9a7b2e':'#c9a84c',
            boxShadow:'0 2px 8px rgba(0,0,0,.08)', transition:'transform .1s',
          }}
          onMouseDown={e => e.currentTarget.style.transform = 'scale(.92)'}
          onMouseUp={e => e.currentTarget.style.transform = 'scale(1)'}>
            {b.icon}
          </button>
        ))}
      </div>

      {/* ─── Graph ─── */}
      <div ref={canvasBoxRef} className={`absolute right-0 ${selectedEntity ? 'top-14 bottom-[55vh] left-0 lg:top-0 lg:bottom-9 lg:left-[400px]' : 'top-0 bottom-9 left-0'}`}>
      {size && <ForceGraph2D
        ref={graphRef}
        width={size.width}
        height={size.height}
        graphData={visibleData}
        nodeCanvasObject={drawNode}
        linkCanvasObject={drawLink}
        nodePointerAreaPaint={paintPointerArea}
        onRenderFramePost={drawLabels}
        autoPauseRedraw={false}
        linkCanvasObjectMode={() => "replace"}
        nodeRelSize={6}
        linkDirectionalArrowLength={0}
        linkWidth={0}
        backgroundColor={isLight ? '#f8f6f1' : '#0f172a'}
        canvasProps={{ id: 'c', style: { cursor: 'default' } }}
        d3AlphaDecay={0.03}
        d3VelocityDecay={0.3}
        onNodeClick={onNodeClick}
        onNodeHover={onHover}
        onEngineTick={() => {
          if (fittedRef.current) return;
          fittedRef.current = true;
          graphRef.current?.zoomToFit(0, fitPadding);
        }}
        enableNodeDrag={true}
        onNodeDragEnd={node => {
          node.fx = node.x;
          node.fy = node.y;
        }}
        warmupTicks={150}
      />}
      </div>

      {/* ─── Side Panel ─── */}
      <AnimatePresence>
        {selectedEntity && (
          <GraphSidePanel
            entity={selectedEntity}
            onClose={showAll}
            typeConfig={Object.fromEntries(Object.entries(COL).map(([k, c]) => [k, { color: c, label: LBL[k] || k }]))}
            lang={lang}
            isRtl={isRtl}
          />
        )}
      </AnimatePresence>

      {/* ─── Legend (bottom right) ─── */}
      <div className="absolute bottom-0 inset-x-0 z-10 flex gap-x-3 px-4 py-2 overflow-x-auto custom-scrollbar bg-sand-50/90 dark:bg-slate-900/90 backdrop-blur-sm">
        {Object.entries(typeCounts).sort((a,b) => b[1]-a[1]).map(([type, count]) => (
          <span key={type} style={{ display:'flex', alignItems:'center', gap:5, fontSize:'.8rem', whiteSpace:'nowrap',
            color: isLight?'#4b5563':'#cbd5e1' }}>
            <span style={{ width:8, height:8, borderRadius:'50%', background: COL[type]||COL.default, flexShrink:0 }} />
            {LBL[type]||type} ({count})
          </span>
        ))}
      </div>

    </div>
  );
}
