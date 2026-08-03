import { prisma } from '../../../../lib/prisma';

export async function PATCH(request, { params }) {
    try {
        const { id } = await params;
        const { title, description, due_date, topic_id, topic_name, status, is_archived } = await request.json();

        const task = await prisma.task.findUnique({
            where: { id: Number(id) },
        });

        if (!task) {
            return new Response(
                JSON.stringify({ error: "Task not found" }),
                { status: 404 }
            );
        }

        let finalTopicId = topic_id;

        // Create the topic if a new topic name was supplied
        if ((topic_id == null || topic_id === "") && topic_name) {
            const topic = await prisma.topic.upsert({
                where: { name: topic_name },
                update: {},
                create: {
                    name: topic_name,
                    is_deleted: false,
                },
            });

            finalTopicId = topic.id;
        }

        // Build the update object dynamically
        const data = {};

        if (title !== undefined) {
            data.title = title;
        }

        if (description !== undefined) {
            data.description = description;
        }

        if (due_date !== undefined) {
            data.due_date = due_date;
        }

        if (status !== undefined) {
            data.status = status;
        }

        if (is_archived !== undefined) {
            data.is_archived = is_archived;
        }

        // Update the relation instead of topic_id
        if (finalTopicId !== undefined && finalTopicId !== null && finalTopicId !== "") {
            data.topic = {
                connect: {
                    id: Number(finalTopicId),
                },
            };
        }

        const updatedTask = await prisma.task.update({
            where: { id: Number(id) },
            data,
            include: {
                topic: true,
            },
        });

        return new Response(JSON.stringify(updatedTask), {
            status: 200,
        });

    } catch (error) {
        console.error("PATCH /api/tasks/[id] error:", error);

        return new Response(
            JSON.stringify({ error: "Internal Server Error" }),
            { status: 500 }
        );
    }
}