import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import { productService } from '../../services'
import useAuthStore from '../../store/authStore'
import useCartStore from '../../store/cartStore'

const customOptions = {
  style: ['Modern', 'Classic', 'Minimalist'],
  color: ['#2D6A4F', '#1B4965', '#1C1F2E', '#F4A261'],
  fabric: ['Velvet', 'Linen', 'Premium Leather'],
  woodFinish: ['Walnut', 'Oak'],
  size: ['Standard', 'Large'],
}

function ProductDetailPage() {
  const { id } = useParams()
  const { token } = useAuthStore()
  const addItem = useCartStore((state) => state.addItem)

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState({
    style: 'Modern',
    color: '#2D6A4F',
    fabric: 'Velvet',
    woodFinish: 'Walnut',
    size: 'Standard',
  })
  const [quantity, setQuantity] = useState(1)
  const [added, setAdded] = useState(false)

  useEffect(() => {
    const fetchProduct = async () => {
      const res = await productService.getOne(id, token)
      if (res.data) setProduct(res.data)
      setLoading(false)
    }
    fetchProduct()
  }, [id, token])

  const handleAddToCart = () => {
    addItem({ ...product, quantity, customization: selected })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
  }

  if (loading) return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />
      <div className="text-center py-20 text-gray-400">Loading product...</div>
    </div>
  )

  if (!product) return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />
      <div className="text-center py-20 text-gray-400">Product not found.</div>
    </div>
  )

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-8">
        <Link to='/shop' className="text-sm text-gray-500 hover:text-[#B8860B] mb-6 inline-block">
          ← Back to Catalog
        </Link>

        <div className="grid grid-cols-2 gap-12">
          {/* Left - Image */}
          <div>
            <div className="bg-white rounded-2xl overflow-hidden mb-4">
              <img src={product.image} alt={product.name} className="w-full h-96 object-cover" />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-white rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">Dimensions</p>
                <p className="text-sm font-medium text-[#1C1F2E]">As per specification</p>
              </div>
              <div className="bg-white rounded-xl p-4">
                <p className="text-xs text-gray-400 mb-1">Availability</p>
                <p className={`text-sm font-medium ${product.stock > 0 ? 'text-green-500' : 'text-red-500'}`}>
                  {product.stock > 0 ? `${product.stock} in stock` : 'Out of stock'}
                </p>
              </div>
            </div>
          </div>

          {/* Right - Details */}
          <div>
            <p className="text-sm text-[#B8860B] font-medium mb-1">{product.category}</p>
            <h1 className="text-3xl font-bold text-[#1C1F2E] mb-2">{product.name}</h1>
            <p className="text-gray-500 text-sm mb-6">{product.description}</p>

            <div className="bg-white rounded-2xl p-6 mb-6">
              <h3 className="font-bold text-[#1C1F2E] mb-4">Customize Your Piece</h3>

              {/* Style */}
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-500">Style</p>
                  <p className="text-sm font-medium text-[#1C1F2E]">{selected.style}</p>
                </div>
                <div className="flex gap-2">
                  {customOptions.style.map((s) => (
                    <button key={s} onClick={() => setSelected({ ...selected, style: s })}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors
                        ${selected.style === s ? 'bg-[#1C1F2E] text-white border-[#1C1F2E]' : 'border-gray-200 text-gray-600 hover:border-[#1C1F2E]'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-500">Color</p>
                </div>
                <div className="flex gap-2">
                  {customOptions.color.map((c) => (
                    <button key={c} onClick={() => setSelected({ ...selected, color: c })}
                      className={`w-8 h-8 rounded-full border-2 transition-all
                        ${selected.color === c ? 'border-[#1C1F2E] scale-110' : 'border-transparent'}`}
                      style={{ backgroundColor: c }} />
                  ))}
                </div>
              </div>

              {/* Fabric */}
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-500">Fabric</p>
                  <p className="text-sm font-medium text-[#1C1F2E]">{selected.fabric}</p>
                </div>
                <div className="flex gap-2">
                  {customOptions.fabric.map((f) => (
                    <button key={f} onClick={() => setSelected({ ...selected, fabric: f })}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors
                        ${selected.fabric === f ? 'bg-[#1C1F2E] text-white border-[#1C1F2E]' : 'border-gray-200 text-gray-600 hover:border-[#1C1F2E]'}`}>
                      {f}
                    </button>
                  ))}
                </div>
              </div>

              {/* Wood Finish */}
              <div className="mb-4">
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-500">Wood Finish</p>
                  <p className="text-sm font-medium text-[#1C1F2E]">{selected.woodFinish}</p>
                </div>
                <div className="flex gap-2">
                  {customOptions.woodFinish.map((w) => (
                    <button key={w} onClick={() => setSelected({ ...selected, woodFinish: w })}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors
                        ${selected.woodFinish === w ? 'bg-[#1C1F2E] text-white border-[#1C1F2E]' : 'border-gray-200 text-gray-600 hover:border-[#1C1F2E]'}`}>
                      {w}
                    </button>
                  ))}
                </div>
              </div>

              {/* Size */}
              <div>
                <div className="flex justify-between mb-2">
                  <p className="text-sm text-gray-500">Size</p>
                  <p className="text-sm font-medium text-[#1C1F2E]">{selected.size}</p>
                </div>
                <div className="flex gap-2">
                  {customOptions.size.map((s) => (
                    <button key={s} onClick={() => setSelected({ ...selected, size: s })}
                      className={`px-3 py-1 rounded-full text-sm border transition-colors
                        ${selected.size === s ? 'bg-[#1C1F2E] text-white border-[#1C1F2E]' : 'border-gray-200 text-gray-600 hover:border-[#1C1F2E]'}`}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Price & Add to Cart */}
            <div className="flex items-center justify-between mb-4">
              <div>
                <p className="text-xs text-gray-400">Final Price</p>
                <p className="text-3xl font-bold text-[#1C1F2E]">₱{Number(product.price).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-3 border border-gray-200 rounded-full px-4 py-2 bg-white">
                <button onClick={() => setQuantity(Math.max(1, quantity - 1))} className="text-gray-500 hover:text-[#1C1F2E] font-bold">−</button>
                <span className="text-sm font-medium w-4 text-center">{quantity}</span>
                <button onClick={() => setQuantity(quantity + 1)} className="text-gray-500 hover:text-[#1C1F2E] font-bold">+</button>
              </div>
            </div>

            <button
              onClick={handleAddToCart}
              disabled={product.stock === 0}
              className="w-full bg-[#1C1F2E] text-white py-3 rounded-xl font-medium hover:bg-[#2d3148] transition-colors disabled:opacity-50"
            >
              {product.stock === 0 ? 'Out of Stock' : added ? '✓ Added to Cart!' : '🛒 Add to Cart'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage
