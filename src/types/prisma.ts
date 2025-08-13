export enum RentalStatus {
  Draft = 'Draft',
  Active = 'Active',
  Returned = 'Returned'
}

export enum VehicleStatus {
  Active = 'Active',
  Rented = 'Rented'
}

export interface Rental {
  id: string
  carId: string
  customerEmail: string
  startDate: Date
  endDate: Date
  returnedAt: Date | null
  odometerStart: number
  odometerEnd: number | null
  damageReport: string | null
  status: RentalStatus
  Car: Car
}

export interface Car {
  id: string
  odometer: number
  status: VehicleStatus
  rentals: Rental[]
}
