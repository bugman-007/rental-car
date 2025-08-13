'use client'

import { useState } from 'react'
import { processRentalReturn } from '../actions/rental-return'

// Example 1: Basic Form Component
export function BasicRentalReturnForm() {
  const [formData, setFormData] = useState({
    rentalId: '',
    odometerEnd: '',
    damageReport: ''
  })
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    
    try {
      const response = await processRentalReturn({
        rentalId: formData.rentalId,
        odometerEnd: parseInt(formData.odometerEnd),
        damageReport: formData.damageReport || undefined
      })
      
      setResult(response)
    } catch (error) {
      setResult({
        success: false,
        message: 'An unexpected error occurred'
      })
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Process Rental Return</h2>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700">
            Rental ID *
          </label>
          <input
            type="text"
            value={formData.rentalId}
            onChange={(e) => setFormData(prev => ({ ...prev, rentalId: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            End Odometer Reading *
          </label>
          <input
            type="number"
            value={formData.odometerEnd}
            onChange={(e) => setFormData(prev => ({ ...prev, odometerEnd: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-gray-700">
            Damage Report (Optional)
          </label>
          <textarea
            value={formData.damageReport}
            onChange={(e) => setFormData(prev => ({ ...prev, damageReport: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={isLoading}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isLoading ? 'Processing...' : 'Process Return'}
        </button>
      </form>

      {result && (
        <div className={`mt-4 p-4 rounded-md ${
          result.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
        }`}>
          <p className="font-medium">{result.message}</p>
          {result.errors && (
            <ul className="mt-2 list-disc list-inside text-sm">
              {result.errors.map((error: any, index: number) => (
                <li key={index}>{error.field}: {error.message}</li>
              ))}
            </ul>
          )}
          {result.success && result.data && (
            <div className="mt-2 text-sm">
              <p>Rental ID: {result.data.rentalId}</p>
              <p>Returned At: {new Date(result.data.returnedAt).toLocaleString()}</p>
              <p>Odometer: {result.data.odometerReading}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

// Example 2: Programmatic Usage
export function ProgrammaticExample() {
  const [results, setResults] = useState<any[]>([])

  const handleBatchProcess = async () => {
    const rentals = [
      { rentalId: 'rental-001', odometerEnd: 45000 },
      { rentalId: 'rental-002', odometerEnd: 52000, damageReport: 'Minor scratch' },
      { rentalId: 'rental-003', odometerEnd: 38000 }
    ]

    const batchResults = []

    for (const rental of rentals) {
      try {
        const result = await processRentalReturn(rental)
        batchResults.push({ ...rental, result })
      } catch (error) {
        batchResults.push({ ...rental, result: { success: false, message: 'Error' } })
      }
    }

    setResults(batchResults)
  }

  return (
    <div className="max-w-2xl mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Batch Processing Example</h2>
      
      <button
        onClick={handleBatchProcess}
        className="bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700"
      >
        Process Batch Returns
      </button>

      {results.length > 0 && (
        <div className="mt-4 space-y-2">
          <h3 className="font-medium">Results:</h3>
          {results.map((item, index) => (
            <div key={index} className="p-3 border rounded-md">
              <p className="font-medium">Rental: {item.rentalId}</p>
              <p className={`text-sm ${item.result.success ? 'text-green-600' : 'text-red-600'}`}>
                {item.result.message}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

// Example 3: Error Handling Patterns
export function ErrorHandlingExample() {
  const [errorType, setErrorType] = useState<string>('')

  const testErrorScenarios = async () => {
    const scenarios = {
      'validation': () => processRentalReturn({
        rentalId: '',
        odometerEnd: -100
      } as any),
      
      'authentication': async () => {
        // This would require mocking getCurrentUser to return null
        return processRentalReturn({
          rentalId: 'test',
          odometerEnd: 50000
        })
      },
      
      'permissions': async () => {
        // This would require mocking hasPermission to return false
        return processRentalReturn({
          rentalId: 'test',
          odometerEnd: 50000
        })
      }
    }

    if (scenarios[errorType as keyof typeof scenarios]) {
      try {
        const result = await scenarios[errorType as keyof typeof scenarios]()
        console.log('Error test result:', result)
      } catch (error) {
        console.error('Error test failed:', error)
      }
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">Error Handling Test</h2>
      
      <select
        value={errorType}
        onChange={(e) => setErrorType(e.target.value)}
        className="block w-full px-3 py-2 border border-gray-300 rounded-md"
      >
        <option value="">Select error scenario</option>
        <option value="validation">Validation Error</option>
        <option value="authentication">Authentication Error</option>
        <option value="permissions">Permission Error</option>
      </select>

      <button
        onClick={testErrorScenarios}
        disabled={!errorType}
        className="mt-4 w-full bg-red-600 text-white py-2 px-4 rounded-md hover:bg-red-700 disabled:opacity-50"
      >
        Test Error Scenario
      </button>
    </div>
  )
}

// Example 4: Integration with External Systems
export function IntegrationExample() {
  const [integrationData, setIntegrationData] = useState<any>(null)

  const processWithExternalData = async () => {
    // Simulate fetching data from external system
    const externalData = {
      rentalId: 'ext-rental-001',
      odometerEnd: 48000,
      damageReport: 'Data from external system',
      externalReference: 'EXT-REF-123'
    }

    try {
      // Process the rental return
      const result = await processRentalReturn({
        rentalId: externalData.rentalId,
        odometerEnd: externalData.odometerEnd,
        damageReport: externalData.damageReport
      })

      if (result.success) {
        // Update external system with success
        console.log('External system updated with success')
        
        // Store integration data
        setIntegrationData({
          externalReference: externalData.externalReference,
          processedAt: new Date(),
          result: result.data
        })
      }
    } catch (error) {
      console.error('Integration failed:', error)
    }
  }

  return (
    <div className="max-w-md mx-auto p-6 bg-white rounded-lg shadow-md">
      <h2 className="text-xl font-semibold mb-4">External Integration Example</h2>
      
      <button
        onClick={processWithExternalData}
        className="w-full bg-purple-600 text-white py-2 px-4 rounded-md hover:bg-purple-700"
      >
        Process with External Data
      </button>

      {integrationData && (
        <div className="mt-4 p-4 bg-purple-100 rounded-md">
          <h3 className="font-medium text-purple-800">Integration Complete</h3>
          <p className="text-sm text-purple-700">
            External Reference: {integrationData.externalReference}
          </p>
          <p className="text-sm text-purple-700">
            Processed At: {integrationData.processedAt.toLocaleString()}
          </p>
        </div>
      )}
    </div>
  )
}

// Main Example Page
export default function RentalReturnExamples() {
  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <h1 className="text-3xl font-bold text-center mb-8">
          Car Rental Return Server Action Examples
        </h1>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <BasicRentalReturnForm />
          <ProgrammaticExample />
          <ErrorHandlingExample />
          <IntegrationExample />
        </div>
      </div>
    </div>
  )
}
