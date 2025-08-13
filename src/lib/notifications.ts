export async function notifyCustomer(email: string, content: string): Promise<void> {
  console.log(`Sending email to ${email}: ${content}`)
}
