import { processRentalReturn } from '../rental-return'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'

// Mock the dependencies
jest.mock('@/lib/prisma', () => ({
  prisma: {
    $transaction: jest.fn(),
  },
}))

jest.mock('@/lib/auth', () => ({
  getCurrentUser: jest.fn(),
}))

jest.mock('@/lib/permissions', () => ({
  hasPermission: jest.fn(() => true),
}))

jest.mock('@/lib/notifications', () => ({
  notifyCustomer: jest.fn(),
}))

describe('processRentalReturn', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    ;(getCurrentUser as jest.Mock).mockResolvedValue({
      id: 'admin-1',
      email: 'admin@example.com',
      role: 'admin',
    })
  })

  it('should successfully process a rental return', async () => {
    const mockRental = {
      id: 'rental-123',
      carId: 'car-456',
      customerEmail: 'customer@example.com',
      status: 'Active',
      odometerStart: 40000,
      Car: {
        id: 'car-456',
        status: 'Rented',
        odometer: 40000,
      },
    }

    const mockUpdatedRental = {
      ...mockRental,
      status: 'Returned',
      returnedAt: new Date(),
      odometerEnd: 45000,
      damageReport: 'Minor scratch',
    }

    const mockUpdatedCar = {
      id: 'car-456',
      status: 'Active',
      odometer: 45000,
    }

    ;(prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        rental: {
          findUnique: jest.fn().mockResolvedValue(mockRental),
          update: jest.fn().mockResolvedValue(mockUpdatedRental),
        },
        car: {
          update: jest.fn().mockResolvedValue(mockUpdatedCar),
        },
      }
      return callback(mockTx)
    })

    const result = await processRentalReturn({
      rentalId: 'rental-123',
      odometerEnd: 45000,
      damageReport: 'Minor scratch',
    })

    expect(result.success).toBe(true)
    expect(result.message).toBe('Rental return processed successfully')
    expect(result.data).toEqual({
      rentalId: 'rental-123',
      returnedAt: expect.any(Date),
      odometerReading: 45000,
    })
  })

  it('should return error for non-existent rental', async () => {
    ;(prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        rental: {
          findUnique: jest.fn().mockResolvedValue(null),
        },
      }
      return callback(mockTx)
    })

    const result = await processRentalReturn({
      rentalId: 'non-existent',
      odometerEnd: 45000,
    })

    expect(result.success).toBe(false)
    expect(result.message).toBe('Rental not found')
  })

  it('should return error for rental not in active status', async () => {
    const mockRental = {
      id: 'rental-123',
      status: 'Returned',
      Car: { status: 'Active' },
    }

    ;(prisma.$transaction as jest.Mock).mockImplementation(async (callback) => {
      const mockTx = {
        rental: {
          findUnique: jest.fn().mockResolvedValue(mockRental),
        },
      }
      return callback(mockTx)
    })

    const result = await processRentalReturn({
      rentalId: 'rental-123',
      odometerEnd: 45000,
    })

    expect(result.success).toBe(false)
    expect(result.message).toBe('Rental is not in active status and cannot be returned')
  })

  it('should validate input with Zod', async () => {
    const result = await processRentalReturn({
      rentalId: '',
      odometerEnd: -100,
    } as any)

    expect(result.success).toBe(false)
    expect(result.message).toBe('Validation failed')
    expect(result.errors).toBeDefined()
  })

  it('should require authentication', async () => {
    ;(getCurrentUser as jest.Mock).mockResolvedValue(null)

    const result = await processRentalReturn({
      rentalId: 'rental-123',
      odometerEnd: 45000,
    })

    expect(result.success).toBe(false)
    expect(result.message).toBe('Authentication required')
  })
})
