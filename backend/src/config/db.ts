import service from '../../service.mjs'

const { db } = service.load()

export const prisma = db.client
export const orm = prisma.orm.public
export const enums = prisma.nativeEnums.public
