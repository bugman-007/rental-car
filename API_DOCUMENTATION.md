# Car Rental Return API Documentation

## Overview

The Car Rental Return API provides a server action for processing car rental returns in a Next.js application. This API is designed for internal use by company staff to mark rentals as returned and update related records.

## Server Action: `processRentalReturn`

### Endpoint
```
POST /api/actions/processRentalReturn
```

### Description
Processes a car rental return by updating the rental record, car record, and notifying the customer.

### Authentication
- **Required**: Yes
- **Type**: Internal user authentication
- **Roles**: Admin, Staff

### Request Body

```typescript
{
  rentalId: string,           // Required: Unique identifier for the rental
  odometerEnd: number,        // Required: Final odometer reading
  damageReport?: string,      // Optional: Description of any damage
  returnedAt?: Date          // Optional: Return timestamp (defaults to current time)
}
```

### Request Schema Validation

```typescript
const RentalReturnSchema = z.object({
  rentalId: z.string().min(1, 'Rental ID is required'),
  odometerEnd: z.number().int().positive('Odometer reading must be a positive integer'),
  damageReport: z.string().optional(),
  returnedAt: z.date().optional(),
})
```

### Business Rules

1. **Rental Status**: Rental must be in "Active" status
2. **Car Status**: Associated car must be in "Rented" status
3. **Odometer Validation**: End odometer cannot be less than start odometer
4. **User Permissions**: User must have admin or staff role
5. **Authentication**: User must be authenticated

### Database Operations

The action performs the following operations in a single transaction:

1. **Rental Update**:
   - Set status to "Returned"
   - Set `returnedAt` timestamp
   - Set `odometerEnd` reading
   - Set `damageReport` (if provided)

2. **Car Update**:
   - Set status to "Active"
   - Update `odometer` to final reading

3. **Customer Notification**:
   - Send email with message "Your rental has been processed."

### Response Format

#### Success Response (200)
```typescript
{
  success: true,
  message: "Rental return processed successfully",
  data: {
    rentalId: string,
    returnedAt: Date,
    odometerReading: number
  }
}
```

#### Error Response (400/401/403/404)
```typescript
{
  success: false,
  message: string,
  errors?: Array<{
    field: string,
    message: string
  }>
}
```

### Error Codes

| Error Code | Description |
|------------|-------------|
| `AUTHENTICATION_REQUIRED` | User is not authenticated |
| `INSUFFICIENT_PERMISSIONS` | User lacks required permissions |
| `RENTAL_NOT_FOUND` | Specified rental does not exist |
| `INVALID_RENTAL_STATUS` | Rental is not in active status |
| `INVALID_CAR_STATUS` | Car is not in rented status |
| `INVALID_ODOMETER` | End odometer is less than start odometer |
| `VALIDATION_ERROR` | Input validation failed |

### Usage Examples

#### JavaScript/TypeScript
```typescript
import { processRentalReturn } from '@/app/actions/rental-return'

// Basic usage
const result = await processRentalReturn({
  rentalId: 'rental-123',
  odometerEnd: 50000
})

// With optional fields
const result = await processRentalReturn({
  rentalId: 'rental-123',
  odometerEnd: 50000,
  damageReport: 'Minor scratch on passenger door',
  returnedAt: new Date('2024-01-15T10:30:00Z')
})

// Handle response
if (result.success) {
  console.log('Return processed:', result.data)
} else {
  console.error('Error:', result.message)
  if (result.errors) {
    result.errors.forEach(error => {
      console.error(`${error.field}: ${error.message}`)
    })
  }
}
```

#### React Component
```typescript
'use client'

import { useState } from 'react'
import { processRentalReturn } from '@/app/actions/rental-return'

export function RentalReturnForm() {
  const [formData, setFormData] = useState({
    rentalId: '',
    odometerEnd: '',
    damageReport: ''
  })
  const [result, setResult] = useState<any>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    const response = await processRentalReturn({
      rentalId: formData.rentalId,
      odometerEnd: parseInt(formData.odometerEnd),
      damageReport: formData.damageReport || undefined
    })
    
    setResult(response)
  }

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      {result && (
        <div className={result.success ? 'success' : 'error'}>
          {result.message}
        </div>
      )}
    </form>
  )
}
```

### Testing

#### Unit Tests
```typescript
import { processRentalReturn } from '@/app/actions/rental-return'

describe('processRentalReturn', () => {
  it('should process valid rental return', async () => {
    const result = await processRentalReturn({
      rentalId: 'test-rental',
      odometerEnd: 50000
    })
    
    expect(result.success).toBe(true)
  })
})
```

#### Integration Tests
```typescript
// Test with actual database
it('should update database records', async () => {
  // Setup test data
  const rental = await createTestRental()
  
  const result = await processRentalReturn({
    rentalId: rental.id,
    odometerEnd: 50000
  })
  
  // Verify database changes
  const updatedRental = await getRental(rental.id)
  expect(updatedRental.status).toBe('Returned')
})
```

### Security Considerations

1. **Authentication**: All requests require valid user authentication
2. **Authorization**: Only admin and staff users can process returns
3. **Input Validation**: All inputs are validated using Zod schemas
4. **SQL Injection**: Protected by Prisma ORM
5. **Transaction Safety**: Database operations use transactions for consistency

### Performance Considerations

1. **Database Transactions**: All operations are atomic
2. **Indexing**: Ensure proper indexes on `rental.id` and `car.id`
3. **Connection Pooling**: Prisma handles connection management
4. **Error Handling**: Comprehensive error handling prevents partial updates

### Monitoring and Logging

```typescript
// Example logging implementation
export async function processRentalReturn(input: RentalReturnInput) {
  const startTime = Date.now()
  
  try {
    // ... existing logic ...
    
    console.log(`Rental return processed successfully: ${input.rentalId}`, {
      duration: Date.now() - startTime,
      userId: currentUser.id,
      rentalId: input.rentalId
    })
    
    return result
  } catch (error) {
    console.error(`Rental return failed: ${input.rentalId}`, {
      error: error.message,
      duration: Date.now() - startTime,
      userId: currentUser?.id
    })
    
    throw error
  }
}
```

### Deployment

This server action is designed for deployment on:
- **Vercel**: Serverless functions
- **Netlify**: Serverless functions
- **AWS Lambda**: Via Next.js serverless deployment
- **Self-hosted**: Traditional Node.js deployment

### Rate Limiting

Consider implementing rate limiting for production use:
```typescript
// Example with rate limiting
import rateLimit from 'express-rate-limit'

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
})
```
