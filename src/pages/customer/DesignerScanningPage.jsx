import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'

function DesignerScanningPage() {
  const navigate = useNavigate()
  const [progress, setProgress] = useState(0)
  const [status, setStatus] = useState('Initializing scanner...')

  useEffect(() => {
    const stages = [
      { msg: 'Detecting room boundaries...', target: 25 },
      { msg: 'Measuring dimensions...', target: 50 },
      { msg: 'Detecting furniture objects...', target: 75 },
      { msg: 'Finalizing scan...', target: 100 },
    ]

    let currentStage = 0
    let currentProgress = 0

    const interval = setInterval(() => {
      if (currentProgress >= 100) {
        clearInterval(interval)
        setTimeout(() => navigate('/designer/complete'), 500)
        return
      }

      currentProgress += 2
      setProgress(currentProgress)

      if (currentStage < stages.length && currentProgress >= stages[currentStage].target - 20) {
        setStatus(stages[currentStage].msg)
        currentStage++
      }
    }, 80)

    return () => clearInterval(interval)
  }, [navigate])

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="flex items-center justify-center min-h-[calc(100vh-80px)]">
        <div className="bg-white rounded-2xl p-8 w-full max-w-sm shadow-sm text-center">

          {/* Scanning Animation */}
          <div className="relative w-48 h-48 mx-auto mb-6">
            <img
              src="https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400"
              alt="Room scan"
              className="w-full h-full object-cover rounded-xl"
            />
            {/* Scanner overlay */}
            <div className="absolute inset-0 rounded-xl border-2 border-[#B8860B]">
              {/* Corner brackets */}
              <div className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-[#B8860B] rounded-tl-lg" />
              <div className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-[#B8860B] rounded-tr-lg" />
              <div className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-[#B8860B] rounded-bl-lg" />
              <div className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-[#B8860B] rounded-br-lg" />
              {/* Scanning line */}
              <div
                className="absolute left-0 right-0 h-0.5 bg-[#B8860B] opacity-70 transition-all duration-100"
                style={{ top: `${progress}%` }}
              />
            </div>
          </div>

          <h2 className="text-xl font-bold text-[#1C1F2E] mb-2">Scanning Room...</h2>
          <p className="text-sm text-gray-400 mb-4">{status}</p>

          {/* Progress bar */}
          <div className="w-full bg-gray-100 rounded-full h-2">
            <div
              className="bg-[#B8860B] h-2 rounded-full transition-all duration-100"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-xs text-gray-400 mt-2">{progress}%</p>
        </div>
      </div>
    </div>
  )
}

export default DesignerScanningPage
