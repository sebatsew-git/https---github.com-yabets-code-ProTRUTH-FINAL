import { dataContract } from '@prisma/composer-prisma-cloud/orm'
import type { Contract } from './contract.js'
import contractJson from './contract.json' with { type: 'json' }

export const contractData = dataContract<Contract>(contractJson)
