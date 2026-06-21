import { useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'

function DesignerCompletePage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-sm">

          {/* Success icon */}
          <div className="flex justify-center mb-6">
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center">
              <span className="text-3xl">✓</span>
            </div>
          </div>

          <h2 className="text-xl font-bold text-[#1C1F2E] text-center mb-1">Scan Complete</h2>
          <p className="text-sm text-gray-400 text-center mb-6">Here's what our AI detected</p>

          {/* Dimensions */}
          <div className="border border-gray-100 rounded-xl p-4 mb-3">
            <p className="text-xs text-gray-400 mb-1">Dimensions</p>
            <p className="font-bold text-[#1C1F2E]">3.45m × 5.38m</p>
          </div>

          {/* Detected Furniture */}
          <div className="border border-gray-100 rounded-xl p-4 mb-4">
            <p className="text-xs text-gray-400 mb-2">Detected Furniture (2)</p>
            <div className="flex flex-col gap-1">
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B8860B]" />
                <p className="text-sm text-[#1C1F2E]">Oasis Lounge Chair</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#B8860B]" />
                <p className="text-sm text-[#1C1F2E]">Lumina Velvet Sofa</p>
              </div>
            </div>
          </div>

          {/* Note */}
          <div className="bg-blue-50 text-blue-600 text-xs p-3 rounded-xl mb-6">
            We've generated an empty 3D room for you. Your detected furniture has been saved to your Tool Collection so you can redesign from scratch!
          </div>

          {/* Buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={() => navigate('/designer/canvas')}
              className="w-full bg-[#1C1F2E] text-white py-3 rounded-xl font-medium hover:bg-[#2d3148] transition-colors"
            >
              Start Designing
            </button>
            <button
              onClick={() => navigate('/designer')}
              className="w-full text-gray-400 text-sm hover:text-[#1C1F2E]"
            >
              Adjust Manually
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesignerCompletePage