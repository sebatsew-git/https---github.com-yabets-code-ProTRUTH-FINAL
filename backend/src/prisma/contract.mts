import { dataContract } from '@prisma/composer-prisma-cloud/orm'
import contractJson from './contract.json' with { type: 'json' }
import type { Contract } from './contract.d.ts'

export const appContract = dataContract<Contract>(contractJson)
