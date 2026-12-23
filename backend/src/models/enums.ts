import { prisma } from '../config/db.js'

export const RoleName = prisma.nativeEnums.public.RoleName.members
export type RoleName = keyof typeof RoleName

export const UserStatus = prisma.nativeEnums.public.UserStatus.members
export type UserStatus = keyof typeof UserStatus

export const FileUploadPurpose = prisma.nativeEnums.public.FileUploadPurpose.members
export type FileUploadPurpose = keyof typeof FileUploadPurpose
