import { useEffect, useRef, useState, useCallback } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { mindmapsApi, type MindMapData, type MindMapNode } from '../api/mindmaps'

function generateDefaultTitle() {
  const now = new Date()
  const dd = String(now.getDate()).padStart(2, '0')
  const mm = String(now.getMonth() + 1).padStart(2, '0')
  const hh = String(now.getHours()).padStart(2, '0')
  const min = String(now.getMinutes()).padStart(2, '0')
  return `Mapa Mental - ${dd}/${mm} ${hh}:${min}`
}

const BRANCH_COLORS = {
  top: 'var(--color-prova-ink-500)',
  right: 'prova-primary',
  bottom: 'prova-success',
  left: 'var(--color-prova-ink-500)',
}

const COLOR_PALETTE = [
  'var(--color-prova-ink-500)', 'var(--color-prova-ink-500)', 'var(--color-prova-ink-500)', 'prova-primary',
  'prova-success', 'var(--color-prova-ink-500)', 'prova-danger', 'var(--color-prova-ink-500)',
  'var(--color-prova-ink-500)', 'var(--color-prova-ink-500)', 'prova-amber-600', 'var(--color-prova-ink-500)',
]

const MIN_ZOOM = 0.2
const MAX_ZOOM = 3

function generateId() {
  return Math.random().toString(36).substr(2, 9)
}

function getBranchColor(angle: number): string {
  const deg = ((angle * 180 / Math.PI) + 360) % 360
  if (deg >= 315 || deg < 45) return BRANCH_COLORS.right
  if (deg >= 45 && deg < 135) return BRANCH_COLORS.bottom
  if (deg >= 135 && deg < 225) return BRANCH_COLORS.left
  return BRANCH_COLORS.top
}

function getAllDescendants(nodeId: string, connections: Array<{ from: string; to: string }>): string[] {
  const result: string[] = []
  const queue = [nodeId]
  while (queue.length > 0) {
    const current = queue.shift()!
    const children = connections.filter(c => c.from === current).map(c => c.to)
    for (const child of children) {
      if (!result.includes(child)) {
        result.push(child)
        queue.push(child)
      }
    }
  }
  return result
}

function getChildCount(nodeId: string, connections: Array<{ from: string; to: string }>): number {
  return connections.filter(c => c.from === nodeId).length
}

function bezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = x2 - x1
  const dy = y2 - y1
  const cx1 = x1 + dx * 0.5
  const cy1 = y1
  const cx2 = x2 - dx * 0.5
  const cy2 = y2
  return `M ${x1} ${y1} C ${cx1} ${cy1}, ${cx2} ${cy2}, ${x2} ${y2}`
}

export default function MindMapEditorPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const isEdit = !!id

  const [title, setTitle] = useState(() => isEdit ? 'Novo Mapa Mental' : generateDefaultTitle())
  const [nodes, setNodes] = useState<MindMapNode[]>([
    { id: 'root', text: 'Ideia Central', x: 500, y: 400, color: 'var(--color-prova-ink-500)', type: 'box' }
  ])
  const [connections, setConnections] = useState<Array<{ from: string; to: string }>>([])
  const [selectedNode, setSelectedNode] = useState<string | null>(null)
  const [draggingNode, setDraggingNode] = useState<string | null>(null)
  const [connectingFrom, setConnectingFrom] = useState<string | null>(null)
  const [showTypeSelector, setShowTypeSelector] = useState(false)
  const [pendingParentId, setPendingParentId] = useState<string | undefined>(undefined)
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)

  // Pan & zoom state
  const [zoom, setZoom] = useState(1)
  const [pan, setPan] = useState({ x: 0, y: 0 })
  const [isPanning, setIsPanning] = useState(false)
  const panStart = useRef({ x: 0, y: 0 })
  const panOrigin = useRef({ x: 0, y: 0 })

  const canvasRef = useRef<HTMLDivElement>(null)
  const dragOffset = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (!isEdit) return
    mindmapsApi.get(Number(id))
      .then(r => {
        setTitle(r.data.title)
        setNodes(r.data.data.nodes.map(n => ({ ...n, type: n.type || 'box' })))
        setConnections(r.data.data.connections)
      })
      .catch(() => navigate('/mindmaps'))
      .finally(() => setLoading(false))
  }, [id, isEdit, navigate])

  const handleSave = async () => {
    setSaving(true)
    const data: MindMapData = { nodes, connections }
    try {
      if (isEdit) {
        await mindmapsApi.update(Number(id), { title, data })
      } else {
        await mindmapsApi.create(title, data)
      }
      toast.success('Mapa salvo')
      navigate('/mindmaps')
    } catch (err) {
      toast.error('Erro ao salvar mapa mental')
    } finally {
      setSaving(false)
    }
  }

  const requestAddNode = useCallback((parentId?: string) => {
    setPendingParentId(parentId)
    setShowTypeSelector(true)
  }, [])

  const confirmAddNode = useCallback((type: 'box' | 'text') => {
    setShowTypeSelector(false)
    // Auto-connect to explicitly chosen parent, or currently selected node, or root
    const parentId = pendingParentId || selectedNode || 'root'
    const parent = nodes.find(n => n.id === parentId) || nodes[0]
    const existingChildren = connections.filter(c => c.from === (parentId || 'root')).length
    const angle = (existingChildren * Math.PI * 2) / 6 + Math.random() * 0.5
    const distance = 180 + Math.random() * 80
    const newX = (parent?.x ?? 500) + Math.cos(angle) * distance
    const newY = (parent?.y ?? 400) + Math.sin(angle) * distance
    const newNode: MindMapNode = {
      id: generateId(),
      text: type === 'text' ? 'Texto' : 'Novo nó',
      x: newX,
      y: newY,
      color: parentId
        ? nodes.find(n => n.id === parentId)?.color
        : getBranchColor(Math.atan2(newY - (parent?.y ?? 400), newX - (parent?.x ?? 500))),
      parent_id: parentId,
      type,
    }
    setNodes(prev => [...prev, newNode])
    if (parentId) {
      setConnections(prev => [...prev, { from: parentId, to: newNode.id }])
    }
    setSelectedNode(newNode.id)
    setPendingParentId(undefined)
  }, [nodes, connections, pendingParentId])

  const deleteNode = useCallback((nodeId: string) => {
    if (nodeId === 'root') return
    setNodes(nodes.filter(n => n.id !== nodeId))
    setConnections(connections.filter(c => c.from !== nodeId && c.to !== nodeId))
    if (selectedNode === nodeId) setSelectedNode(null)
  }, [nodes, connections, selectedNode])

  const updateNodeText = useCallback((nodeId: string, text: string) => {
    setNodes(nodes.map(n => n.id === nodeId ? { ...n, text } : n))
  }, [nodes])

  const changeNodeColor = useCallback((nodeId: string, color: string) => {
    const descendants = getAllDescendants(nodeId, connections)
    const idsToUpdate = new Set([nodeId, ...descendants])
    setNodes(nodes.map(n => idsToUpdate.has(n.id) ? { ...n, color } : n))
  }, [nodes, connections])

  // Convert screen coordinates to canvas coordinates accounting for pan/zoom
  const screenToCanvas = useCallback((screenX: number, screenY: number) => {
    if (!canvasRef.current) return { x: screenX, y: screenY }
    const rect = canvasRef.current.getBoundingClientRect()
    return {
      x: (screenX - rect.left - pan.x) / zoom,
      y: (screenY - rect.top - pan.y) / zoom,
    }
  }, [pan, zoom])

  const handleMouseDown = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    const node = nodes.find(n => n.id === nodeId)
    if (!node) return
    const canvasPos = screenToCanvas(e.clientX, e.clientY)
    dragOffset.current = {
      x: canvasPos.x - node.x,
      y: canvasPos.y - node.y,
    }
    setDraggingNode(nodeId)
    setSelectedNode(nodeId)
  }

  const handleCanvasMouseDown = (e: React.MouseEvent) => {
    // Only pan if clicking on empty canvas area (not on a node)
    if ((e.target as HTMLElement).closest('[data-node]')) return
    setIsPanning(true)
    panStart.current = { x: e.clientX, y: e.clientY }
    panOrigin.current = { x: pan.x, y: pan.y }
    setSelectedNode(null)
  }

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (draggingNode) {
      const canvasPos = screenToCanvas(e.clientX, e.clientY)
      const x = canvasPos.x - dragOffset.current.x
      const y = canvasPos.y - dragOffset.current.y
      setNodes(nodes.map(n => n.id === draggingNode ? { ...n, x, y } : n))
    } else if (isPanning) {
      const dx = e.clientX - panStart.current.x
      const dy = e.clientY - panStart.current.y
      setPan({
        x: panOrigin.current.x + dx,
        y: panOrigin.current.y + dy,
      })
    }
  }, [draggingNode, isPanning, nodes, screenToCanvas])

  const handleMouseUp = useCallback(() => {
    setDraggingNode(null)
    setIsPanning(false)
  }, [])

  const handleWheel = useCallback((e: React.WheelEvent) => {
    e.preventDefault()
    if (!canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const mouseX = e.clientX - rect.left
    const mouseY = e.clientY - rect.top

    const zoomFactor = e.deltaY > 0 ? 0.9 : 1.1
    const newZoom = Math.min(MAX_ZOOM, Math.max(MIN_ZOOM, zoom * zoomFactor))
    const scale = newZoom / zoom

    // Zoom toward mouse position
    const newPanX = mouseX - scale * (mouseX - pan.x)
    const newPanY = mouseY - scale * (mouseY - pan.y)

    setZoom(newZoom)
    setPan({ x: newPanX, y: newPanY })
  }, [zoom, pan])

  const handleConnectStart = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation()
    setConnectingFrom(nodeId)
  }

  const handleConnectEnd = (nodeId: string) => {
    if (connectingFrom && connectingFrom !== nodeId) {
      const exists = connections.some(c =>
        (c.from === connectingFrom && c.to === nodeId) ||
        (c.from === nodeId && c.to === connectingFrom)
      )
      if (!exists) {
        setConnections([...connections, { from: connectingFrom, to: nodeId }])
      }
    }
    setConnectingFrom(null)
  }

  const resetView = () => {
    setZoom(1)
    setPan({ x: 0, y: 0 })
  }

  const zoomIn = () => {
    setZoom(z => Math.min(MAX_ZOOM, z * 1.2))
  }

  const zoomOut = () => {
    setZoom(z => Math.max(MIN_ZOOM, z / 1.2))
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-24">
        <svg className="w-8 h-8 animate-spin text-prova-ink-500" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
        </svg>
      </div>
    )
  }

  return (
    <div className="h-[calc(100vh-120px)] flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-4 mb-4">
        <button
          onClick={() => navigate('/mindmaps')}
          className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[prova-primary-soft] dark:hover:bg-prova-ink-700 transition-colors"
        >
          <svg className="w-4 h-4 text-[prova-ink-700] dark:text-prova-ink-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
          </svg>
        </button>
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="flex-1 text-2xl font-bold text-[prova-ink-900] dark:text-[prova-ink-500] bg-transparent border-none focus:outline-none focus:ring-0"
          placeholder="Título do mapa mental"
        />
        <button
          onClick={() => requestAddNode()}
          className="px-4 py-2 rounded-xl text-sm font-bold text-white bg-blue-600 hover:bg-blue-700 transition-colors"
        >
          + Nó
        </button>
        <button
          onClick={handleSave}
          disabled={saving}
          className="px-4 py-2 rounded-xl text-sm font-bold text-white disabled:opacity-50"
          style={{ background: 'linear-gradient(135deg, prova-ink-700 0%, prova-ink-500 100%)' }}
        >
          {saving ? 'Salvando...' : 'Salvar'}
        </button>
      </div>

      {/* Canvas */}
      <div
        ref={canvasRef}
        className={`flex-1 relative bg-gradient-to-br from-prova-surface-soft to-prova-surface-soft dark:from-[prova-surface-muted] dark:to-[prova-ink-500] rounded-xl border border-[prova-line] dark:border-[prova-ink-700] overflow-hidden ${isPanning ? 'cursor-grabbing' : 'cursor-grab'}`}
        onMouseDown={handleCanvasMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseUp}
        onWheel={handleWheel}
      >
        {/* Zoom controls */}
        <div className="absolute top-3 right-3 z-30 flex flex-col gap-1.5">
          <button
            onClick={zoomIn}
            className="w-8 h-8 rounded-lg bg-white dark:bg-[prova-ink-500] border border-[prova-line] dark:border-[prova-ink-700] shadow-md flex items-center justify-center hover:bg-[prova-primary-soft] dark:hover:bg-slate-700 transition-colors text-[prova-ink-700] dark:text-prova-ink-300 font-bold text-lg"
            title="Zoom in"
          >
            +
          </button>
          <button
            onClick={resetView}
            className="w-8 h-8 rounded-lg bg-white dark:bg-[prova-ink-500] border border-[prova-line] dark:border-[prova-ink-700] shadow-md flex items-center justify-center hover:bg-[prova-primary-soft] dark:hover:bg-slate-700 transition-colors text-[10px] font-bold text-[prova-ink-700] dark:text-prova-ink-300"
            title="Resetar vista"
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            onClick={zoomOut}
            className="w-8 h-8 rounded-lg bg-white dark:bg-[prova-ink-500] border border-[prova-line] dark:border-[prova-ink-700] shadow-md flex items-center justify-center hover:bg-[prova-primary-soft] dark:hover:bg-slate-700 transition-colors text-[prova-ink-700] dark:text-prova-ink-300 font-bold text-lg"
            title="Zoom out"
          >
            −
          </button>
        </div>

        {/* Transformable layer */}
        <div
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
            transformOrigin: '0 0',
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
          }}
        >
          {/* SVG for bezier connections with dynamic thickness */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ overflow: 'visible' }}>
            {connections.map((conn, i) => {
              const fromNode = nodes.find(n => n.id === conn.from)
              const toNode = nodes.find(n => n.id === conn.to)
              if (!fromNode || !toNode) return null
              const childCount = getChildCount(conn.from, connections)
              const strokeWidth = Math.min(3 + childCount * 1.5, 12)
              return (
                <path
                  key={i}
                  d={bezierPath(fromNode.x, fromNode.y, toNode.x, toNode.y)}
                  stroke={fromNode.color || 'var(--color-prova-ink-500)'}
                  strokeWidth={strokeWidth}
                  fill="none"
                  strokeLinecap="round"
                  opacity="0.7"
                />
              )
            })}
          </svg>

          {/* Nodes */}
          {nodes.map(node => {
            const isText = node.type === 'text'
            return (
              <div
                key={node.id}
                data-node="true"
                className={`absolute group ${selectedNode === node.id ? 'z-20' : 'z-10'}`}
                style={{ left: node.x, top: node.y, transform: 'translate(-50%, -50%)' }}
                onMouseDown={(e) => handleMouseDown(e, node.id)}
                onMouseUp={() => handleConnectEnd(node.id)}
              >
                {isText ? (
                  /* Text-only node */
                  <div
                    className={`relative px-3 py-1.5 cursor-move transition-all ${
                      selectedNode === node.id ? 'scale-105' : 'hover:scale-105'
                    }`}
                  >
                    {selectedNode === node.id ? (
                      <input
                        type="text"
                        value={node.text}
                        onChange={(e) => updateNodeText(node.id, e.target.value)}
                        className="bg-transparent font-semibold text-sm focus:outline-none min-w-[80px] text-center border-b-2 pb-0.5"
                        style={{ color: node.color || 'var(--color-prova-ink-500)', borderColor: node.color || 'var(--color-prova-ink-500)' }}
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span
                        className="font-semibold text-sm whitespace-nowrap"
                        style={{ color: node.color || 'var(--color-prova-ink-500)' }}
                      >
                        {node.text}
                      </span>
                    )}

                    {/* Connection handle */}
                    <div
                      className="absolute -right-3 top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-2 opacity-0 group-hover:opacity-100 cursor-crosshair transition-opacity shadow"
                      style={{ borderColor: node.color || 'var(--color-prova-ink-500)' }}
                      onMouseDown={(e) => handleConnectStart(e, node.id)}
                      onClick={(e) => e.stopPropagation()}
                    />

                    {/* Action buttons for text node */}
                    {selectedNode === node.id && (
                      <div className="absolute -top-9 left-1/2 -translate-x-1/2 flex gap-1.5">
                        <button
                          onClick={(e) => { e.stopPropagation(); requestAddNode(node.id) }}
                          className="w-6 h-6 rounded-full bg-prova-success-soft0 text-white flex items-center justify-center hover:bg-prova-success shadow-lg"
                          title="Adicionar filho"
                        >
                          <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                        {node.id !== 'root' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteNode(node.id) }}
                            className="w-6 h-6 rounded-full bg-prova-danger-soft0 text-white flex items-center justify-center hover:bg-prova-danger shadow-lg"
                            title="Excluir"
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Color picker for text node */}
                    {selectedNode === node.id && (
                      <div
                        className="absolute -bottom-10 left-1/2 -translate-x-1/2 flex gap-1 bg-white dark:bg-[prova-surface-muted] p-1.5 rounded-lg shadow-xl border border-[prova-line] dark:border-[prova-ink-700]"
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        {COLOR_PALETTE.map(color => (
                          <button
                            key={color}
                            onClick={(e) => { e.stopPropagation(); changeNodeColor(node.id, color) }}
                            className={`w-4 h-4 rounded-full transition-transform hover:scale-125 ${node.color === color ? 'ring-2 ring-offset-1 ring-prova-ink-400 scale-110' : ''}`}
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  /* Box node */
                  <div
                    className={`relative px-5 py-3 rounded-2xl shadow-xl cursor-move transition-all ${
                      selectedNode === node.id ? 'ring-4 ring-offset-2 scale-105' : 'hover:scale-105'
                    }`}
                    style={{
                      backgroundColor: node.color || 'var(--color-prova-ink-500)',
                      boxShadow: `0 8px 24px ${node.color || 'var(--color-prova-ink-500)'}40`,
                      ringColor: node.color || 'var(--color-prova-ink-500)',
                    }}
                  >
                    {selectedNode === node.id ? (
                      <input
                        type="text"
                        value={node.text}
                        onChange={(e) => updateNodeText(node.id, e.target.value)}
                        className="bg-transparent text-white font-bold text-base focus:outline-none min-w-[120px] text-center"
                        autoFocus
                        onClick={(e) => e.stopPropagation()}
                      />
                    ) : (
                      <span className="text-white font-bold text-base whitespace-nowrap drop-shadow-md">
                        {node.text}
                      </span>
                    )}

                    {/* Connection handle */}
                    <div
                      className="absolute -right-3 top-1/2 -translate-y-1/2 w-5 h-5 rounded-full bg-white border-3 opacity-0 group-hover:opacity-100 cursor-crosshair transition-opacity shadow-lg"
                      style={{ borderColor: node.color || 'var(--color-prova-ink-500)' }}
                      onMouseDown={(e) => handleConnectStart(e, node.id)}
                      onClick={(e) => e.stopPropagation()}
                    />

                    {/* Action buttons for box node */}
                    {selectedNode === node.id && (
                      <div className="absolute -top-10 left-1/2 -translate-x-1/2 flex gap-2">
                        <button
                          onClick={(e) => { e.stopPropagation(); requestAddNode(node.id) }}
                          className="w-7 h-7 rounded-full bg-prova-success-soft0 text-white flex items-center justify-center hover:bg-prova-success shadow-lg"
                          title="Adicionar filho"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                          </svg>
                        </button>
                        {node.id !== 'root' && (
                          <button
                            onClick={(e) => { e.stopPropagation(); deleteNode(node.id) }}
                            className="w-7 h-7 rounded-full bg-prova-danger-soft0 text-white flex items-center justify-center hover:bg-prova-danger shadow-lg"
                            title="Excluir"
                          >
                            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={3}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                            </svg>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Color picker for box node */}
                    {selectedNode === node.id && (
                      <div
                        className="absolute -bottom-12 left-1/2 -translate-x-1/2 flex gap-1.5 bg-white dark:bg-[prova-surface-muted] p-2 rounded-xl shadow-xl border border-[prova-line] dark:border-[prova-ink-700]"
                        onClick={(e) => e.stopPropagation()}
                        onMouseDown={(e) => e.stopPropagation()}
                      >
                        {COLOR_PALETTE.map(color => (
                          <button
                            key={color}
                            onClick={(e) => { e.stopPropagation(); changeNodeColor(node.id, color) }}
                            className={`w-5 h-5 rounded-full transition-transform hover:scale-125 ${node.color === color ? 'ring-2 ring-offset-1 ring-prova-ink-400 scale-110' : ''}`}
                            style={{ backgroundColor: color }}
                            title={color}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {/* Empty state hint — positioned above canvas center to avoid overlapping central node */}
        {nodes.length === 1 && (
          <div className="absolute top-6 left-0 right-0 flex justify-center pointer-events-none z-30">
            <p className="text-sm text-[prova-ink-500] dark:text-prova-ink-400 bg-white/90 dark:bg-prova-ink-700/90 px-4 py-2 rounded-lg shadow-sm border border-[prova-line] dark:border-[prova-ink-700]">
              Clique em "+ Nó" para adicionar • Arraste o fundo para mover • Scroll para zoom
            </p>
          </div>
        )}
      </div>

      {/* Node type selector modal */}
      {showTypeSelector && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowTypeSelector(false)} />
          <div className="relative bg-white dark:bg-[prova-surface-muted] border border-[prova-line] dark:border-[prova-ink-700] rounded-2xl shadow-2xl p-6 max-w-xs w-full">
            <h3 className="text-lg font-bold text-[prova-ink-900] dark:text-[prova-ink-500] mb-4 text-center">Tipo de nó</h3>
            <div className="flex gap-3">
              <button
                onClick={() => confirmAddNode('box')}
                className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-[prova-line] dark:border-[prova-ink-700] hover:border-prova-primary-soft0 dark:hover:border-prova-primary-soft transition-colors"
              >
                <div className="w-12 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center">
                  <span className="text-white text-xs font-bold">Box</span>
                </div>
                <span className="text-sm font-semibold text-[prova-ink-900] dark:text-[prova-ink-500]">Caixa</span>
                <span className="text-xs text-[prova-ink-500] dark:text-prova-ink-400">Nó com fundo colorido</span>
              </button>
              <button
                onClick={() => confirmAddNode('text')}
                className="flex-1 flex flex-col items-center gap-2 p-4 rounded-xl border-2 border-[prova-line] dark:border-[prova-ink-700] hover:border-prova-primary-soft0 dark:hover:border-prova-primary-soft transition-colors"
              >
                <div className="w-12 h-8 flex items-center justify-center">
                  <span className="text-orange-500 text-sm font-bold border-b-2 border-orange-500">Texto</span>
                </div>
                <span className="text-sm font-semibold text-[prova-ink-900] dark:text-[prova-ink-500]">Texto</span>
                <span className="text-xs text-[prova-ink-500] dark:text-prova-ink-400">Apenas texto colorido</span>
              </button>
            </div>
            <button
              onClick={() => setShowTypeSelector(false)}
              className="mt-4 w-full text-sm text-[prova-ink-500] dark:text-prova-ink-400 hover:text-[prova-ink-900] dark:hover:text-[prova-ink-500] transition-colors"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {/* Instructions */}
      <div className="mt-4 text-xs text-[prova-ink-500] dark:text-prova-ink-400 space-y-1 bg-white dark:bg-[prova-surface-muted] p-3 rounded-lg border border-[prova-line] dark:border-[prova-ink-700]">
        <p className="font-semibold mb-2">Como usar:</p>
        <p>• Arraste os nós para reposicionar no canvas</p>
        <p>• Arraste o fundo vazio para mover o mapa (pan)</p>
        <p>• Use scroll do mouse ou botões +/− para zoom</p>
        <p>• Passe o mouse sobre um nó e clique no círculo à direita para conectar</p>
        <p>• Clique em um nó para editar texto, cor, adicionar filhos ou excluir</p>
        <p>• Ao adicionar nó, escolha entre Caixa (fundo colorido) ou Texto (apenas texto)</p>
        <p>• Linhas ficam mais grossas conforme o nó tem mais filhos</p>
      </div>
    </div>
  )
}