import { prisma } from '../../../lib/prisma';

export async function GET(request) {
  try {
    const topics = await prisma.topic.findMany({
        where: {
            is_deleted: false,
        },
    });
    return new Response(JSON.stringify(topics), { status: 200 });
  } catch (error) {
    console.error(error);
    return new Response(JSON.stringify({ error: 'Failed to fetch topics' }), { status: 500 });
  }
}