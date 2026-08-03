import { prisma } from '../../../lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sortBy = searchParams.get('sortBy'); 
    const order = searchParams.get('order');
    const archived = searchParams.get('archived') === 'true';

    const tasks = await prisma.task.findMany({
        where: {
            is_archived: archived,
        },
        include: {
            topic: true,
        },
        orderBy: (() => {
          if (sortBy === 'topic') {
            return { topic: { name: order === 'desc' ? 'desc' : 'asc' } };
          }
          if (sortBy) {
            return { [sortBy]: order === 'desc' ? 'desc' : 'asc' };
          }
          return { id: 'asc' };
        })(),
    });
    return new Response(JSON.stringify(tasks), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch tasks' }), { status: 500 });
  }    
}

export async function POST(request) {
  try {
    const { title, description, due_date, topic_id, topic_name } = await request.json();

    let finalTopicId = topic_id;

    if ((topic_id == null || topic_id === '') && topic_name) {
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

    const task = await prisma.task.create({
      data: {
        title,
        description,
        due_date,
        topic_id: Number(finalTopicId),
        status: "Todo",
        is_archived: false,
      },
      include: {
        topic: true,
      },
    });
    return new Response(JSON.stringify(task), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to create task' }), { status: 500 });
  }
}