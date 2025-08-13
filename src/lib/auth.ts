export interface User {
  id: string
  email: string
  role: string
}

export async function getCurrentUser(): Promise<User | null> {
  // For demo purposes, return a mock admin user
  // In production, this would validate JWT tokens, session cookies, etc.
  return {
    id: "admin-user-1",
    email: "admin@example.com", 
    role: "admin"
  }
}
