import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import CustomerNavbar from '../../components/common/CustomerNavbar'

function MyDesignsPage() {
  const navigate = useNavigate()
  const [designs, setDesigns] = useState(() => JSON.parse(localStorage.getItem('my-designs') || '[]'))

  const handleDelete = (id) => {
    if (confirm('Delete this design?')) {
      const updated = designs.filter((d) => d.id !== id)
      setDesigns(updated)
      localStorage.setItem('my-designs', JSON.stringify(updated))
    }
  }

  return (
    <div className="min-h-screen bg-[#F5F0E8]">
      <CustomerNavbar />

      <div className="max-w-6xl mx-auto px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-[#1C1F2E]">My Designs</h1>
            <p className="text-sm text-gray-400">Your saved room layouts. Open one to keep editing, or start a new design.</p>
          </div>
          <button
            onClick={() => navigate('/designer')}
            className="bg-[#1C1F2E] text-white px-4 py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148] flex items-center gap-2"
          >
            + New Design
          </button>
        </div>

        {designs.length === 0 ? (
          <div className="text-center py-20">
            <p className="text-gray-400 mb-4">No saved designs yet.</p>
            <button
              onClick={() => navigate('/designer')}
              className="bg-[#1C1F2E] text-white px-6 py-3 rounded-xl font-medium hover:bg-[#2d3148]"
            >
              Start Designing
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-6">
            {designs.map((design) => (
              <div key={design.id} className="bg-white rounded-2xl overflow-hidden hover:shadow-md transition-shadow">
                {/* Preview */}
                <div className="h-40 bg-[#F5F0E8] p-4 flex items-center justify-center">
                  <div className="w-full h-full relative">
                    {design.preview?.map((item, i) => (
                      <div
                        key={i}
                        className="absolute rounded-lg"
                        style={{
                          backgroundColor: item.color,
                          width: `${30 + i * 10}%`,
                          height: `${20 + i * 8}%`,
                          top: `${10 + i * 20}%`,
                          left: `${5 + i * 15}%`,
                          opacity: 0.8,
                        }}
                      />
                    ))}
                  </div>
                </div>

                {/* Info */}
                <div className="p-4">
                  <h3 className="font-bold text-[#1C1F2E] mb-2">{design.name}</h3>
                  <div className="flex items-center gap-3 text-xs text-gray-400 mb-4">
                    <span>🪑 {design.items}</span>
                    <span>📐 {design.room}</span>
                    <span>📅 {design.date}</span>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => navigate('/designer/canvas')}
                      className="flex-1 bg-[#1C1F2E] text-white py-2 rounded-xl text-sm font-medium hover:bg-[#2d3148]"
                    >
                      Open
                    </button>
                    <button
                      onClick={() => handleDelete(design.id)}
                      className="w-10 flex items-center justify-center border border-gray-200 rounded-xl hover:bg-red-50 hover:border-red-200 text-gray-400 hover:text-red-500"
                    >
                      🗑
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default MyDesignsPage
