import { db } from './src/db';
import { getUserById } from './src/controllers/superadmin.controller';
import { eq } from 'drizzle-orm';
import { usersTable } from './src/db/schema';

async function test() {
    const users = await db.select().from(usersTable).where(eq(usersTable.role, 'student')).limit(1);
    if (users.length === 0) {
        console.log("No student found.");
        return;
    }
    const id = users[0].id;

    // mock req/res
    const req = {
        params: { id: id.toString() }
    } as any;
    
    const res = {
        status: (code: number) => ({
            json: (data: any) => {
                console.log("HTTP", code, JSON.stringify(data, null, 2));
            }
        })
    } as any;

    console.log("Testing Get User By ID for student user:", id);
    await getUserById(req, res);
    process.exit(0);
}

test().catch(e => console.error(e));
