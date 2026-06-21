import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import { productService } from '../../services'
import useAuthStore from '../../store/authStore'

const categories = ['All', 'Sofas', 'Chairs', 'Tables', 'Cabinets', 'Dressers', 'Shelves', 'TV Stands']

function ShopPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [loading, setLoading] = useState(true)
  const { token } = useAuthStore()

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true)
      const res = await productService.getAll(token)
      if (res.data) setProducts(res.data)
      setLoading(false)
    }
    fetchProducts()
  }, [token])

  const activeCategory = searchParams.get('category') || 'All'

  const filtered = products.filter((p) => {
    const matchCategory = activeCategory === 'All' || p.category === activeCategory
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase())
    const matchStock = Number(p.stock ?? 0) > 0
    return matchCategory && matchSearch && matchStock
  })

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-12">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-[#1C1F2E] mb-2">
            {activeCategory === 'All' ? 'Shop Collection' : activeCategory}
          </h1>
          <p className="text-gray-500">
            {activeCategory === 'All'
              ? 'Discover our range of premium furniture. Customize materials, colors, and sizes to perfectly fit your space.'
              : `Showing available furniture in ${activeCategory}.`}
          </p>
        </div>

        {/* Filters */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex gap-2 flex-wrap">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSearchParams(cat === 'All' ? {} : { category: cat })}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-colors
                  ${activeCategory === cat
                    ? 'bg-[#1C1F2E] text-white'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'}`}
              >
                {cat}
              </button>
            ))}
          </div>
          <input
            type="text"
            placeholder="Search furniture..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-full px-4 py-2 text-sm outline-none focus:border-[#B8860B] bg-white"
          />
        </div>

        {/* Loading */}
        {loading && (
          <div className="text-center py-20 text-gray-400">Loading products...</div>
        )}

        {/* Product Grid */}
        {!loading && (
          <div className="grid grid-cols-4 gap-6">
            {filtered.map((product) => (
              <Link
                key={product.id}
                to={`/shop/${product.id}`}
                className="bg-white rounded-2xl overflow-hidden hover:shadow-md transition-shadow"
              >
                <div className="relative">
                  <img src={product.image} alt={product.name} className="w-full h-48 object-cover" />
                  {product.status === 'Limited' && (
                    <span className="absolute top-2 right-2 bg-[#B8860B] text-white text-xs px-2 py-1 rounded-full">Limited</span>
                  )}
                  {product.status === 'Out of Stock' && (
                    <span className="absolute top-2 right-2 bg-red-500 text-white text-xs px-2 py-1 rounded-full">Out of Stock</span>
                  )}
                </div>
                <div className="p-4">
                  <p className="text-xs text-gray-400 mb-1">{product.category}</p>
                  <h3 className="font-bold text-[#1C1F2E] text-sm mb-3">{product.name}</h3>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-[#1C1F2E]">₱{Number(product.price).toLocaleString()}</span>
                    <span className="text-xs text-[#B8860B] font-medium">Customize →</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {!loading && filtered.length === 0 && (
          <div className="text-center py-20 text-gray-400">No products found.</div>
        )}
      </div>
    </div>
  )
}

export default ShopPage
