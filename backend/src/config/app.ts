import service from '../../service.mjs'

const input = service.input()

export const jwtSecret = input.jwtSecret.expose()
export const geminiApiKey = input.geminiApiKey.expose()
