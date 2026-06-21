import { useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'

function DesignerSetupPage() {
  const navigate = useNavigate()

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="bg-white rounded-2xl p-8 w-full max-w-md shadow-sm">

          {/* Icon */}
          <div className="flex flex-col items-center mb-6">
            <div className="bg-[#1C1F2E] rounded-2xl p-4 mb-3">
              <span className="text-3xl">🪑</span>
            </div>
            <h1 className="text-2xl font-bold text-[#1C1F2E]">Room Setup</h1>
            <p className="text-sm text-gray-400 mt-1">How would you like to create your showroom?</p>
          </div>

          {/* Options */}
          <div className="flex flex-col gap-3">
            {/* Scan My Room */}
            <button
              onClick={() => navigate('/designer/scanning')}
              className="flex items-center gap-4 p-4 border-2 border-[#B8860B] rounded-xl hover:bg-yellow-50 transition-colors text-left"
            >
              <div className="bg-[#F5F0E8] rounded-xl p-3">
                <span className="text-2xl">📷</span>
              </div>
              <div>
                <p className="font-bold text-[#1C1F2E]">Scan My Room</p>
                <p className="text-xs text-gray-400">Use AI to detect dimensions and existing furniture</p>
              </div>
            </button>

            {/* Manual Setup */}
            <button
              onClick={() => navigate('/designer/canvas')}
              className="flex items-center gap-4 p-4 border border-gray-200 rounded-xl hover:bg-gray-50 transition-colors text-left"
            >
              <div className="bg-[#F5F0E8] rounded-xl p-3">
                <span className="text-2xl">✏️</span>
              </div>
              <div>
                <p className="font-bold text-[#1C1F2E]">Manual Setup</p>
                <p className="text-xs text-gray-400">Enter your room dimensions manually</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default DesignerSetupPage