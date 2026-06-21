import { useState, useEffect } from 'react'
import { Pencil, Delete, Upload } from 'lucide-react'
import AdminSidebar from '../../components/common/AdminSidebar'
import { productService } from '../../services'
import useAuthStore from '../../store/authStore'

const deriveStatus = (stock) => {
  const value = Number(stock) || 0
  if (value <= 0) return 'Out of Stock'
  if (value <= 3) return 'Limited'
  return 'In Stock'
}

function InventoryPage() {
  const { token } = useAuthStore()
  const [products, setProducts] = useState([])
  const [search, setSearch] = useState('')
  const [showModal, setShowModal] = useState(false)
  const [editProduct, setEditProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ name: '', category: '', price: '', stock: '', image: '', description: '' })
  const [imageFileName, setImageFileName] = useState('')
  const visibleProducts = products.filter((product) => product.status !== 'Archived')
  const categories = [...new Set(visibleProducts.map((product) => product.category).filter(Boolean))]

  useEffect(() => {
    let active = true

    const fetchProducts = async () => {
      setLoading(true)
      const res = await productService.getAll(token)
      if (!active) return
      if (res.data) setProducts(res.data)
      setLoading(false)
    }

    fetchProducts()

    return () => {
      active = false
    }
  }, [token])

  const filtered = visibleProducts.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()))
  const lowStockProducts = visibleProducts.filter((p) => Number(p.stock ?? 0) > 0 && Number(p.stock ?? 0) <= 3)
  const outOfStockProducts = visibleProducts.filter((p) => Number(p.stock ?? 0) <= 0)

  const handleOpenAdd = () => {
    setEditProduct(null)
    setForm({ name: '', category: '', price: '', stock: '', image: '', description: '' })
    setImageFileName('')
    setShowModal(true)
  }

  const handleOpenEdit = (product) => {
    setEditProduct(product)
    setForm({
      name: product.name,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image: product.image,
      description: product.description,
    })
    setImageFileName('')
    setShowModal(true)
  }

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    const reader = new FileReader()
    reader.onload = () => {
      setForm((current) => ({ ...current, image: reader.result }))
      setImageFileName(file.name)
    }
    reader.readAsDataURL(file)
  }

  const handleSave = async () => {
    try {
      const payload = {
        ...form,
        stock: Number(form.stock) || 0,
        status: deriveStatus(form.stock),
      }

      const res = editProduct
        ? await productService.update(editProduct.id, payload, token)
        : await productService.create(payload, token)

      if (!res.ok) {
        throw new Error(res.message || 'Unable to save product.')
      }

      setShowModal(false)
      const refresh = await productService.getAll(token)
      if (refresh.data) setProducts(refresh.data)
    } catch (error) {
      alert(error.message || 'Unable to save product.')
    }
  }

  const handleDelete = async (id) => {
    if (confirm('Delete this product?')) {
      try {
        const res = await productService.delete(id, token)
        if (!res.ok) {
          throw new Error(res.message || 'Unable to delete product.')
        }

        const refresh = await productService.getAll(token)
        if (refresh.data) setProducts(refresh.data)
      } catch (error) {
        alert(error.message || 'Unable to delete product.')
      }
    }
  }

  const statusColor = (status) => {
    if (status === 'In Stock') return 'bg-green-100 text-green-600'
    if (status === 'Limited') return 'bg-yellow-100 text-yellow-600'
    return 'bg-red-100 text-red-500'
  }

  return (
    <div className="flex min-h-screen bg-[#F5F0E8]">
      <AdminSidebar />

      <div className="flex-1 p-8">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1F2E]">Inventory Management</h1>
            <p className="text-sm text-gray-400">Manage your products, stock, and variations</p>
          </div>
          <button onClick={handleOpenAdd}
            className="bg-[#1C1F2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] flex items-center gap-2">
            + Add Product
          </button>
        </div>

        <div className="bg-white rounded-2xl p-6">
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="rounded-xl bg-amber-50 border border-amber-200 p-4">
              <p className="text-xs text-amber-700 font-medium">Low Stock</p>
              <p className="text-2xl font-bold text-[#1C1F2E]">{lowStockProducts.length}</p>
              <p className="text-xs text-amber-700">Needs restocking soon</p>
            </div>
            <div className="rounded-xl bg-red-50 border border-red-200 p-4">
              <p className="text-xs text-red-600 font-medium">Out of Stock</p>
              <p className="text-2xl font-bold text-[#1C1F2E]">{outOfStockProducts.length}</p>
              <p className="text-xs text-red-600">Unavailable items</p>
            </div>
            <div className="rounded-xl bg-blue-50 border border-blue-200 p-4">
              <p className="text-xs text-blue-600 font-medium">Total Products</p>
              <p className="text-2xl font-bold text-[#1C1F2E]">{visibleProducts.length}</p>
              <p className="text-xs text-blue-600">Synced from system data</p>
            </div>
          </div>

          {(lowStockProducts.length > 0 || outOfStockProducts.length > 0) && (
            <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-sm font-medium text-[#1C1F2E] mb-1">Inventory Alert</p>
              <p className="text-sm text-amber-700">
                {lowStockProducts.length} item(s) are low on stock and {outOfStockProducts.length} item(s) are out of stock.
              </p>
            </div>
          )}

          <input
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="border border-gray-200 rounded-xl px-4 py-2 text-sm outline-none focus:border-[#B8860B] w-72 mb-6"
          />

          {loading ? (
            <div className="text-center py-12 text-gray-400">Loading products...</div>
          ) : (
            <table className="w-full">
              <thead>
                <tr className="text-left text-xs text-gray-400 border-b border-gray-100">
                  <th className="pb-3">Product</th>
                  <th className="pb-3">Category</th>
                  <th className="pb-3">Price</th>
                  <th className="pb-3">Stock</th>
                  <th className="pb-3">Status</th>
                  <th className="pb-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((product) => (
                  <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50">
                    <td className="py-3">
                      <div className="flex items-center gap-3">
                        <img src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                        <span className="text-sm font-medium text-[#1C1F2E]">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-3 text-sm text-gray-500">{product.category}</td>
                    <td className="py-3 text-sm text-gray-500">PHP {Number(product.price).toLocaleString()}</td>
                    <td className="py-3 text-sm text-gray-500">{product.stock}</td>
                    <td className="py-3">
                      <span className={`text-xs px-2 py-1 rounded-full font-medium ${statusColor(product.status)}`}>
                        {product.status}
                      </span>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <button onClick={() => handleOpenEdit(product)} className="text-gray-400 hover:text-[#1C1F2E]">
                          <Pencil size={16} />
                        </button>
                        <button onClick={() => handleDelete(product.id)} className="text-gray-400 hover:text-red-500">
                          <Delete size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md">
            <h2 className="text-lg font-bold text-[#1C1F2E] mb-4">{editProduct ? 'Edit Product' : 'Add Product'}</h2>
            <div className="flex flex-col gap-3">
              {[['Product Name', 'name'], ['Description', 'description']].map(([label, key]) => (
                <div key={key}>
                  <label className="text-sm text-gray-500 mb-1 block">{label}</label>
                  <input value={form[key]} onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]" />
                </div>
              ))}
              <div>
                <label className="text-sm text-gray-500 mb-1 block">Category</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B] bg-white"
                >
                  <option value="" disabled>{categories.length > 0 ? 'Select a category' : 'No categories available'}</option>
                  {[...categories, ...(form.category && !categories.includes(form.category) ? [form.category] : [])].map((category) => (
                    <option key={category} value={category}>{category}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm text-gray-500 mb-1 block">Upload Image</label>
                <label className="w-full border border-dashed border-gray-300 rounded-xl px-3 py-3 text-sm text-gray-500 flex items-center justify-between gap-3 cursor-pointer hover:border-[#B8860B]">
                  <span className="truncate">{imageFileName || 'Choose a file from your device'}</span>
                  <span className="inline-flex items-center gap-2 text-[#1C1F2E] font-medium">
                    <Upload size={14} />
                    Upload
                  </span>
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                </label>
                {form.image && (
                  <div className="mt-3">
                    <img src={form.image} alt="Preview" className="w-24 h-24 rounded-xl object-cover border border-gray-200" />
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Price</label>
                  <input type="number" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]" />
                </div>
                <div>
                  <label className="text-sm text-gray-500 mb-1 block">Stock</label>
                  <input type="number" value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm outline-none focus:border-[#B8860B]" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setShowModal(false)} className="px-4 py-2 text-sm text-gray-500 hover:text-[#1C1F2E]">Cancel</button>
              <button onClick={handleSave} className="bg-[#1C1F2E] text-white px-6 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148]">Save</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default InventoryPage
