import { db } from './index';
import { usersTable } from './schema';
import bcrypt from 'bcryptjs';
import { eq } from 'drizzle-orm';

async function seedSuperAdmin() {
    console.log('Seeding superadmin account...');

    try {
        const existingSuperAdmins = await db.select().from(usersTable).where(
            eq(usersTable.username, 'superadmin')
        );

        if (existingSuperAdmins.length > 0) {
            console.log('Superadmin account already exists. Exiting...');
            process.exit(0);
        }

        const defaultPassword = await bcrypt.hash('password123', 10);

        await db.insert(usersTable).values({
            username: 'superadmin',
            passwordHash: defaultPassword,
            role: 'super_admin' as const
        });

        console.log('Successfully created superadmin account! (Username: superadmin, Password: password123)');
        process.exit(0);
    } catch (error) {
        console.error('Failed to seed superadmin:', error);
        process.exit(1);
    }
}

seedSuperAdmin();
