import { db } from './db.js'

export const RoleName = db.nativeEnums.public.RoleName.members
export type RoleName = (typeof RoleName)[keyof typeof RoleName]

export const UserStatus = db.nativeEnums.public.UserStatus.members
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]

export const FileUploadPurpose = db.nativeEnums.public.FileUploadPurpose.members
export type FileUploadPurpose = (typeof FileUploadPurpose)[keyof typeof FileUploadPurpose]
