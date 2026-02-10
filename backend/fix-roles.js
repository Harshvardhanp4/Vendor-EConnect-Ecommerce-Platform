const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function fixRoles() {
    console.log('🔧 Starting role case fix...\n');

    try {
        // Get all users
        const users = await prisma.user.findMany({
            select: { id: true, email: true, role: true }
        });

        console.log(`Found ${users.length} users to check\n`);

        let updatedCount = 0;

        for (const user of users) {
            const lowercaseRole = user.role.toLowerCase();
            if (user.role !== lowercaseRole) {
                console.log(`Updating ${user.email}: ${user.role} → ${lowercaseRole}`);
                await prisma.user.update({
                    where: { id: user.id },
                    data: { role: lowercaseRole }
                });
                updatedCount++;
            } else {
                console.log(`✓ ${user.email}: Already lowercase (${user.role})`);
            }
        }

        console.log(`\n✅ Fixed ${updatedCount} user roles to lowercase`);

    } catch (error) {
        console.error('❌ Error:', error.message);
    } finally {
        await prisma.$disconnect();
    }
}

fixRoles();
