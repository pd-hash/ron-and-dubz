import { useState, useRef } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, Box, Plane } from '@react-three/drei'
import { useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import { products } from '../../data/products'

// Furniture colors for 3D
const furnitureColors = {
  'Sofas': '#2D6A4F',
  'Chairs': '#B8860B',
  'Tables': '#8B4513',
  'Cabinets': '#5C4033',
  'Dressers': '#7B6B52',
  'Shelves': '#6B4226',
  'TV Stands': '#4A4A4A',
}

// Single furniture item in 3D
function FurnitureItem({ item, isSelected, onClick }) {
  const meshRef = useRef()
  const color = furnitureColors[item.category] || '#8B4513'

  return (
    <group
      position={[item.x, 0.4, item.z]}
      rotation={[0, item.rotation || 0, 0]}
      onClick={(e) => { e.stopPropagation(); onClick(item) }}
    >
      <Box
        ref={meshRef}
        args={[item.width || 1, item.height || 0.8, item.depth || 0.6]}
      >
        <meshStandardMaterial
          color={isSelected ? '#B8860B' : color}
          opacity={isSelected ? 0.9 : 1}
          transparent
        />
      </Box>
      {isSelected && (
        <Box args={[item.width + 0.05 || 1.05, item.height + 0.05 || 0.85, item.depth + 0.05 || 0.65]}>
          <meshStandardMaterial color="#B8860B" wireframe />
        </Box>
      )}
    </group>
  )
}

// Room floor and walls
function Room({ width = 8, depth = 8 }) {
  return (
    <group>
      {/* Floor */}
      <Plane args={[width, depth]} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <meshStandardMaterial color="#F5F0E8" />
      </Plane>
      {/* Grid lines */}
      <gridHelper args={[width, width, '#E5E7EB', '#E5E7EB']} position={[0, 0.01, 0]} />
      {/* Back wall */}
      <Plane args={[width, 4]} position={[0, 2, -depth / 2]}>
        <meshStandardMaterial color="#E8E4DC" />
      </Plane>
      {/* Left wall */}
      <Plane args={[depth, 4]} rotation={[0, Math.PI / 2, 0]} position={[-width / 2, 2, 0]}>
        <meshStandardMaterial color="#EAE6DE" />
      </Plane>
    </group>
  )
}

function DesignerCanvasPage() {
  const navigate = useNavigate()
  const [placedItems, setPlacedItems] = useState([
    { id: 'item-1', name: 'Lumina Velvet Sofa', category: 'Sofas', x: 0, z: 1, width: 2, height: 0.8, depth: 0.8, rotation: 0 },
    { id: 'item-2', name: 'Office Table (24*48)', category: 'Tables', x: -1.5, z: -1, width: 1.2, height: 0.75, depth: 0.6, rotation: 0 },
  ])
  const [selectedItem, setSelectedItem] = useState(null)
  const [view, setView] = useState('3d')
  const [showSaveModal, setShowSaveModal] = useState(false)
  const [designName, setDesignName] = useState('Design 1')
  const catalogProducts = products.slice(0, 8)

  const handleAddToRoom = (product) => {
    const nextIndex = placedItems.length + 1
    const newItem = {
      id: `item-${nextIndex}`,
      name: product.name,
      category: product.category,
      x: (placedItems.length % 4) - 1.5,
      z: Math.floor(placedItems.length / 4) - 1.5,
      width: 1,
      height: 0.8,
      depth: 0.6,
      rotation: 0,
    }
    setPlacedItems([...placedItems, newItem])
  }

  const handleMove = (axis, value) => {
    if (!selectedItem) return
    setPlacedItems(placedItems.map((item) =>
      item.id === selectedItem.id
        ? { ...item, [axis]: item[axis] + value }
        : item
    ))
    setSelectedItem({ ...selectedItem, [axis]: selectedItem[axis] + value })
  }

  const handleRotate = () => {
    if (!selectedItem) return
    setPlacedItems(placedItems.map((item) =>
      item.id === selectedItem.id
        ? { ...item, rotation: (item.rotation || 0) + Math.PI / 4 }
        : item
    ))
  }

  const handleDelete = () => {
    if (!selectedItem) return
    setPlacedItems(placedItems.filter((item) => item.id !== selectedItem.id))
    setSelectedItem(null)
  }

  const handleSave = () => {
    const designs = JSON.parse(localStorage.getItem('my-designs') || '[]')
    designs.push({
      id: Date.now(),
      name: designName,
      items: placedItems.length,
      room: '345 × 406',
      date: new Date().toLocaleDateString(),
      preview: placedItems.map((i) => ({ name: i.name, color: furnitureColors[i.category] || '#8B4513' })),
    })
    localStorage.setItem('my-designs', JSON.stringify(designs))
    setShowSaveModal(false)
    navigate('/my-designs')
  }

  return (
    <div className="flex flex-col h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="flex flex-1 overflow-hidden">
        {/* Left Panel - Tool Collection */}
        <div className="w-56 bg-white border-r border-gray-200 flex flex-col overflow-y-auto">
          <div className="p-4 border-b border-gray-100">
            <p className="text-xs font-bold text-[#B8860B] mb-3">✦ Detected in Room</p>
            {placedItems.slice(0, 2).map((item) => (
              <div key={item.id} className="flex items-center gap-2 mb-2 p-2 bg-gray-50 rounded-xl">
                <div className="w-8 h-8 rounded-lg shrink-0" style={{ backgroundColor: furnitureColors[item.category] || '#8B4513' }} />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#1C1F2E] truncate">{item.name}</p>
                  <button
                    onClick={() => setSelectedItem(item)}
                    className="text-xs text-[#B8860B] hover:underline"
                  >
                    + Place in Room
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 flex-1">
            <p className="text-xs font-bold text-gray-400 mb-3">Showroom Catalog</p>
            {catalogProducts.map((product) => (
              <div key={product.id} className="flex items-center gap-2 mb-3">
                <img src={product.image} alt={product.name} className="w-8 h-8 rounded-lg object-cover shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-medium text-[#1C1F2E] truncate">{product.name}</p>
                  <button
                    onClick={() => handleAddToRoom(product)}
                    className="text-xs text-[#B8860B] hover:underline"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Middle - 3D Canvas */}
        <div className="flex-1 flex flex-col relative">
          {/* Top controls */}
          <div className="absolute top-4 left-1/2 -translate-x-1/2 z-10 flex items-center gap-2 bg-white rounded-full px-2 py-1 shadow-sm">
            <button
              onClick={() => setView('2d')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${view === '2d' ? 'bg-[#1C1F2E] text-white' : 'text-gray-500'}`}
            >
              2D Plan
            </button>
            <button
              onClick={() => setView('3d')}
              className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${view === '3d' ? 'bg-[#1C1F2E] text-white' : 'text-gray-500'}`}
            >
              3D View
            </button>
          </div>

          {/* Canvas */}
          <Canvas
            camera={{ position: view === '2d' ? [0, 12, 0] : [6, 5, 6], fov: 50 }}
            className="flex-1"
            onClick={() => setSelectedItem(null)}
          >
            <ambientLight intensity={0.6} />
            <directionalLight position={[5, 10, 5]} intensity={0.8} />
            <Room />
            {placedItems.map((item) => (
              <FurnitureItem
                key={item.id}
                item={item}
                isSelected={selectedItem?.id === item.id}
                onClick={setSelectedItem}
              />
            ))}
            <OrbitControls
              enablePan={true}
              enableZoom={true}
              enableRotate={view === '3d'}
              maxPolarAngle={view === '2d' ? 0 : Math.PI / 2}
            />
          </Canvas>

          {/* Bottom bar */}
          {selectedItem && (
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-10 bg-white rounded-2xl px-4 py-3 shadow-md flex items-center gap-4">
              <div className="text-xs text-gray-400">
                Selected: <span className="font-medium text-[#1C1F2E]">{selectedItem.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <button onClick={() => handleMove('x', -0.5)} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg">← X</button>
                <button onClick={() => handleMove('x', 0.5)} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg">X →</button>
                <button onClick={() => handleMove('z', -0.5)} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg">↑ Z</button>
                <button onClick={() => handleMove('z', 0.5)} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg">Z ↓</button>
                <button onClick={handleRotate} className="text-xs bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded-lg">↻ Rot</button>
                <button onClick={handleDelete} className="text-xs bg-red-100 hover:bg-red-200 text-red-500 px-2 py-1 rounded-lg">🗑</button>
              </div>
            </div>
          )}

          {/* Save button */}
          <div className="absolute bottom-4 right-4 z-10">
            <button
              onClick={() => setShowSaveModal(true)}
              className="bg-[#1C1F2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] flex items-center gap-2"
            >
              💾 Save Design
            </button>
          </div>
        </div>

        {/* Right Panel - AI Designer (placeholder) */}
        <div className="w-56 bg-white border-l border-gray-200 flex flex-col">
          <div className="p-4 border-b border-gray-100">
            <p className="text-xs font-bold text-[#B8860B]">✦ AI Designer</p>
            <p className="text-xs text-gray-400">Smart suggestions based on your room</p>
          </div>
          <div className="flex-1 p-4 flex flex-col gap-2 overflow-y-auto">
            <div className="bg-[#F5F0E8] rounded-xl p-3 text-xs text-gray-600">
              Hi! I am your AI Designer. What kind of style are you looking for? (e.g., "Modern Minimalist", "Cozy Scandinavian")
            </div>
          </div>
          <div className="p-4 border-t border-gray-100">
            <div className="flex items-center gap-2 border border-gray-200 rounded-xl px-3 py-2">
              <input
                type="text"
                placeholder="Ask about styles..."
                className="flex-1 text-xs outline-none bg-transparent text-gray-500"
                disabled
              />
              <button className="text-[#B8860B] opacity-50">✦</button>
            </div>
            <p className="text-xs text-gray-300 text-center mt-2">AI coming soon</p>
          </div>
        </div>
      </div>

      {/* Save Modal */}
      {showSaveModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-sm">
            <h2 className="text-lg font-bold text-[#1C1F2E] mb-1">Save Design</h2>
            <p className="text-sm text-gray-400 mb-4">Name this layout so you can return to it later.</p>
            <div className="mb-4">
              <label className="text-sm text-gray-500 mb-1 block">Design Name</label>
              <input
                value={designName}
                onChange={(e) => setDesignName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]"
              />
            </div>
            <div className="flex justify-between text-sm text-gray-400 mb-6">
              <span>Room: <span className="text-[#1C1F2E] font-medium">345 × 406 cm</span></span>
              <span>Items: <span className="text-[#1C1F2E] font-medium">{placedItems.length}</span></span>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowSaveModal(false)}
                className="flex-1 border border-gray-200 text-gray-500 py-2 rounded-xl text-sm hover:bg-gray-50">
                Cancel
              </button>
              <button onClick={handleSave}
                className="flex-1 bg-[#1C1F2E] text-white py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148]">
                💾 Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default DesignerCanvasPage
