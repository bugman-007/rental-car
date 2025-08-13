'use server'

import { z } from 'zod'
import { prisma } from '@/lib/prisma'
import { getCurrentUser } from '@/lib/auth'
import { hasPermission } from '@/lib/permissions'
import { notifyCustomer } from '@/lib/notifications'
import { RentalStatus, VehicleStatus } from '@/types/prisma'
import { Prisma } from '@prisma/client'

type RentalReturnInput = {
  rentalId: string
  odometerEnd: number
  damageReport?: string
  returnedAt?: Date
}

const RentalReturnSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  odometerEnd: z.number().int().positive('Odometer reading must be a positive integer'),
  damageReport: z.string().optional(),
  returnedAt: z.date().optional(),
})

export async function processRentalReturn(input: RentalReturnInput) {
  try {
    const validatedInput = RentalReturnSchema.parse(input)
    
    const currentUser = await getCurrentUser()
    if (!currentUser) {
      throw new Error('Authentication required')
    }
    
    if (!hasPermission(currentUser)) {
      throw new Error('Insufficient permissions to process rental returns')
    }

    const result = await prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const rental = await tx.rental.findUnique({
        where: { id: validatedInput.rentalId },
        include: { Car: true }
      })

      if (!rental) {
        throw new Error('Rental not found')
      }

      if (rental.status !== 'Active') {
        throw new Error('Rental is not in active status and cannot be returned')
      }

      if (rental.Car.status !== 'Rented') {
        throw new Error('Car is not in rented status')
      }

      if (validatedInput.odometerEnd < rental.odometerStart) {
        throw new Error('End odometer reading cannot be less than start reading')
      }

      const updatedRental = await tx.rental.update({
        where: { id: validatedInput.rentalId },
        data: {
          status: 'Returned',
          returnedAt: validatedInput.returnedAt || new Date(),
          odometerEnd: validatedInput.odometerEnd,
          damageReport: validatedInput.damageReport,
        },
        include: { Car: true }
      })

      const updatedCar = await tx.car.update({
        where: { id: rental.carId },
        data: {
          status: 'Active',
          odometer: validatedInput.odometerEnd,
        }
      })

      return { rental: updatedRental, car: updatedCar }
    })

    await notifyCustomer(
      result.rental.customerEmail,
      'Your rental has been processed.'
    )

    return {
      success: true,
      message: 'Rental return processed successfully',
      data: {
        rentalId: result.rental.id,
        returnedAt: result.rental.returnedAt,
        odometerReading: result.rental.odometerEnd,
      }
    }

  } catch (error) {
    if (error instanceof z.ZodError) {
      return {
        success: false,
        message: 'Validation failed',
        errors: error.errors.map(err => ({
          field: err.path.join('.'),
          message: err.message,
        }))
      }
    }

    return {
      success: false,
      message: error instanceof Error ? error.message : 'An unexpected error occurred',
    }
  }
}
