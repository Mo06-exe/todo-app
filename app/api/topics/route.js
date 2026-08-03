import { prisma } from '../../../lib/prisma';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const sortBy = searchParams.get('sortBy'); 
    const order = searchParams.get('order');
    const topics = await prisma.topic.findMany({
        where: {
            is_deleted: false,
        },
        orderBy: {
            ...(sortBy ? { [sortBy]: order === 'desc' ? 'desc' : 'asc' } : {}),
      },
    });
    return new Response(JSON.stringify(topics), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch topics' }), { status: 500 });
  }
}

export async function POST(request) {
  try {
    const { name } = await request.json();
    const topic = await prisma.topic.create({
      data: {
        name,
        is_deleted: false,
      },
    });
    return new Response(JSON.stringify(topic), { status: 201 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to create topic' }), { status: 500 });
  }
}
