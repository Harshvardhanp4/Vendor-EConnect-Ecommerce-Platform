-- Step 1: Create temporary enum with lowercase values
CREATE TYPE "UserRole_new" AS ENUM ('customer', 'vendor', 'admin');

-- Step 2: Convert existing users table role values to lowercase using the new enum
ALTER TABLE "users" ALTER COLUMN "role" DROP DEFAULT;
ALTER TABLE "users" ALTER COLUMN "role" TYPE "UserRole_new" USING (
  CASE 
    WHEN "role"::text = 'CUSTOMER' THEN 'customer'::"UserRole_new"
    WHEN "role"::text = 'VENDOR' THEN 'vendor'::"UserRole_new"
    WHEN "role"::text = 'ADMIN' THEN 'admin'::"UserRole_new"
    ELSE 'customer'::"UserRole_new"
  END
);

-- Step 3: Drop the old enum
DROP TYPE "UserRole";

-- Step 4: Rename the new enum to the original name
ALTER TYPE "UserRole_new" RENAME TO "UserRole";

-- Step 5: Set the default value back
ALTER TABLE "users" ALTER COLUMN "role" SET DEFAULT 'customer'::"UserRole";
