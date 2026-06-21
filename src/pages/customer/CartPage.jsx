import { Link } from 'react-router-dom'
import { Delete } from 'lucide-react'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import useCartStore from '../../store/cartStore'

function CartPage() {
  const { items, removeItem, updateQuantity } = useCartStore()
  const subtotal = items.reduce((sum, i) => sum + i.price * i.quantity, 0)

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-12">
        <h1 className="text-3xl font-bold text-[#1C1F2E] mb-8">Shopping Cart</h1>

        {items.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">Your cart is empty.</p>
            <Link to='/shop' className="bg-[#1C1F2E] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#2d3148]">
              Browse Products
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="col-span-2 flex flex-col gap-4">
              {items.map((item) => (
                <div key={item.id} className="bg-white rounded-2xl p-4 flex items-center gap-4">
                  <img src={item.image} alt={item.name} className="w-20 h-20 object-cover rounded-xl" />
                  <div className="flex-1">
                    <h3 className="font-bold text-[#1C1F2E]">{item.name}</h3>
                    {item.customization && (
                      <p className="text-xs text-gray-400 mt-1">
                        {item.customization.color && (
                          <span className="inline-block w-3 h-3 rounded-full mr-1 align-middle" style={{ backgroundColor: item.customization.color }} />
                        )}
                        {item.customization.fabric} • {item.customization.woodFinish} • {item.customization.size}
                      </p>
                    )}
                    <p className="text-sm text-gray-500 mt-1">₱{item.price.toLocaleString()} each</p>
                  </div>
                  <div className="flex items-center gap-3 border border-gray-200 rounded-full px-3 py-1">
                    <button onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))} className="text-gray-500 hover:text-[#1C1F2E] font-bold">−</button>
                    <span className="text-sm font-medium w-4 text-center">{item.quantity}</span>
                    <button onClick={() => updateQuantity(item.id, item.quantity + 1)} className="text-gray-500 hover:text-[#1C1F2E] font-bold">+</button>
                  </div>
                  <p className="font-bold text-[#1C1F2E] w-24 text-right">₱{(item.price * item.quantity).toLocaleString()}</p>
                  <button onClick={() => removeItem(item.id)} className="text-gray-300 hover:text-red-500">
                    <Delete size={18} />
                  </button>
                </div>
              ))}
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-2xl p-6 h-fit">
              <h2 className="font-bold text-[#1C1F2E] mb-4">Order Summary</h2>
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Subtotal</span>
                <span>₱{subtotal.toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mb-4">
                <span>Estimated Delivery</span>
                <span>Calculated at checkout</span>
              </div>
              <div className="bg-blue-50 text-blue-500 text-xs p-3 rounded-xl mb-4">
                Note: Your cart contains customized items which may require additional manufacturing time.
              </div>
              <div className="flex justify-between font-bold text-[#1C1F2E] mb-6">
                <span>Total</span>
                <span>₱{subtotal.toLocaleString()}</span>
              </div>
              <Link
                to='/checkout'
                className="w-full bg-[#B8860B] text-white py-3 rounded-xl font-medium hover:bg-[#9a7209] transition-colors flex items-center justify-center gap-2"
              >
                Proceed to Checkout →
              </Link>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default CartPage
