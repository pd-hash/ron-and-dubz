import { Link } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'
import useAuthStore from '../../store/authStore'

const features = [
  {
    icon: '🏠',
    title: 'Visualize Your Space Before You Buy',
    desc: 'Create a digital representation of your room by uploading images or providing room dimensions. The system generates a 3D environment where furniture arrangements can be explored and evaluated before making purchasing decisions.',
  },
  {
    icon: '🤖',
    title: 'Intelligent Furniture Layout Suggestions',
    desc: 'Receive personalized furniture arrangement recommendations based on room dimensions, available space, and design preferences. The system helps optimize functionality, accessibility, and visual balance within your interior environment.',
  },
  {
    icon: '📱',
    title: 'Customize Furniture in Real Time',
    desc: 'Preview furniture directly within your actual space using Augmented Reality technology. Modify furniture attributes such as color, material, texture, dimensions, and design variations while instantly viewing the changes in a realistic environment.',
  },
  {
    icon: '🛋️',
    title: 'Explore Our Furniture Collection',
    desc: 'Browse a wide selection of furniture products, including sofas, dining sets, beds, cabinets, office furniture, and customized furniture solutions designed to suit different lifestyles and interior design preferences.',
  },
]

function HomePage() {
  const { user } = useAuthStore()
  const username = user?.email?.split('@')[0]

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      {/* Hero */}
      <div
        className="relative h-140 flex items-center justify-center text-center px-8"
        style={{
          background: 'linear-gradient(rgba(28,31,46,0.78), rgba(28,31,46,0.78)), url(https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=1400) center/cover'
        }}
      >
        <div className="max-w-3xl">
          <p className="text-[#B8860B] text-sm font-medium tracking-widest uppercase mb-3">
            Welcome back, {username}!
          </p>
          <h1 className="text-5xl font-bold text-white mb-4 leading-tight">
            Design Your Dream Space with{' '}
            <span className="text-[#B8860B]">Ron and Dubz Furniture</span>
          </h1>
          <p className="text-gray-300 text-lg mb-8 leading-relaxed">
            Transform your interior design ideas into reality through intelligent furniture layout recommendations,
            interactive 3D room visualization, and Augmented Reality furniture customization. Experience a smarter
            and more personalized way of designing your living space.
          </p>
          <div className="flex items-center justify-center gap-4">
            <Link to='/shop'
              className="bg-[#B8860B] text-white px-8 py-3 rounded-full font-medium hover:bg-[#9a7209] transition-colors">
              Explore Collection
            </Link>
            <Link to='/designer'
              className="border border-white text-white px-8 py-3 rounded-full font-medium hover:bg-white hover:text-[#1C1F2E] transition-colors flex items-center gap-2">
              ✦ Try 3D Designer
            </Link>
          </div>
        </div>
      </div>

      {/* About Section */}
      <div className="bg-[#1C1F2E] py-16 px-8">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-2 gap-12 items-center">
            <div>
              <p className="text-[#B8860B] text-sm font-medium tracking-widest uppercase mb-3">About Us</p>
              <h2 className="text-3xl font-bold text-white mb-4">Ron and Dubz Furniture</h2>
              <p className="text-gray-400 leading-relaxed">
                Ron and Dubz Furniture is a furniture business located in{' '}
                <span className="text-white">Tanza, Cavite</span>, specializing in high-quality
                ready-made and customized furniture solutions for residential and commercial spaces.
                The company is committed to providing functional, stylish, and customer-centered
                furniture products tailored to various interior design needs.
              </p>
            </div>
            <div className="bg-[#252837] rounded-2xl p-6">
              <p className="text-[#B8860B] text-sm font-medium mb-4 uppercase tracking-widest">The System</p>
              <h3 className="text-white font-bold text-lg mb-3">
                Web-Based Furniture Layout Recommendation and AR Customization System
              </h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Designed to help customers visualize room layouts, customize furniture designs, and explore
                personalized furniture recommendations through a centralized web-based platform. By integrating
                Artificial Intelligence and Augmented Reality technologies, the system enhances customer
                decision-making and improves the furniture shopping experience.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Features */}
      <div className="py-16 px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <p className="text-[#B8860B] text-sm font-medium tracking-widest uppercase mb-2">What We Offer</p>
            <h2 className="text-3xl font-bold text-[#1C1F2E]">Why Choose Ron and Dubz Furniture</h2>
            <p className="text-gray-400 mt-2 max-w-2xl mx-auto">
              Combining expert craftsmanship with modern technology, Ron and Dubz Furniture offers customers
              a more convenient, interactive, and efficient way to discover, customize, and purchase furniture
              that fits their space and style.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-6">
            {features.map((f) => (
              <div key={f.title} className="bg-white rounded-2xl p-6 flex gap-4 hover:shadow-md transition-shadow">
                <div className="text-4xl shrink-0">{f.icon}</div>
                <div>
                  <h3 className="font-bold text-[#1C1F2E] mb-2">{f.title}</h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{f.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* How It Works */}
      <div className="py-16 px-8 bg-white">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-12">
            <p className="text-[#B8860B] text-sm font-medium tracking-widest uppercase mb-2">The Process</p>
            <h2 className="text-3xl font-bold text-[#1C1F2E]">How It Works</h2>
            <p className="text-gray-400 mt-2 max-w-xl mx-auto">
              From browsing to delivery — here is how easy it is to get your perfect furniture with Ron and Dubz.
            </p>
          </div>

          {/* Row 1 */}
          <div className="grid grid-cols-5 gap-4 items-start mb-8">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                🛋️
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">1</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Browse Collection</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Explore our wide range of furniture products across multiple categories from sofas to TV stands.</p>
            </div>

            <div className="flex items-center justify-center pt-6">
              <div className="w-full h-0.5 bg-[#B8860B] relative">
                <span className="absolute right-0 -top-1.5 text-[#B8860B]">▶</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                🪄
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">2</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Design Your Room</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Use our 3D Room Designer to place and arrange furniture in a digital version of your room.</p>
            </div>

            <div className="flex items-center justify-center pt-6">
              <div className="w-full h-0.5 bg-[#B8860B] relative">
                <span className="absolute right-0 -top-1.5 text-[#B8860B]">▶</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                📱
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">3</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Customize in AR</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Preview furniture in your actual space using Augmented Reality and customize colors, materials, and size.</p>
            </div>
          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-5 gap-4 items-start">
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                🛒
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">4</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Place Your Order</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Add your customized furniture to cart, choose your delivery option, and complete checkout securely.</p>
            </div>

            <div className="flex items-center justify-center pt-6">
              <div className="w-full h-0.5 bg-[#B8860B] relative">
                <span className="absolute right-0 -top-1.5 text-[#B8860B]">▶</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                🏭
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">5</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Manufacturing</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Our skilled craftsmen build your customized furniture with precision and high-quality materials.</p>
            </div>

            <div className="flex items-center justify-center pt-6">
              <div className="w-full h-0.5 bg-[#B8860B] relative">
                <span className="absolute right-0 -top-1.5 text-[#B8860B]">▶</span>
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-2xl bg-[#F5F0E8] flex items-center justify-center text-3xl mb-4 relative">
                🚚
                <span className="absolute -top-2 -right-2 w-6 h-6 rounded-full bg-[#B8860B] text-white text-xs flex items-center justify-center font-bold">6</span>
              </div>
              <h3 className="font-bold text-[#1C1F2E] mb-2">Delivery</h3>
              <p className="text-sm text-gray-400 leading-relaxed">Your furniture is carefully packed and delivered to your doorstep. Track your order every step of the way.</p>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link to='/shop'
              className="bg-[#1C1F2E] text-white px-8 py-3 rounded-full font-medium hover:bg-[#2d3148] transition-colors inline-flex items-center gap-2">
              Get Started →
            </Link>
          </div>
        </div>
      </div>

      {/* CTA Banner */}
      <div
        className="py-16 px-8 text-center"
        style={{
          background: 'linear-gradient(rgba(28,31,46,0.92), rgba(28,31,46,0.92)), url(https://images.unsplash.com/photo-1449247709967-d4461a6a6103?w=1400) center/cover'
        }}
      >
        <h2 className="text-3xl font-bold text-white mb-3">Start Designing Today</h2>
        <p className="text-gray-400 max-w-2xl mx-auto mb-6">
          Explore furniture collections, create your room layout, customize furniture in Augmented Reality,
          and discover the perfect arrangement for your space. All of it within a single platform.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to='/shop'
            className="bg-[#B8860B] text-white px-8 py-3 rounded-full font-medium hover:bg-[#9a7209] transition-colors">
            Browse Collection
          </Link>
          <Link to='/designer'
            className="border border-white text-white px-8 py-3 rounded-full font-medium hover:bg-white hover:text-[#1C1F2E] transition-colors">
            ✦ Open 3D Designer
          </Link>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-[#1C1F2E] py-12 px-8">
        <div className="max-w-6xl mx-auto grid grid-cols-3 gap-8">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="bg-[#B8860B] rounded-xl p-2">
                <span className="text-white text-sm">🏠</span>
              </div>
              <div>
                <p className="font-bold text-white text-sm">Ron and Dubz</p>
                <p className="text-xs text-gray-400">Furniture Shop</p>
              </div>
            </div>
            <p className="text-gray-400 text-sm leading-relaxed">
              Combining expert craftsmanship with modern technology for a better furniture shopping experience.
            </p>
          </div>

          <div>
            <h3 className="font-bold text-white mb-4">Visit Our Shop</h3>
            <div className="flex flex-col gap-2 text-sm text-gray-400">
              <p>📍 Purok 7, Mandalaang Malaki, Barangay Bunga, Tanza, Cavite</p>
              <p>📞 09101898431</p>
              <p>✉️ ronanddubz19@gmail.com</p>
              <a
                href="https://www.facebook.com/share/1DA1zUJkia/"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#B8860B] hover:underline"
              >
                📘 Ron and Dubz Furniture Shop
              </a>
            </div>
          </div>

          <div>
            <h3 className="font-bold text-white mb-4">Business Hours</h3>
            <div className="flex flex-col gap-2 text-sm text-gray-400">
              <div className="flex justify-between">
                <span>Monday – Saturday</span>
                <span className="text-white">8:00 AM – 5:00 PM</span>
              </div>
              <div className="flex justify-between">
                <span>Sunday</span>
                <span className="text-red-400">Closed</span>
              </div>
            </div>
          </div>
        </div>

        <div className="max-w-6xl mx-auto border-t border-gray-700 mt-8 pt-6 text-center">
          <p className="text-gray-500 text-xs">© 2026 Ron and Dubz Furniture. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}

export default HomePage