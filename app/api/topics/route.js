import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../../generated/prisma/client";

const adapter = new PrismaBetterSqlite3({ url: "file:./dev.db" });
const prisma = new PrismaClient({ adapter });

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