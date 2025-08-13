# Car Rental Service - Server Action Implementation

This is a Next.js application with a server action implementation for processing car rental returns. The application is built with TypeScript and uses Prisma for database operations.

## Features

- **Server Action**: `processRentalReturn` - Handles car rental return processing
- **Database Integration**: Uses Prisma with PostgreSQL
- **Type Safety**: Full TypeScript implementation with Zod validation
- **Authentication**: Mock authentication system for internal users
- **Notifications**: Customer notification system (mock implementation)

## Project Structure

```
src/
├── app/
│   ├── actions/
│   │   └── rental-return.ts      # Main server action
│   ├── rental-return/
│   │   └── page.tsx              # Demo UI for testing
│   ├── layout.tsx
│   └── page.tsx
├── lib/
│   ├── auth.ts                   # Authentication utilities
│   ├── notifications.ts          # Customer notification system
│   ├── permissions.ts            # Permission checking
│   └── prisma.ts                 # Prisma client setup
└── types/
    └── prisma.ts                 # TypeScript type definitions
```

## Database Schema

The application uses the following Prisma models:

### Rental Model
```prisma
model Rental {
  id            String       @id @default(cuid())
  carId         String
  customerEmail String
  startDate     DateTime
  endDate       DateTime
  returnedAt    DateTime?
  odometerStart Int
  odometerEnd   Int?
  damageReport  String?
  status        RentalStatus @default(Draft)
  Car           Car          @relation(fields: [carId], references: [id])
}
```

### Car Model
```prisma
model Car {
  id       String        @id @default(cuid())
  odometer Int
  status   VehicleStatus @default(Active)
  rentals  Rental[]
}
```

### Enums
```prisma
enum RentalStatus {
  Draft
  Active  
  Returned
}

enum VehicleStatus {
  Active
  Rented
}
```

## Server Action: `processRentalReturn`

### Function Signature
```typescript
export async function processRentalReturn(input: RentalReturnInput)
```

### Input Schema
```typescript
type RentalReturnInput = {
  rentalId: string
  odometerEnd: number
  damageReport?: string
  returnedAt?: Date
}
```

### Features

1. **Input Validation**: Uses Zod schema validation
2. **Authentication**: Checks for authenticated user
3. **Permission Check**: Verifies user has permission to process returns
4. **Database Transaction**: Atomic operations for rental and car updates
5. **Business Logic Validation**:
   - Ensures rental exists and is in 'Active' status
   - Verifies car is in 'Rented' status
   - Validates odometer readings
6. **Customer Notification**: Sends confirmation email to customer
7. **Error Handling**: Comprehensive error handling with detailed messages

### Usage Example

```typescript
import { processRentalReturn } from '@/app/actions/rental-return'

const result = await processRentalReturn({
  rentalId: 'rental-123',
  odometerEnd: 50000,
  damageReport: 'Minor scratch on passenger door',
  returnedAt: new Date()
})

if (result.success) {
  console.log('Return processed successfully:', result.data)
} else {
  console.error('Error:', result.message)
}
```

### Response Format

**Success Response:**
```typescript
{
  success: true,
  message: 'Rental return processed successfully',
  data: {
    rentalId: string,
    returnedAt: Date,
    odometerReading: number
  }
}
```

**Error Response:**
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

## Helper Functions

### Authentication
```typescript
// src/lib/auth.ts
export async function getCurrentUser(): Promise<User | null>
```

### Permissions
```typescript
// src/lib/permissions.ts
export function hasPermission(user: User): boolean
```

### Notifications
```typescript
// src/lib/notifications.ts
export async function notifyCustomer(email: string, content: string): Promise<void>
```

## Development

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Yarn or npm

### Installation
```bash
npm install
# or
yarn install
```

### Database Setup
```bash
# Generate Prisma client
npx prisma generate

# Run migrations
npx prisma migrate dev
```

### Type Checking
```bash
npm run type-check
# or
yarn type-check
```

### Development Server
```bash
npm run dev
# or
yarn dev
```

## Testing the Implementation

1. Navigate to `/rental-return` to access the demo form
2. Fill in the required fields:
   - Rental ID
   - End Odometer Reading
   - Damage Report (optional)
3. Submit the form to test the server action

## Deployment

This implementation is designed to work with:
- **Vercel**: Serverless functions
- **Next.js 14**: App Router with server actions
- **PostgreSQL**: Database (via Prisma)

The server action can be deployed as a serverless function and will handle car rental returns efficiently with proper error handling and customer notifications.

## Security Considerations

- Authentication is required for all operations
- Permission checks ensure only authorized users can process returns
- Input validation prevents malicious data
- Database transactions ensure data consistency
- Error messages don't expose sensitive information

## Future Enhancements

- Real email notification system
- Audit logging for all operations
- Integration with payment processing
- Mobile app API endpoints
- Advanced reporting and analytics
