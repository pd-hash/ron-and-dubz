import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Sofa, Armchair, Table2, Archive, MirrorRectangular, BookOpenText, Tv2 } from 'lucide-react'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import { productService } from '../../services'
import useAuthStore from '../../store/authStore'

const categoryList = [
  { name: 'Sofas', icon: Sofa, color: 'text-blue-500' },
  { name: 'Chairs', icon: Armchair, color: 'text-orange-500' },
  { name: 'Tables', icon: Table2, color: 'text-green-500' },
  { name: 'Cabinets', icon: Archive, color: 'text-pink-500' },
  { name: 'Dressers', icon: MirrorRectangular, color: 'text-purple-500' },
  { name: 'Shelves', icon: BookOpenText, color: 'text-amber-500' },
  { name: 'TV Stands', icon: Tv2, color: 'text-red-500' },
]

function CategoriesPage() {
  const { token } = useAuthStore()
  const navigate = useNavigate()
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchProducts = async () => {
      const res = await productService.getAll(token)
      if (res.data) setProducts(res.data)
      setLoading(false)
    }

    fetchProducts()
  }, [token])

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-bold text-[#1C1F2E] mb-2">Categories</h1>
        <p className="text-gray-400 mb-8">Browse our collection by furniture type</p>

        <div className="grid grid-cols-3 gap-6">
          {categoryList.map((cat) => {
            const count = products.filter((p) => p.category === cat.name && Number(p.stock ?? 0) > 0).length
            const Icon = cat.icon

            return (
              <button
                key={cat.name}
                onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
                className="bg-white rounded-2xl p-8 flex flex-col items-center gap-3 hover:shadow-md transition-shadow"
              >
                <Icon size={42} className={cat.color} strokeWidth={1.75} />
                <h3 className="font-bold text-[#1C1F2E]">{cat.name}</h3>
                <p className="text-sm text-gray-400">
                  {loading ? 'Loading...' : `${count} ${count === 1 ? 'Product' : 'Products'}`}
                </p>
              </button>
            )
          })}
        </div>
      </div>
    </div>
  )
}

export default CategoriesPage
