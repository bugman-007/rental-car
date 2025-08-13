'use client'

import { useState } from 'react'
import { processRentalReturn } from '../actions/rental-return'

export default function RentalReturnPage() {
  const [formData, setFormData] = useState({
    rentalId: '',
    odometerEnd: '',
    damageReport: '',
  })
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    
    try {
      const result = await processRentalReturn({
        rentalId: formData.rentalId,
        odometerEnd: parseInt(formData.odometerEnd),
        damageReport: formData.damageReport || undefined,
      })
      
      setResult(result)
    } catch (error) {
      setResult({ success: false, message: 'An error occurred' })
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="max-w-md mx-auto mt-8 p-6 bg-white rounded-lg shadow-md">
      <h1 className="text-2xl font-bold mb-6">Process Rental Return</h1>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="rentalId" className="block text-sm font-medium text-gray-700">
            Rental ID
          </label>
          <input
            type="text"
            id="rentalId"
            value={formData.rentalId}
            onChange={(e) => setFormData(prev => ({ ...prev, rentalId: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label htmlFor="odometerEnd" className="block text-sm font-medium text-gray-700">
            End Odometer Reading
          </label>
          <input
            type="number"
            id="odometerEnd"
            value={formData.odometerEnd}
            onChange={(e) => setFormData(prev => ({ ...prev, odometerEnd: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            required
          />
        </div>

        <div>
          <label htmlFor="damageReport" className="block text-sm font-medium text-gray-700">
            Damage Report (Optional)
          </label>
          <textarea
            id="damageReport"
            value={formData.damageReport}
            onChange={(e) => setFormData(prev => ({ ...prev, damageReport: e.target.value }))}
            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md"
            rows={3}
          />
        </div>

        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 disabled:opacity-50"
        >
          {isSubmitting ? 'Processing...' : 'Process Return'}
        </button>
      </form>

      {result && (
        <div className={`mt-4 p-4 rounded-md ${result.success ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
          <p>{result.message}</p>
          {result.errors && (
            <ul className="mt-2 list-disc list-inside">
              {result.errors.map((error: any, index: number) => (
                <li key={index}>{error.field}: {error.message}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
