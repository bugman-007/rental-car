export default function Home() {
  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-4xl font-bold text-gray-900 mb-8 text-center">
          Car Rental Service
        </h1>
        
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-semibold text-gray-800 mb-4">
            Welcome to Our Car Rental System
          </h2>
          <p className="text-gray-600 mb-6">
            This application demonstrates a Next.js server action implementation for processing car rental returns.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-semibold text-blue-900 mb-2">Server Actions</h3>
              <p className="text-blue-700 text-sm">
                Built with Next.js server actions for seamless server-side processing
              </p>
            </div>
            
            <div className="bg-green-50 p-4 rounded-lg">
              <h3 className="font-semibold text-green-900 mb-2">Database Integration</h3>
              <p className="text-green-700 text-sm">
                Powered by Prisma for robust database operations
              </p>
            </div>
            
            <div className="bg-purple-50 p-4 rounded-lg">
              <h3 className="font-semibold text-purple-900 mb-2">Type Safety</h3>
              <p className="text-purple-700 text-sm">
                Full TypeScript implementation with Zod validation
              </p>
            </div>
            
            <div className="bg-orange-50 p-4 rounded-lg">
              <h3 className="font-semibold text-orange-900 mb-2">Modern UI</h3>
              <p className="text-orange-700 text-sm">
                Styled with Tailwind CSS for responsive design
              </p>
            </div>
          </div>
        </div>
        
        <div className="text-center">
          <a 
            href="/rental-return" 
            className="inline-block bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 transition-colors duration-200"
          >
            Process Rental Return
          </a>
        </div>
      </div>
    </main>
  )
}
