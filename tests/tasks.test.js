// tests/tasks.test.js
import { describe, it, expect, beforeEach } from "vitest";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../app/generated/prisma/client";

import { GET, POST } from "../app/api/tasks/route.js";
import { PATCH } from "../app/api/tasks/[id]/route.js";

const adapter = new PrismaBetterSqlite3({
    url: "file:./test.db",
});

const prisma = new PrismaClient({ adapter });

beforeEach(async () => {
    await prisma.task.deleteMany();
    await prisma.topic.deleteMany();
});

describe("task creation", () => {
    it("persists a created task and it appears in the active list", async () => {

        const topic = await prisma.topic.create({
            data: {
                name: "Networking",
                is_deleted: false
            }
        });

        const postRequest = new Request("http://localhost/api/tasks", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                title: "Learn TCP",
                description: "Study the TCP handshake",
                due_date: "2026-12-31",
                topic_id: topic.id
            })
        });

        const postResponse = await POST(postRequest);

        expect(postResponse.status).toBe(201);

        const getRequest = new Request(
            "http://localhost/api/tasks?archived=false"
        );

        const getResponse = await GET(getRequest);

        expect(getResponse.status).toBe(200);

        const tasks = await getResponse.json();

        expect(tasks).toHaveLength(1);
        expect(tasks[0].title).toBe("Learn TCP");
    });
});

describe("archiving", () => {

    it("removes a task from the active list but keeps it visible when archived", async () => {

        const topic = await prisma.topic.create({
            data: {
                name: "Networking",
                is_deleted: false
            }
        });

        const task = await prisma.task.create({
            data: {
                title: "OSI Model",
                description: "Learn the OSI layers",
                due_date: "2026-12-31",
                topic_id: topic.id
            }
        });

        const patchRequest = new Request(
            `http://localhost/api/tasks/${task.id}`,
            {
                method: "PATCH",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    is_archived: true
                })
            }
        );

        await PATCH(
            patchRequest,
            {
                params: Promise.resolve({
                    id: String(task.id)
                })
            }
        );

        const activeResponse = await GET(
            new Request(
                "http://localhost/api/tasks?archived=false"
            )
        );

        const activeTasks = await activeResponse.json();

        expect(activeTasks).toHaveLength(0);

        const archivedResponse = await GET(
            new Request(
                "http://localhost/api/tasks?archived=true"
            )
        );

        const archivedTasks = await archivedResponse.json();

        expect(archivedTasks).toHaveLength(1);
        expect(archivedTasks[0].title).toBe("OSI Model");
    });
});

describe("overdue logic", () => {

    it("flags a task with a past due date and non-Complete status, but not a Complete one", async () => {

        const topic = await prisma.topic.create({
            data: {
                name: "Networking",
                is_deleted: false
            }
        });

        const overdue = await prisma.task.create({
            data: {
                title: "Old Task",
                description: "Should be overdue",
                due_date: "2020-01-01",
                status: "NotStarted",
                topic_id: topic.id
            }
        });

        const complete = await prisma.task.create({
            data: {
                title: "Finished Task",
                description: "Completed already",
                due_date: "2020-01-01",
                status: "Complete",
                topic_id: topic.id
            }
        });

        const response = await GET(
            new Request("http://localhost/api/tasks?archived=false")
        );

        const tasks = await response.json();

        const overdueTask = tasks.find(t => t.id === overdue.id);
        const completeTask = tasks.find(t => t.id === complete.id);

        const isOverdue = task =>
            new Date(task.due_date) < new Date() &&
            task.status !== "Complete";

        expect(isOverdue(overdueTask)).toBe(true);
        expect(isOverdue(completeTask)).toBe(false);
    });
});