import 'dotenv/config'
import bcrypt from 'bcryptjs'
import { all } from '@prisma/orm-postgres/orm-client'
import { db } from '../src/prisma/db.mjs'
import {
  AssessmentQuestionType,
  AssessmentType,
  AttendanceStatus,
  AttemptStatus,
  CourseLevel,
  CourseStatus,
  ContentType,
  DiscussionStatus,
  EnrollmentStatus,
  EventType,
  NotificationChannel,
  ProgressStatus,
  QuestionStatus,
  ResourceType,
  ResourceVisibility,
  RoleName,
  UserStatus,
} from '../src/prisma/enums.js'

const orm = db.orm.public

async function main() {
  await orm.Course.where(all()).deleteAll()

  const roles = [
    { name: RoleName.MEMBER, description: 'Study, discuss, complete assessments, and use resources.' },
    { name: RoleName.TRAINING_COORDINATOR, description: 'Coordinate programme, staff, schedules, and delivery.' },
    { name: RoleName.CURRICULUM_DESIGNER, description: 'Design and revise curriculum.' },
    { name: RoleName.FACILITATOR, description: 'Teach and guide learners.' },
    { name: RoleName.ASSESSMENT_OFFICER, description: 'Manage assessment quality and evaluation.' },
    { name: RoleName.ADMINISTRATOR, description: 'Main administrator with full platform access.' },
    { name: RoleName.SUB_ADMIN, description: 'Sub-administrator with full platform access except main-admin control.' },
  ]

  for (const role of roles) {
    await orm.Role.upsert({ create: role, update: {}, conflictOn: ['name'] })
  }

  const permissionNames = [
    'course:read', 'course:create', 'course:update', 'course:publish', 'course:archive',
    'module:create', 'lesson:create', 'lesson:update',
    'enrollment:create', 'enrollment:read',
    'progress:read', 'progress:update',
    'discussion:read', 'discussion:create', 'discussion:moderate',
    'question:read', 'question:create', 'question:update', 'question:assign',
    'assessment:read', 'assessment:create', 'assessment:submit', 'assessment:grade',
    'resource:read', 'resource:create', 'resource:upload',
    'event:read', 'event:create', 'event:update', 'event:attendance',
    'curriculum:read', 'curriculum:create', 'curriculum:review', 'curriculum:approve',
    'report:read', 'meeting:read', 'meeting:create',
    'user:read', 'user:manage', 'role:manage', 'audit:read', 'settings:manage',
  ]

  for (const name of permissionNames) {
    await orm.Permission.upsert({ create: { name }, update: {}, conflictOn: ['name'] })
  }

  const rolePermissions: Record<RoleName, string[]> = {
    [RoleName.MEMBER]: [
      'course:read', 'discussion:read', 'discussion:create', 'question:read', 'question:create',
      'assessment:read', 'assessment:submit', 'resource:read', 'event:read', 'progress:read', 'progress:update',
    ],
    [RoleName.TRAINING_COORDINATOR]: [
      'course:read', 'enrollment:create', 'enrollment:read', 'event:create', 'event:update',
      'event:attendance', 'report:read', 'user:read', 'meeting:create',
    ],
    [RoleName.CURRICULUM_DESIGNER]: [
      'course:read', 'course:create', 'course:update', 'module:create', 'lesson:create',
      'lesson:update', 'curriculum:read', 'curriculum:create', 'curriculum:review',
      'resource:read', 'resource:upload',
    ],
    [RoleName.FACILITATOR]: [
      'course:read', 'discussion:read', 'discussion:moderate', 'assessment:read',
      'assessment:grade', 'progress:read', 'report:read', 'event:read', 'resource:read', 'resource:upload',
    ],
    [RoleName.ASSESSMENT_OFFICER]: [
      'assessment:read', 'assessment:create', 'assessment:grade', 'question:read',
      'question:update', 'question:assign', 'report:read',
    ],
    [RoleName.ADMINISTRATOR]: permissionNames,
    [RoleName.SUB_ADMIN]: permissionNames,
  }

  for (const [roleName, permissions] of Object.entries(rolePermissions) as [RoleName, string[]][]) {
    const role = await orm.Role.where({ name: roleName }).first()
    if (!role) throw new Error(`Role not found: ${roleName}`)
    for (const permissionName of permissions) {
      const permission = await orm.Permission.where({ name: permissionName }).first()
      if (!permission) throw new Error(`Permission not found: ${permissionName}`)
      await orm.RolePermission.upsert({
        create: { roleId: role.id, permissionId: permission.id },
        update: {},
        conflictOn: ['roleId', 'permissionId'],
      })
    }
  }

  const userSeeds = [
    { name: 'Admin User', email: 'admin@protruth.org', role: RoleName.ADMINISTRATOR },
    { name: 'Grace Coordinator', email: 'grace@protruth.org', role: RoleName.TRAINING_COORDINATOR },
    { name: 'Dr. Samuel Designer', email: 'samuel@protruth.org', role: RoleName.CURRICULUM_DESIGNER },
    { name: 'Pastor John Facilitator', email: 'john@protruth.org', role: RoleName.FACILITATOR },
    { name: 'Mary Assessment', email: 'mary@protruth.org', role: RoleName.ASSESSMENT_OFFICER },
    { name: 'David Member', email: 'david@protruth.org', role: RoleName.MEMBER },
    { name: 'Sarah Member', email: 'sarah@protruth.org', role: RoleName.MEMBER },
  ]
  // Shared first-login credential for accounts created by the initial seed.
  // Only store a bcrypt hash; existing accounts keep credentials on reseed.
  const initialPasswordHash = await bcrypt.hash('proTRUTH2026', 12)
  await orm.Admin.upsert({
    create: { email: 'admin@protruth.org', passwordHash: initialPasswordHash },
    update: {},
    conflictOn: ['email'],
  })
  const users = new Map<string, { id: number }>()
  const getUser = (email: string) => {
    const user = users.get(email)
    if (!user) throw new Error(`Seed user not found: ${email}`)
    return user
  }

  for (const userSeed of userSeeds) {
    const user = await orm.User.upsert({
      create: {
        name: userSeed.name,
        email: userSeed.email,
        passwordHash: initialPasswordHash,
        mustChangePassword: true,
        status: UserStatus.ACTIVE,
      },
      update: {},
      conflictOn: ['email'],
    })
    users.set(userSeed.email, user)

    const role = await orm.Role.where({ name: userSeed.role }).first()
    if (!role) throw new Error(`Role not found: ${userSeed.role}`)
    await orm.UserRole.upsert({
      create: { userId: user.id, roleId: role.id },
      update: {},
      conflictOn: ['userId', 'roleId'],
    })
  }

  const categorySeeds = [
    { name: 'Apologetics', slug: 'apologetics' },
    { name: 'Theology', slug: 'theology' },
    { name: 'Biblical Studies', slug: 'biblical-studies' },
    { name: 'Worldview', slug: 'worldview' },
  ]
  const categories = new Map<string, { id: number }>()
  const getCategory = (slug: string) => {
    const category = categories.get(slug)
    if (!category) throw new Error(`Seed category not found: ${slug}`)
    return category
  }

  for (const categorySeed of categorySeeds) {
    const category = await orm.Category.upsert({
      create: categorySeed,
      update: {},
      conflictOn: ['slug'],
    })
    categories.set(categorySeed.slug, category)
  }

  const apologeticsCourse = await ensureCourse({
    title: 'Foundations of Apologetics',
    slug: 'foundations-of-apologetics',
    description: 'An introduction to defending the Christian faith with reason and evidence.',
    categoryId: getCategory('apologetics').id,
    level: CourseLevel.BEGINNER,
    duration: '6 weeks',
    status: CourseStatus.PUBLISHED,
    version: 1,
    createdById: getUser('samuel@protruth.org').id,
    publishedAt: new Date('2026-01-15T00:00:00Z'),
  }, [
    { outcomeText: 'Explain the biblical mandate for apologetics.', sequence: 1 },
    { outcomeText: 'Identify major worldviews and their assumptions.', sequence: 2 },
    { outcomeText: 'Construct a basic case for the resurrection.', sequence: 3 },
  ], [
    {
      title: 'Introduction to Apologetics',
      description: 'Why apologetics matters and what it is.',
      sequence: 1,
      lessons: [
        {
          title: 'What is Apologetics?',
          contentType: ContentType.TEXT,
          content: 'Apologetics is the discipline of defending a religious belief through reasoned argument.',
          duration: 15,
          sequence: 1,
          publishedAt: new Date('2026-01-15T00:00:00Z'),
        },
        {
          title: 'The Biblical Mandate',
          contentType: ContentType.VIDEO,
          content: 'https://example.org/video/apologetics-intro',
          duration: 20,
          sequence: 2,
          publishedAt: new Date('2026-01-15T00:00:00Z'),
        },
      ],
    },
    {
      title: 'Worldviews',
      description: 'Comparing major worldview families.',
      sequence: 2,
      lessons: [
        {
          title: 'Theism, Naturalism, and Pantheism',
          contentType: ContentType.PDF,
          content: 'resources/worldview-overview.pdf',
          duration: 30,
          sequence: 1,
          publishedAt: new Date('2026-01-22T00:00:00Z'),
        },
      ],
    },
  ])

  const theologyCourse = await ensureCourse({
    title: 'Systematic Theology I',
    slug: 'systematic-theology-1',
    description: 'A structured study of the doctrines of Scripture, God, and humanity.',
    categoryId: getCategory('theology').id,
    level: CourseLevel.INTERMEDIATE,
    duration: '8 weeks',
    status: CourseStatus.DRAFT,
    version: 1,
    createdById: getUser('samuel@protruth.org').id,
  }, [
    { outcomeText: 'Describe the doctrine of Scripture.', sequence: 1 },
    { outcomeText: 'Explain the attributes of God.', sequence: 2 },
  ], [
    {
      title: 'The Doctrine of Scripture',
      description: 'Revelation, inspiration, and authority.',
      sequence: 1,
      lessons: [
        {
          title: 'Revelation and Inspiration',
          contentType: ContentType.TEXT,
          content: 'God has revealed himself through general and special revelation.',
          duration: 25,
          sequence: 1,
        },
      ],
    },
  ])

  const david = getUser('david@protruth.org')
  const sarah = getUser('sarah@protruth.org')
  await orm.Enrollment.upsert({
    create: {
      userId: david.id,
      courseId: apologeticsCourse.id,
      status: EnrollmentStatus.ACTIVE,
      enrolledAt: new Date('2026-01-20T00:00:00Z'),
    },
    update: {},
    conflictOn: ['userId', 'courseId'],
  })
  await orm.Enrollment.upsert({
    create: {
      userId: sarah.id,
      courseId: apologeticsCourse.id,
      status: EnrollmentStatus.ACTIVE,
      enrolledAt: new Date('2026-01-21T00:00:00Z'),
    },
    update: {},
    conflictOn: ['userId', 'courseId'],
  })

  const firstModule = await orm.Module
    .where({ courseId: apologeticsCourse.id })
    .orderBy((module) => module.sequence.asc())
    .first()
  const firstLesson = firstModule
    ? await orm.Lesson
      .where({ moduleId: firstModule.id })
      .orderBy((lesson) => lesson.sequence.asc())
      .first()
    : null
  if (firstLesson) {
    await orm.LessonProgress.upsert({
      create: {
        userId: david.id,
        lessonId: firstLesson.id,
        status: ProgressStatus.COMPLETED,
        completedAt: new Date('2026-01-25T00:00:00Z'),
      },
      update: {},
      conflictOn: ['userId', 'lessonId'],
    })
  }

  await orm.Resource.createAndCount([
    {
      title: 'Worldview Overview',
      author: 'Dr. Samuel Designer',
      type: ResourceType.PDF,
      categoryId: getCategory('worldview').id,
      year: 2025,
      storageKey: 'resources/worldview-overview.pdf',
      visibility: ResourceVisibility.ENROLLED,
    },
    {
      title: 'Introduction to Apologetics (Lecture)',
      author: 'Pastor John Facilitator',
      type: ResourceType.VIDEO,
      categoryId: getCategory('apologetics').id,
      year: 2026,
      externalUrl: 'https://example.org/video/apologetics-intro',
      visibility: ResourceVisibility.PUBLIC,
    },
  ], { onConflict: 'skip' })

  const discussionCategory = await orm.DiscussionCategory.upsert({
    create: { name: 'Course Questions', description: 'Questions about course material.' },
    update: {},
    conflictOn: ['name'],
  })
  const discussionTitle = 'How do we respond to the problem of evil?'
  const existingDiscussion = await orm.Discussion
    .where({ title: discussionTitle, authorId: david.id, categoryId: discussionCategory.id, courseId: apologeticsCourse.id })
    .first()
  if (!existingDiscussion) {
    const discussion = await orm.Discussion.create({
      title: discussionTitle,
      body: 'I am struggling with how to answer this in conversation. Any recommended resources?',
      authorId: david.id,
      categoryId: discussionCategory.id,
      courseId: apologeticsCourse.id,
      moderationStatus: DiscussionStatus.APPROVED,
    })
    await orm.DiscussionReply.create({
      discussionId: discussion.id,
      body: 'Start with the distinction between moral and natural evil, then look at the cross.',
      authorId: getUser('john@protruth.org').id,
    })
  }

  const questionSeeds = [
    {
      title: 'How should we understand the genocide passages in the Old Testament?',
      body: 'This came up in class and I did not have a good answer.',
      categoryId: getCategory('theology').id,
      status: QuestionStatus.RESEARCH_REQUIRED,
      ownerId: getUser('mary@protruth.org').id,
      relatedCourseId: apologeticsCourse.id,
    },
    {
      title: 'What is the difference between general and special revelation?',
      body: 'Need clarification for the lesson on Scripture.',
      categoryId: getCategory('theology').id,
      status: QuestionStatus.ANSWERED,
      ownerId: getUser('samuel@protruth.org').id,
      resolution: 'General revelation is creation and conscience; special revelation is Scripture and Christ.',
      relatedCourseId: theologyCourse.id,
    },
  ]
  for (const question of questionSeeds) {
    const existing = await orm.QuestionBankItem
      .where({ title: question.title, ownerId: question.ownerId })
      .first()
    if (!existing) await orm.QuestionBankItem.create(question)
  }

  let assessment = await orm.Assessment
    .where({ courseId: apologeticsCourse.id, title: 'Apologetics Module 1 Quiz' })
    .first()
  if (!assessment) {
    assessment = await orm.Assessment.create({
      title: 'Apologetics Module 1 Quiz',
      courseId: apologeticsCourse.id,
      type: AssessmentType.QUIZ,
      instructions: 'Answer all questions. One attempt allowed.',
      dueAt: new Date('2026-02-15T23:59:00Z'),
    })
    await orm.AssessmentQuestion.createAll([
      {
        assessmentId: assessment.id,
        prompt: 'What is apologetics?',
        type: AssessmentQuestionType.SHORT_ANSWER,
        sequence: 1,
        points: 10,
      },
      {
        assessmentId: assessment.id,
        prompt: 'Which passage commands believers to be ready to give a defense?',
        type: AssessmentQuestionType.MULTIPLE_CHOICE,
        sequence: 2,
        points: 5,
        options: ['John 3:16', '1 Peter 3:15', 'Romans 8:28', 'Matthew 5:9'],
        correctAnswer: '1 Peter 3:15',
      },
    ])
  }

  const questionOne = await orm.AssessmentQuestion
    .where({ assessmentId: assessment.id, sequence: 1 })
    .first()
  if (!questionOne) throw new Error('Seed assessment question not found: sequence 1')
  const questionTwo = await orm.AssessmentQuestion
    .where({ assessmentId: assessment.id, sequence: 2 })
    .first()
  if (!questionTwo) throw new Error('Seed assessment question not found: sequence 2')

  const attempt = await orm.AssessmentAttempt.upsert({
    create: {
      assessmentId: assessment.id,
      userId: david.id,
      status: AttemptStatus.SUBMITTED,
      submittedAt: new Date('2026-02-10T14:30:00Z'),
    },
    update: {},
    conflictOn: ['assessmentId', 'userId'],
  })
  const existingAnswers = await orm.AssessmentAnswer.where({ attemptId: attempt.id }).all()
  if (existingAnswers.length === 0) {
    await orm.AssessmentAnswer.createAll([
      { attemptId: attempt.id, questionId: questionOne.id, response: 'Defending the faith with reason.' },
      { attemptId: attempt.id, questionId: questionTwo.id, response: '1 Peter 3:15' },
    ])
  }

  await orm.Grade.upsert({
    create: {
      attemptId: attempt.id,
      score: 15,
      maxScore: 15,
      markerId: getUser('mary@protruth.org').id,
      feedback: 'Excellent work. Clear and accurate answers.',
      releasedAt: new Date('2026-02-12T09:00:00Z'),
    },
    update: {},
    conflictOn: ['attemptId'],
  })

  const eventTitle = 'Live Q&A: Apologetics Module 1'
  const eventStartsAt = new Date('2026-02-20T18:00:00Z')
  const liveSession = await orm.Event.upsert({
    create: {
      title: eventTitle,
      description: 'Interactive session with Pastor John.',
      type: EventType.LIVE_SESSION,
      startsAt: eventStartsAt,
      endsAt: new Date('2026-02-20T19:30:00Z'),
      timeZone: 'UTC',
      meetingUrl: 'https://meet.example.org/apologetics-qa',
      courseId: apologeticsCourse.id,
      ownerId: getUser('john@protruth.org').id,
    },
    update: {},
    conflictOn: ['title', 'startsAt'],
  })
  await orm.Attendance.upsert({
    create: {
      eventId: liveSession.id,
      userId: david.id,
      status: AttendanceStatus.REGISTERED,
    },
    update: {},
    conflictOn: ['eventId', 'userId'],
  })

  const meetingScheduledAt = new Date('2026-03-05T10:00:00Z')
  const existingMeeting = await orm.TeamMeeting
    .where({ title: 'Quarterly Curriculum Review', scheduledAt: meetingScheduledAt })
    .first()
  if (!existingMeeting) {
    const meeting = await orm.TeamMeeting.create({
      title: 'Quarterly Curriculum Review',
      scheduledAt: meetingScheduledAt,
      minutes: 'Reviewed draft of Systematic Theology I. Approved for pilot.',
    })
    await orm.AgendaItem.createAll([
      { meetingId: meeting.id, title: 'Review Systematic Theology I draft', sequence: 1 },
      { meetingId: meeting.id, title: 'Plan Q2 apologetics workshops', sequence: 2 },
    ])
    await orm.ActionItem.create({
      meetingId: meeting.id,
      description: 'Finalize lesson 2 of Systematic Theology I.',
      ownerId: getUser('samuel@protruth.org').id,
      dueDate: '2026-03-12',
    })
  }

  await orm.Notification.upsert({
    create: {
      userId: david.id,
      title: 'Grade released',
      message: 'Your Apologetics Module 1 Quiz has been graded.',
      read: false,
      channel: NotificationChannel.IN_APP,
    },
    update: {},
    conflictOn: ['userId', 'title', 'message'],
  })

  console.log('Initial LMS seed completed.')
}

async function ensureCourse(
  course: Parameters<typeof orm.Course.create>[0],
  outcomes: { outcomeText: string; sequence: number }[],
  modules: {
    title: string
    description: string | null
    sequence: number
    lessons: {
      title: string
      contentType: ContentType
      content: string
      duration: number
      sequence: number
      publishedAt?: Date | null
    }[]
  }[],
) {
  const existing = await orm.Course.where({ slug: course.slug }).first()
  if (existing) return existing

  const created = await orm.Course.create(course)
  if (outcomes.length) {
    await orm.CourseOutcome.createAll(outcomes.map(outcome => ({ ...outcome, courseId: created.id })))
  }
  for (const moduleSeed of modules) {
    const createdModule = await orm.Module.create({
      courseId: created.id,
      title: moduleSeed.title,
      description: moduleSeed.description,
      sequence: moduleSeed.sequence,
    })
    if (moduleSeed.lessons.length) {
      await orm.Lesson.createAll(moduleSeed.lessons.map(lesson => ({
        ...lesson,
        moduleId: createdModule.id,
      })))
    }
  }
  return created
}

main()
  .catch((error) => {
    console.error('Initial LMS seed failed:', error)
    process.exitCode = 1
  })
  .finally(async () => {
    await db.close()
  })
