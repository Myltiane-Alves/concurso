import { prisma } from "@/lib/prisma";
import { orderTopics } from "@/features/topics/utils/order";
import type { SubjectInput } from "../schemas/subject.schema";

export function listSubjects(userId: string) {
  return prisma.subject.findMany({
    where: { exam: { userId } },
    orderBy: [{ exam: { name: "asc" } }, { name: "asc" }],
    include: {
      exam: { select: { id: true, name: true } },
      topics: { select: { status: true, _count: { select: { children: true } } } },
    },
  });
}

export async function getSubject(userId: string, id: string) {
  const subject = await prisma.subject.findFirst({
    where: { id, exam: { userId } },
    include: {
      exam: { select: { id: true, name: true } },
      topics: { orderBy: [{ position: "asc" }, { createdAt: "asc" }] },
    },
  });
  // Conteúdos na ordem do edital (1, 1.1, 1.2, 1.3...), com o nível de cada um.
  return subject ? { ...subject, topics: orderTopics(subject.topics) } : null;
}

export async function subjectExists(userId: string, id: string) {
  const s = await prisma.subject.findFirst({
    where: { id, exam: { userId } },
    select: { id: true },
  });
  return !!s;
}

export function createSubject(data: SubjectInput) {
  return prisma.subject.create({ data });
}

export function deleteSubject(userId: string, id: string) {
  return prisma.subject.deleteMany({ where: { id, exam: { userId } } });
}

export function findOwnedSubject(userId: string, id: string) {
  return prisma.subject.findFirst({
    where: { id, exam: { userId } },
    select: { id: true, name: true },
  });
}

export function listSubjectOptions(userId: string) {
  return prisma.subject.findMany({
    where: { exam: { userId } },
    orderBy: [{ exam: { name: "asc" } }, { name: "asc" }],
    select: { id: true, name: true, exam: { select: { name: true } } },
  });
}

export async function listSubjectsWithTopics(userId: string) {
  const subjects = await prisma.subject.findMany({
    where: { exam: { userId } },
    orderBy: [{ exam: { name: "asc" } }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      exam: { select: { name: true } },
      topics: {
        orderBy: [{ position: "asc" }, { createdAt: "asc" }],
        select: { id: true, code: true, title: true, parentId: true, position: true },
      },
    },
  });

  // Conteúdos na ordem do edital (1, 1.1, 1.2, 1.3...), com o nível de cada um para o recuo nos seletores.
  return subjects.map((s) => ({
    ...s,
    topics: orderTopics(s.topics).map((t) => ({ id: t.id, code: t.code, title: t.title, depth: t.depth })),
  }));
}
