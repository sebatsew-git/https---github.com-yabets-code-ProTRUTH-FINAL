const RETRY_DELAYS_MS = [50, 100] as const
const MAX_ATTEMPTS = 3

function isP5010(error: unknown): boolean {
  return typeof error === 'object' && error !== null && 'code' in error
    && (error as { code?: unknown }).code === 'P5010'
}

function delay(milliseconds: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

export async function withPrismaRetry<T>(fn: () => Promise<T>): Promise<T> {
  for (let attempt = 0; attempt < MAX_ATTEMPTS; attempt += 1) {
    try {
      return await fn()
    } catch (error) {
      if (!isP5010(error) || attempt === MAX_ATTEMPTS - 1) throw error
      await delay(RETRY_DELAYS_MS[attempt])
    }
  }

  throw new Error('Unreachable Prisma retry state')
}
