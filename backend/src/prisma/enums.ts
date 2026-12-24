// The contract's native Postgres enums, as plain string constants. The
// values are what the columns store, so they compare against query results.
export const RoleName = {
  MEMBER: 'MEMBER',
  TRAINING_COORDINATOR: 'TRAINING_COORDINATOR',
  CURRICULUM_DESIGNER: 'CURRICULUM_DESIGNER',
  FACILITATOR: 'FACILITATOR',
  ASSESSMENT_OFFICER: 'ASSESSMENT_OFFICER',
  ADMINISTRATOR: 'ADMINISTRATOR',
  SUB_ADMIN: 'SUB_ADMIN',
} as const
export type RoleName = (typeof RoleName)[keyof typeof RoleName]

export const UserStatus = {
  ACTIVE: 'ACTIVE',
  INACTIVE: 'INACTIVE',
} as const
export type UserStatus = (typeof UserStatus)[keyof typeof UserStatus]

export const FileUploadPurpose = {
  MEMBER_SUBMISSION: 'MEMBER_SUBMISSION',
  CURRICULUM: 'CURRICULUM',
  TEACHING_RESOURCE: 'TEACHING_RESOURCE',
} as const
export type FileUploadPurpose = (typeof FileUploadPurpose)[keyof typeof FileUploadPurpose]

export const CourseLevel = {
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
} as const
export type CourseLevel = (typeof CourseLevel)[keyof typeof CourseLevel]

export const CourseStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  ARCHIVED: 'ARCHIVED',
} as const
export type CourseStatus = (typeof CourseStatus)[keyof typeof CourseStatus]

export const ContentType = {
  TEXT: 'TEXT',
  VIDEO: 'VIDEO',
  PDF: 'PDF',
} as const
export type ContentType = (typeof ContentType)[keyof typeof ContentType]

export const EnrollmentStatus = {
  ACTIVE: 'ACTIVE',
  COMPLETED: 'COMPLETED',
  WITHDRAWN: 'WITHDRAWN',
} as const
export type EnrollmentStatus = (typeof EnrollmentStatus)[keyof typeof EnrollmentStatus]

export const ProgressStatus = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
} as const
export type ProgressStatus = (typeof ProgressStatus)[keyof typeof ProgressStatus]

export const ResourceType = {
  PDF: 'PDF',
  VIDEO: 'VIDEO',
  ARTICLE: 'ARTICLE',
  LINK: 'LINK',
} as const
export type ResourceType = (typeof ResourceType)[keyof typeof ResourceType]

export const ResourceVisibility = {
  PUBLIC: 'PUBLIC',
  ENROLLED: 'ENROLLED',
  PRIVATE: 'PRIVATE',
} as const
export type ResourceVisibility = (typeof ResourceVisibility)[keyof typeof ResourceVisibility]

export const DiscussionStatus = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
  REJECTED: 'REJECTED',
} as const
export type DiscussionStatus = (typeof DiscussionStatus)[keyof typeof DiscussionStatus]

export const QuestionStatus = {
  NEW: 'NEW',
  RESEARCH_REQUIRED: 'RESEARCH_REQUIRED',
  ANSWERED: 'ANSWERED',
} as const
export type QuestionStatus = (typeof QuestionStatus)[keyof typeof QuestionStatus]

export const AssessmentType = {
  QUIZ: 'QUIZ',
  ASSIGNMENT: 'ASSIGNMENT',
  EXAM: 'EXAM',
} as const
export type AssessmentType = (typeof AssessmentType)[keyof typeof AssessmentType]

export const AssessmentQuestionType = {
  SHORT_ANSWER: 'SHORT_ANSWER',
  MULTIPLE_CHOICE: 'MULTIPLE_CHOICE',
} as const
export type AssessmentQuestionType = (typeof AssessmentQuestionType)[keyof typeof AssessmentQuestionType]

export const AttemptStatus = {
  IN_PROGRESS: 'IN_PROGRESS',
  SUBMITTED: 'SUBMITTED',
  GRADED: 'GRADED',
} as const
export type AttemptStatus = (typeof AttemptStatus)[keyof typeof AttemptStatus]

export const EventType = {
  LIVE_SESSION: 'LIVE_SESSION',
  WORKSHOP: 'WORKSHOP',
  WEBINAR: 'WEBINAR',
} as const
export type EventType = (typeof EventType)[keyof typeof EventType]

export const AttendanceStatus = {
  REGISTERED: 'REGISTERED',
  ATTENDED: 'ATTENDED',
  ABSENT: 'ABSENT',
} as const
export type AttendanceStatus = (typeof AttendanceStatus)[keyof typeof AttendanceStatus]

export const NotificationChannel = {
  IN_APP: 'IN_APP',
  EMAIL: 'EMAIL',
} as const
export type NotificationChannel = (typeof NotificationChannel)[keyof typeof NotificationChannel]
