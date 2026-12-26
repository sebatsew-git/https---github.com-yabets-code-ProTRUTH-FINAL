import { Router } from 'express'
import { prisma } from '../config/db.js'
import { requireAuth } from '../middleware/auth.js'

export const catalogRouter = Router()

catalogRouter.use(requireAuth)

catalogRouter.get('/courses', async (_request, response) => {
  const [courses, categories, modules, outcomes] = await Promise.all([
    prisma.orm.public.Course.where({ status: 'PUBLISHED' }).orderBy(course => course.title.asc()).all(),
    prisma.orm.public.Category.all(),
    prisma.orm.public.Module.all(),
    prisma.orm.public.CourseOutcome.all(),
  ])
  const categoryNames = new Map(categories.map(category => [category.id, category.name]))
  const courseModules = new Map<number, { id: number; title: string; description: string | null; sequence: number }[]>()
  for (const module of modules) {
    const list = courseModules.get(module.courseId) ?? []
    list.push({ id: module.id, title: module.title, description: module.description, sequence: module.sequence })
    courseModules.set(module.courseId, list)
  }
  response.json({ courses: courses.map(course => ({
    id: course.id,
    title: course.title,
    slug: course.slug,
    description: course.description,
    category: categoryNames.get(course.categoryId) ?? 'Uncategorized',
    level: course.level,
    duration: course.duration,
    outcomes: outcomes.filter(outcome => outcome.courseId === course.id)
      .sort((a, b) => a.sequence - b.sequence).map(outcome => outcome.outcomeText),
    modules: (courseModules.get(course.id) ?? []).sort((a, b) => a.sequence - b.sequence),
  })) })
})

catalogRouter.get('/resources', async (_request, response) => {
  const [resources, categories] = await Promise.all([
    prisma.orm.public.Resource.where({ visibility: 'PUBLIC' }).orderBy(resource => resource.title.asc()).all(),
    prisma.orm.public.Category.all(),
  ])
  const categoryNames = new Map(categories.map(category => [category.id, category.name]))
  response.json({ resources: resources.map(resource => ({
    id: resource.id,
    title: resource.title,
    author: resource.author,
    type: resource.type,
    year: resource.year,
    category: categoryNames.get(resource.categoryId) ?? 'Uncategorized',
    externalUrl: resource.externalUrl,
  })) })
})

catalogRouter.get('/assessments', async (_request, response) => {
  const [courses, assessments] = await Promise.all([
    prisma.orm.public.Course.where({ status: 'PUBLISHED' }).all(),
    prisma.orm.public.Assessment.orderBy(assessment => assessment.title.asc()).all(),
  ])
  const courseTitles = new Map(courses.map(course => [course.id, course.title]))
  response.json({ assessments: assessments.filter(item => courseTitles.has(item.courseId)).map(item => ({
    id: item.id,
    title: item.title,
    course: courseTitles.get(item.courseId),
    type: item.type,
    instructions: item.instructions,
    dueAt: item.dueAt,
  })) })
})
