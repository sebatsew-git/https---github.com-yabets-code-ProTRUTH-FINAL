import { dataContract } from '@prisma/composer-prisma-cloud/orm'
import contractJson from './src/prisma/contract.json' with { type: 'json' }
import type { Contract } from './src/prisma/contract.js'

const contract = dataContract<Contract>(contractJson)
export default contract
