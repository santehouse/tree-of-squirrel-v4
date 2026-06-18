import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import { treeData, type TreeNode, type Status } from "./data/treeOfSquirrel";
import { SvgIcon } from "./SvgIcon";
import "./App.css";

// ── Brand colours ────────────────────────────────────────────────────────────
const CANVAS_BG = "#0E1117";
const LIME      = "#D8F9B8";
const BLUE      = "#A7C5F9";

const STATUS_BORDER: Record<Status, string> = {
  "Live":        LIME,
  "In Progress": BLUE,
  "Coming Soon": "#666",
  "Future":      "#333",
  "Idea":        "#2a2a2a",
};
const STATUS_BG: Record<Status, string> = {
  "Live":        "rgba(216,249,184,0.12)",
  "In Progress": "rgba(167,197,249,0.12)",
  "Coming Soon": "rgba(102,102,102,0.10)",
  "Future":      "rgba(51,51,51,0.08)",
  "Idea":        "rgba(42,42,42,0.08)",
};
const STATUS_LABEL: Record<Status, string> = {
  "Live":        LIME,
  "In Progress": "rgba(255,255,255,0.85)",
  "Coming Soon": "rgba(255,255,255,0.70)",
  "Future":      "rgba(255,255,255,0.28)",
  "Idea":        "rgba(255,255,255,0.22)",
};
const STATUS_PILL: Record<Status, string> = {
  "Live":        LIME,
  "In Progress": BLUE,
  "Coming Soon": "#888",
  "Future":      "#555",
  "Idea":        "#444",
};

const ALL_STATUSES: Status[] = ["Live","In Progress","Coming Soon","Future","Idea"];
const DIM_SET = new Set<Status>(["Future","Idea"]);

// ── Layout constants ─────────────────────────────────────────────────────────
const COL_W        = 200;
const R_BRANCH     = 26;
const R_CHILD      = 17;
const R_GRAND      = 12;
const LABEL_H      = 15;
const V_BRANCH_PAD = 54;
const V_CHILD      = 50;
const V_GRAND      = 42;
const V_AFTER_GRAND = 14;
const GRAND_INDENT  = 44;
const CONN_COLOR    = "rgba(255,255,255,0.14)";
const CONN_W        = 1.5;

// ── Types ────────────────────────────────────────────────────────────────────
interface LayoutNode {
  id: string;
  node: TreeNode;
  x: number; y: number;   // computed base position
  ox: number; oy: number; // user drag override (0 = no override)
  r: number;
  depth: number;
  children: LayoutNode[];
  spineX: number;
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function flattenTree(nodes: TreeNode[], out: TreeNode[] = []): TreeNode[] {
  nodes.forEach(n => { out.push(n); if (n.children) flattenTree(n.children, out); });
  return out;
}

function deepClone<T>(v: T): T { return JSON.parse(JSON.stringify(v)); }

function updateNodeInTree(
  arr: TreeNode[], id: string, fn: (n: TreeNode) => void
): TreeNode[] {
  return arr.map(n => {
    if (n.id === id) { const c = deepClone(n); fn(c); return c; }
    if (n.children) return { ...n, children: updateNodeInTree(n.children, id, fn) };
    return n;
  });
}

// ── Layout engine ─────────────────────────────────────────────────────────────
function buildLayout(
  branches: TreeNode[],
  canvasW: number,
  collapsed: Set<string>,
  matchIds: Set<string> | null,
  offsets: Record<string, { ox: number; oy: number }>
): { all: LayoutNode[]; root: LayoutNode; svgW: number; svgH: number } {
  const treeW  = branches.length * COL_W;
  const startX = (canvasW - treeW) / 2;
  const ROOT_CX = canvasW / 2;
  const ROOT_CY = 90;
  const RAIL_Y  = ROOT_CY + R_BRANCH + 50;
  const BRANCH_CY = RAIL_Y + 46;

  const all: LayoutNode[] = [];
  let maxY = BRANCH_CY;

  const root: LayoutNode = {
    id: "__root__", node: { id: "__root__", label: "Squirrel", status: "Live" },
    x: ROOT_CX, y: ROOT_CY, ox: 0, oy: 0, r: R_BRANCH,
    depth: -1, children: [], spineX: ROOT_CX,
  };
  all.push(root);

  for (let i = 0; i < branches.length; i++) {
    const branch = branches[i];
    const spineX = startX + i * COL_W + COL_W / 2;
    const off = offsets[branch.id] ?? { ox: 0, oy: 0 };

    const bLn: LayoutNode = {
      id: branch.id, node: branch,
      x: spineX, y: BRANCH_CY,
      ox: off.ox, oy: off.oy,
      r: R_BRANCH, depth: 0, children: [], spineX,
    };
    all.push(bLn);
    root.children.push(bLn);
    maxY = Math.max(maxY, BRANCH_CY + R_BRANCH + LABEL_H + 8);

    if (!branch.children?.length || collapsed.has(branch.id)) continue;

    let curY = BRANCH_CY + R_BRANCH + LABEL_H + V_BRANCH_PAD + R_CHILD;

    for (const child of branch.children) {
      if (matchIds !== null && !matchIds.has(child.id)) continue;

      const cOff = offsets[child.id] ?? { ox: 0, oy: 0 };
      const cLn: LayoutNode = {
        id: child.id, node: child,
        x: spineX, y: curY,
        ox: cOff.ox, oy: cOff.oy,
        r: R_CHILD, depth: 1, children: [], spineX,
      };
      all.push(cLn);
      bLn.children.push(cLn);
      maxY = Math.max(maxY, curY + R_CHILD + LABEL_H + 8);

      const hasGrands = !!(child.children?.length && !collapsed.has(child.id));

      if (hasGrands) {
        const grandX = spineX + GRAND_INDENT;
        let grandY = curY + R_CHILD + LABEL_H + 10 + R_GRAND;

        for (const gc of child.children!) {
          if (matchIds !== null && !matchIds.has(gc.id)) continue;
          const gOff = offsets[gc.id] ?? { ox: 0, oy: 0 };
          const gLn: LayoutNode = {
            id: gc.id, node: gc,
            x: grandX, y: grandY,
            ox: gOff.ox, oy: gOff.oy,
            r: R_GRAND, depth: 2, children: [], spineX,
          };
          all.push(gLn);
          cLn.children.push(gLn);
          maxY = Math.max(maxY, grandY + R_GRAND + LABEL_H + 8);
          grandY += V_GRAND;
        }
        curY = grandY - R_GRAND + V_AFTER_GRAND + R_CHILD;
      } else {
        curY += V_CHILD;
      }
    }
    maxY = Math.max(maxY, curY);
  }

  return {
    all, root,
    svgW: Math.max(treeW + 200, canvasW),
    svgH: maxY + 100,
  };
}

// Final position = base + override
function fx(ln: LayoutNode) { return ln.x + ln.ox; }
function fy(ln: LayoutNode) { return ln.y + ln.oy; }

// ── Curve paths ───────────────────────────────────────────────────────────────
function vertCurve(x1: number, y1: number, x2: number, y2: number): string {
  const cy = (y2 - y1) * 0.45;
  return `M ${x1} ${y1} C ${x1} ${y1 + cy} ${x2} ${y2 - cy} ${x2} ${y2}`;
}
function elbowCurve(x1: number, y1: number, x2: number, y2: number): string {
  const r = Math.min(10, Math.abs(x2 - x1) * 0.5);
  return `M ${x1} ${y1} L ${x1} ${y2 - r} Q ${x1} ${y2} ${x1 + r} ${y2} L ${x2} ${y2}`;
}

// ── Search filter ─────────────────────────────────────────────────────────────
function getMatchIds(nodes: TreeNode[], q: string, sf: string): Set<string> | null {
  if (!q && !sf) return null;
  const res = new Set<string>();
  function check(n: TreeNode): boolean {
    const mq = !q || n.label.toLowerCase().includes(q.toLowerCase());
    const ms = !sf || n.status === sf;
    const self = mq && ms;
    const childHit = (n.children ?? []).map(check).some(Boolean);
    if (self || childHit) res.add(n.id);
    return self || childHit;
  }
  nodes.forEach(check);
  return res;
}

// ── Edit Panel ────────────────────────────────────────────────────────────────
function EditPanel({
  node, onSave, onClose,
}: {
  node: TreeNode | null;
  onSave: (id: string, label: string, status: Status, desc: string) => void;
  onClose: () => void;
}) {
  const [label, setLabel]   = useState("");
  const [status, setStatus] = useState<Status>("Live");
  const [desc, setDesc]     = useState("");

  useEffect(() => {
    if (node) { setLabel(node.label); setStatus(node.status); setDesc(node.description ?? ""); }
  }, [node?.id]); // eslint-disable-line

  return (
    <div className={`edit-panel${node ? " open" : ""}`}>
      <div className="ep-hdr">
        <div className="ep-title">Edit node</div>
        <button className="ep-x" onClick={onClose}>×</button>
      </div>
      {node && (<>
        <div className="ep-body">
          <div className="ep-sec">
            <div className="ep-lbl">Label</div>
            <input className="ep-input" value={label} onChange={e => setLabel(e.target.value)} />
          </div>
          <div className="ep-sec">
            <div className="ep-lbl">Description</div>
            <textarea className="ep-textarea" value={desc} onChange={e => setDesc(e.target.value)} placeholder="Shown on hover…" />
          </div>
          <div className="ep-sec">
            <div className="ep-lbl">Status</div>
            <select className="ep-select" value={status} onChange={e => setStatus(e.target.value as Status)}>
              {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
            </select>
          </div>
          <div className="ep-divider" />
          <p style={{ fontSize: 10, color: "rgba(255,255,255,0.2)", lineHeight: 1.5 }}>
            Tip: right-click any node to open this panel. Drag nodes to reposition them.
          </p>
        </div>
        <div className="ep-footer">
          <button className="ep-cancel" onClick={onClose}>Cancel</button>
          <button className="ep-save" onClick={() => { onSave(node.id, label, status, desc); onClose(); }}>
            Save changes
          </button>
        </div>
      </>)}
    </div>
  );
}

// ── Toast ─────────────────────────────────────────────────────────────────────
function useToast() {
  const [msg, setMsg]     = useState("");
  const [visible, setVis] = useState(false);
  const t = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const show = useCallback((m: string) => {
    clearTimeout(t.current);
    setMsg(m); setVis(true);
    t.current = setTimeout(() => setVis(false), 2000);
  }, []);
  return { msg, visible, show };
}

// ── Main App ──────────────────────────────────────────────────────────────────
export default function App() {
  const [nodes, setNodes]       = useState<TreeNode[]>(() => deepClone(treeData));
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
  const [search, setSearch]     = useState("");
  const [sfilt, setSfilt]       = useState("");
  const [editNode, setEditNode] = useState<TreeNode | null>(null);
  const [offsets, setOffsets]   = useState<Record<string, { ox: number; oy: number }>>({});

  // Tooltip state
  const [ttNode, setTtNode]     = useState<TreeNode | null>(null);
  const [ttPos, setTtPos]       = useState({ x: 0, y: 0 });
  const [ttVis, setTtVis]       = useState(false);

  const toast = useToast();

  // Canvas pan/zoom
  const [zoom, setZoom]   = useState(0.72);
  const [pan, setPan]     = useState({ x: 60, y: 30 });
  const canvasRef         = useRef<HTMLDivElement>(null);
  const [canvasW, setCanvasW] = useState(1400);

  // Interaction refs
  const isPanning    = useRef(false);
  const panStart     = useRef({ mx: 0, my: 0, px: 0, py: 0 });
  const draggingId   = useRef<string | null>(null);
  const dragStart    = useRef({ mx: 0, my: 0, ox: 0, oy: 0 });
  const didDrag      = useRef(false); // distinguish click vs drag

  useEffect(() => {
    const el = canvasRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setCanvasW(el.clientWidth));
    ro.observe(el); setCanvasW(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Layout
  const matchIds = useMemo(
    () => getMatchIds(nodes, search, sfilt),
    [nodes, search, sfilt]
  );
  const VIRTUAL_W = Math.max(canvasW / zoom, 1800);
  const { all: layoutNodes, root: rootLn, svgW, svgH } = useMemo(
    () => buildLayout(nodes, VIRTUAL_W, collapsed, matchIds, offsets),
    [nodes, VIRTUAL_W, collapsed, matchIds, offsets]
  );
  const flatNodes = useMemo(() => flattenTree(nodes), [nodes]);
  const lnMap = useMemo(() => {
    const m = new Map<string, LayoutNode>();
    layoutNodes.forEach(n => m.set(n.id, n));
    return m;
  }, [layoutNodes]);

  // ── Mouse handlers ──────────────────────────────────────────────────────────

  const onMouseDown = useCallback((e: React.MouseEvent) => {
    // Right-click: let context menu handle it
    if (e.button === 2) return;

    const target = e.target as SVGElement;
    const nodeG  = target.closest<SVGElement>("[data-nodeid]");

    if (nodeG) {
      // Start node drag
      const id = nodeG.dataset.nodeid!;
      const ln = lnMap.get(id);
      if (!ln) return;
      e.stopPropagation();
      draggingId.current = id;
      didDrag.current = false;
      const cur = offsets[id] ?? { ox: 0, oy: 0 };
      dragStart.current = { mx: e.clientX, my: e.clientY, ox: cur.ox, oy: cur.oy };
    } else {
      // Pan canvas
      isPanning.current = true;
      panStart.current = { mx: e.clientX, my: e.clientY, px: pan.x, py: pan.y };
    }
  }, [lnMap, offsets, pan]);

  const onMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggingId.current) {
      const id = draggingId.current;
      const dx = (e.clientX - dragStart.current.mx) / zoom;
      const dy = (e.clientY - dragStart.current.my) / zoom;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) didDrag.current = true;
      setOffsets(prev => ({
        ...prev,
        [id]: { ox: dragStart.current.ox + dx, oy: dragStart.current.oy + dy }
      }));
      return;
    }
    if (isPanning.current) {
      setPan({
        x: panStart.current.px + (e.clientX - panStart.current.mx),
        y: panStart.current.py + (e.clientY - panStart.current.my),
      });
    }
  }, [zoom]);

  const onMouseUp = useCallback((_e: React.MouseEvent) => {
    if (draggingId.current) {
      if (!didDrag.current) {
        // It was a click — toggle collapse
        const id = draggingId.current;
        const ln = lnMap.get(id);
        if (ln && ln.node.children?.length) {
          setCollapsed(prev => {
            const next = new Set(prev);
            next.has(id) ? next.delete(id) : next.add(id);
            return next;
          });
        }
      }
      draggingId.current = null;
    }
    isPanning.current = false;
  }, [lnMap]);

  const onContextMenu = useCallback((e: React.MouseEvent) => {
    const target = e.target as SVGElement;
    const nodeG = target.closest<SVGElement>("[data-nodeid]");
    if (nodeG) {
      e.preventDefault();
      const id = nodeG.dataset.nodeid!;
      const found = flatNodes.find(n => n.id === id) ?? null;
      setEditNode(found);
      setTtVis(false);
    }
  }, [flatNodes]);

  const onNodeMouseEnter = useCallback((e: React.MouseEvent, ln: LayoutNode) => {
    setTtNode(ln.node);
    setTtPos({ x: e.clientX + 16, y: e.clientY - 10 });
    setTtVis(true);
  }, []);

  const onNodeMouseLeave = useCallback(() => {
    setTtVis(false);
  }, []);

  const onNodeMouseMove = useCallback((e: React.MouseEvent) => {
    setTtPos({ x: e.clientX + 16, y: e.clientY - 10 });
  }, []);

  const onWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault();
    setZoom(z => Math.min(2.5, Math.max(0.18, z - e.deltaY * 0.001)));
  }, []);

  // ── Edit save ───────────────────────────────────────────────────────────────
  const handleSave = useCallback((id: string, label: string, status: Status, desc: string) => {
    setNodes(prev => updateNodeInTree(prev, id, n => {
      n.label = label; n.status = status; n.description = desc;
    }));
    toast.show("Saved ✓");
  }, [toast]);

  // ── Export ──────────────────────────────────────────────────────────────────
  const handleExport = useCallback(() => {
    const blob = new Blob([JSON.stringify(nodes, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = "treeOfSquirrel.json";
    a.click();
    URL.revokeObjectURL(a.href);
    toast.show("Exported ✓");
  }, [nodes, toast]);

  // ── SVG rendering ───────────────────────────────────────────────────────────
  const connEls: React.ReactNode[]  = [];
  const nodeEls: React.ReactNode[]  = [];

  const RAIL_Y    = rootLn.y + rootLn.r + 50;
  const branches  = rootLn.children;

  // Root node
  nodeEls.push(
    <g key="__root__" style={{ cursor: "default" }}>
      <circle cx={rootLn.x} cy={rootLn.y} r={rootLn.r} fill={LIME} />
      <text x={rootLn.x} y={rootLn.y}
        style={{ fontSize: 20, dominantBaseline: "middle", textAnchor: "middle", pointerEvents: "none" }}>
        🐿️
      </text>
      <text x={rootLn.x} y={rootLn.y + rootLn.r + 6}
        style={{ fill: "rgba(255,255,255,0.4)", fontSize: 11, fontWeight: 600,
          dominantBaseline: "hanging", textAnchor: "middle", pointerEvents: "none",
          fontFamily: "inherit" }}>
        Squirrel
      </text>
    </g>
  );

  // Trunk + rail + branch drops
  if (branches.length > 1) {
    const leftX  = fx(branches[0]);
    const rightX = fx(branches[branches.length - 1]);
    connEls.push(
      <line key="trunk" x1={rootLn.x} y1={rootLn.y + rootLn.r}
        x2={rootLn.x} y2={RAIL_Y}
        stroke={CONN_COLOR} strokeWidth={2} strokeLinecap="round" />,
      <line key="rail" x1={leftX} y1={RAIL_Y} x2={rightX} y2={RAIL_Y}
        stroke={CONN_COLOR} strokeWidth={2} strokeLinecap="round" />,
    );
    branches.forEach(b => connEls.push(
      <line key={`drop-${b.id}`}
        x1={fx(b)} y1={RAIL_Y}
        x2={fx(b)} y2={fy(b) - b.r}
        stroke={CONN_COLOR} strokeWidth={CONN_W} strokeLinecap="round" />
    ));
  }

  function renderBranch(ln: LayoutNode) {
    // Connectors from this node to children
    for (const child of ln.children) {
      const fromX = fx(ln), fromY = fy(ln) + ln.r;
      const toX   = fx(child), toY = fy(child) - child.r;
      let d: string;
      if (child.depth === 2) {
        d = elbowCurve(fromX, fromY, toX, fy(child));
      } else {
        d = vertCurve(fromX, fromY, toX, toY);
      }
      connEls.push(
        <path key={`conn-${ln.id}-${child.id}`}
          d={d} fill="none"
          stroke={CONN_COLOR} strokeWidth={CONN_W} strokeLinecap="round" />
      );
      renderBranch(child);
    }

    // Node
    const isDim      = DIM_SET.has(ln.node.status);
    const isFiltered = matchIds !== null && !matchIds.has(ln.id);
    const border     = STATUS_BORDER[ln.node.status];
    const strokeW    = ln.depth === 0 ? 2.5 : ln.depth === 1 ? 2 : 1.5;
    const labelColor = isDim ? "rgba(255,255,255,0.25)" : STATUS_LABEL[ln.node.status];
    const labelSize  = ln.depth === 0 ? 11 : 10;
    const labelWeight = ln.depth === 0 ? "600" : "400";
    const labelStr   = ln.node.label.length > 20 ? ln.node.label.slice(0,18) + "…" : ln.node.label;
    const hasKids    = !!(ln.node.children?.length);
    const isCollapsed = collapsed.has(ln.id);
    const iconSize   = Math.round(ln.r * 1.2);
    const nx = fx(ln), ny = fy(ln);
    const opacity = isFiltered ? 0.1 : isDim ? 0.32 : 1;

    nodeEls.push(
      <g
        key={ln.id}
        data-nodeid={ln.id}
        style={{ opacity, cursor: draggingId.current === ln.id ? "grabbing" : hasKids ? "pointer" : "grab" }}
        onMouseEnter={e => onNodeMouseEnter(e, ln)}
        onMouseLeave={onNodeMouseLeave}
        onMouseMove={onNodeMouseMove}
      >
        {/* Solid fill to mask connectors behind */}
        <circle cx={nx} cy={ny} r={ln.r} fill={CANVAS_BG} />
        {/* Border ring */}
        <circle cx={nx} cy={ny} r={ln.r} fill="none" stroke={border} strokeWidth={strokeW} />
        {/* Icon (pure SVG paths, no foreignObject) */}
        {ln.node.icon && (
          <SvgIcon name={ln.node.icon} size={iconSize} cx={nx} cy={ny} color="#ffffff" strokeWidth={1.6} />
        )}
        {/* Label */}
        <text
          x={nx} y={ny + ln.r + 5}
          style={{
            fill: labelColor, fontSize: labelSize, fontWeight: labelWeight,
            dominantBaseline: "hanging", textAnchor: "middle",
            fontFamily: "inherit", letterSpacing: "-0.2px", pointerEvents: "none",
          }}
        >
          {labelStr}
        </text>
        {/* Collapsed badge */}
        {hasKids && isCollapsed && (
          <g style={{ pointerEvents: "none" }}>
            <circle cx={nx + ln.r - 2} cy={ny - ln.r + 2} r={8}
              fill={CANVAS_BG} stroke={border} strokeWidth={1} />
            <text x={nx + ln.r - 2} y={ny - ln.r + 2}
              style={{ fill: border, fontSize: 8, fontWeight: 700,
                dominantBaseline: "middle", textAnchor: "middle" }}>
              +{ln.node.children!.length}
            </text>
          </g>
        )}
      </g>
    );
  }

  branches.forEach(renderBranch);

  // ── Cursors ─────────────────────────────────────────────────────────────────
  const canvasCursor = draggingId.current
    ? "grabbing"
    : isPanning.current
    ? "grabbing"
    : "grab";

  const transform = `translate(${pan.x}px,${pan.y}px) scale(${zoom})`;

  return (
    <div className="app">
      {/* ── Header ── */}
      <header className="hdr">
        <div className="hdr-brand">
          <span className="hdr-logo">🐿️</span>
          <div>
            <div className="hdr-title">Tree of Squirrel</div>
            <div className="hdr-sub">Product Roadmap · {flatNodes.length} features</div>
          </div>
        </div>
        <div className="hdr-right">
          <div className="search-wrap">
            <SvgIcon name="Search" size={13} cx={10} cy={10} color="rgba(255,255,255,0.3)" />
            <input className="hdr-search" placeholder="Search features…"
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="hdr-select" value={sfilt} onChange={e => setSfilt(e.target.value)}>
            <option value="">All status</option>
            {ALL_STATUSES.map(s => <option key={s}>{s}</option>)}
          </select>
        </div>
      </header>

      {/* ── Sidenav ── */}
      <div className="sidenav">
        <button className="sn-btn" title="Reset view"
          onClick={() => { setPan({ x: 60, y: 30 }); setZoom(0.72); setOffsets({}); }}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <circle cx={12} cy={12} r={10}/><line x1={22} y1={12} x2={18} y2={12}/><line x1={6} y1={12} x2={2} y2={12}/><line x1={12} y1={6} x2={12} y2={2}/><line x1={12} y1={22} x2={12} y2={18}/>
          </svg>
        </button>
        <div className="sn-sep" />
        <button className="sn-btn" title="Collapse all"
          onClick={() => {
            const ids = new Set<string>();
            flattenTree(nodes).filter(n => n.children?.length).forEach(n => ids.add(n.id));
            setCollapsed(ids);
          }}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m7 15 5 5 5-5"/><path d="m7 9 5-5 5 5"/>
          </svg>
        </button>
        <button className="sn-btn" title="Expand all" onClick={() => setCollapsed(new Set())}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="m15 3 6 6m-6-6h6v6"/><path d="M9 21H3v-6"/><path d="m21 21-6-6"/><path d="M3 9V3h6"/><path d="m3 15 6-6"/>
          </svg>
        </button>
        <div className="sn-sep" />
        <button className="sn-btn" title="Export JSON" onClick={handleExport}>
          <svg width={15} height={15} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
            <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1={12} y1={15} x2={12} y2={3}/>
          </svg>
        </button>
      </div>

      {/* ── Canvas ── */}
      <div
        ref={canvasRef}
        className="canvas-wrap"
        style={{ cursor: canvasCursor }}
        onMouseDown={onMouseDown}
        onMouseMove={onMouseMove}
        onMouseUp={onMouseUp}
        onMouseLeave={onMouseUp}
        onContextMenu={onContextMenu}
        onWheel={onWheel}
      >
        <div className="canvas-inner" style={{ transform }}>
          <svg className="tree-svg" width={svgW} height={svgH} style={{ display: "block" }}>
            <g>{connEls}</g>
            <g>{nodeEls}</g>
          </svg>
        </div>
      </div>

      {/* ── Legend ── */}
      <div className="legend">
        <div className="legend-title">Status</div>
        {[
          { s: "Live" as Status,        label: "Live",          color: LIME },
          { s: "In Progress" as Status, label: "In Progress",   color: BLUE },
          { s: "Coming Soon" as Status, label: "Coming Soon",   color: "#666" },
          { s: "Future" as Status,      label: "Future / Idea", color: "#333" },
        ].map(({ s, label, color }) => (
          <div className="leg" key={s}>
            <svg width={12} height={12}>
              <circle cx={6} cy={6} r={4.5} fill="none" stroke={color} strokeWidth={2} />
            </svg>
            <span>{label}</span>
          </div>
        ))}
        <div style={{ marginTop: 8, fontSize: 9, color: "rgba(255,255,255,0.2)", lineHeight: 1.5 }}>
          Drag nodes to reposition<br/>Right-click to edit
        </div>
      </div>

      {/* ── Tooltip ── */}
      <div
        className={`tooltip${ttVis ? " show" : ""}`}
        style={{ left: ttPos.x, top: ttPos.y, pointerEvents: "none" }}
      >
        {ttNode && (
          <div className="tt-card">
            <div className="tt-label">{ttNode.label}</div>
            {ttNode.description && <div className="tt-desc">{ttNode.description}</div>}
            <div className="tt-row">
              <span className="tt-status" style={{
                background: STATUS_BG[ttNode.status],
                color: STATUS_PILL[ttNode.status],
              }}>
                {ttNode.status}
              </span>
            </div>
            <div className="tt-hint">Right-click to edit · Drag to move</div>
          </div>
        )}
      </div>

      {/* ── Edit Panel ── */}
      <EditPanel node={editNode} onSave={handleSave} onClose={() => setEditNode(null)} />

      {/* ── Toast ── */}
      <div className={`toast${toast.visible ? " show" : ""}`}>{toast.msg}</div>
    </div>
  );
}
