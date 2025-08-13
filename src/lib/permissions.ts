import { User } from './auth'

export function hasPermission(user: User): boolean {
  return user.role === 'admin' || user.role === 'staff'
}
