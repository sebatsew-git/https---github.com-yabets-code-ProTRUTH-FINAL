import service from '../service.js'

const input = service.input()

export const jwtSecret = input.jwtSecret?.expose()
export const geminiApiKey = input.geminiApiKey?.expose()
