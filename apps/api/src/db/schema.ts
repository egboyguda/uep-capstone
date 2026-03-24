import { mysqlTable, serial, varchar, int, timestamp, json, boolean, mysqlEnum, foreignKey } from "drizzle-orm/mysql-core";

export const rolesEnum = mysqlEnum('role', ['instructor', 'coordinator', 'vice_dean', 'dean', 'vpaa', 'registrar', 'student', 'super_admin']);

export const usersTable = mysqlTable("users", {
    id: int("id").primaryKey().autoincrement(),
    username: varchar("username", { length: 255 }).notNull().unique(),
    passwordHash: varchar("password_hash", { length: 255 }).notNull(),
    role: rolesEnum.notNull(),
    loginAttempts: int("login_attempts").default(0),
    lockedUntil: timestamp("locked_until"),
    createdAt: timestamp("created_at").defaultNow(),
    updatedAt: timestamp("updated_at").defaultNow().onUpdateNow(),
});

export const studentsTable = mysqlTable("students", {
    id: int("id").primaryKey().autoincrement(),
    userId: int("user_id").notNull().references(() => usersTable.id),
    studentNumber: varchar("student_number", { length: 50 }).notNull().unique(),
    firstName: varchar("first_name", { length: 255 }).notNull(),
    lastName: varchar("last_name", { length: 255 }).notNull(),
    courseId: int("course_id").notNull().references(() => coursesTable.id),
    dateOfBirth: timestamp("date_of_birth"),
    gender: mysqlEnum('gender', ['male', 'female', 'other']),
    contactNumber: varchar("contact_number", { length: 50 }),
    address: varchar("address", { length: 500 }),
});

export const coursesTable = mysqlTable("courses", {
    id: int("id").primaryKey().autoincrement(),
    code: varchar("code", { length: 50 }).notNull().unique(),
    name: varchar("name", { length: 255 }).notNull(),
});

export const subjectsTable = mysqlTable("subjects", {
    id: int("id").primaryKey().autoincrement(),
    courseId: int("course_id").notNull().references(() => coursesTable.id),
    courseCode: varchar("course_code", { length: 50 }).notNull(),
    name: varchar("name", { length: 255 }).notNull(),
    units: int("units").default(3).notNull(),
    instructorId: int("instructor_id").references(() => usersTable.id),
    isProposed: boolean("is_proposed").default(false),
});

export const studentSubjectsTable = mysqlTable("student_subjects", {
    id: int("id").primaryKey().autoincrement(),
    studentId: int("student_id").notNull().references(() => studentsTable.id),
    subjectId: int("subject_id").notNull().references(() => subjectsTable.id),
    status: mysqlEnum('status', ['added', 'removed', 'force_added']).default('added'),
});

export const gradesTable = mysqlTable("grades", {
    id: int("id").primaryKey().autoincrement(),
    studentId: int("student_id").notNull().references(() => studentsTable.id),
    subjectId: int("subject_id").notNull().references(() => subjectsTable.id),
    instructorId: int("instructor_id").notNull().references(() => usersTable.id),
    prelimGrade: varchar("prelim_grade", { length: 5 }),
    midtermGrade: varchar("midterm_grade", { length: 5 }),
    finalGrade: varchar("final_grade", { length: 5 }),
    finalCalculatedGrade: varchar("final_calculated_grade", { length: 5 }),
    semester: int("semester").default(1),
    academicYear: varchar("academic_year", { length: 20 }).default('2023-2024'),
    remarks: mysqlEnum('remarks', ['passed', 'failed', 'inc', 'drop', '']).default(''),
    status: mysqlEnum('status', ['submitted', 'approved', 'rejected']).default('submitted'),
    submittedAt: timestamp("submitted_at").defaultNow(),
    approvedAt: timestamp("approved_at"),
});

export const academicStandingsTable = mysqlTable("academic_standings", {
    id: int("id").primaryKey().autoincrement(),
    studentId: int("student_id").notNull().references(() => studentsTable.id),
    semester: int("semester").notNull(),
    academicYear: varchar("academic_year", { length: 20 }).notNull(),
    gpa: varchar("gpa", { length: 10 }),
    status: mysqlEnum('status', ['passed', 'failed', 'inc', 'drop', 'pending']).default('pending'),
    evaluatedAt: timestamp("evaluated_at"),
    evaluatedBy: int("evaluated_by").references(() => usersTable.id),
});

export const prospectusTable = mysqlTable("prospectus", {
    id: int("id").primaryKey().autoincrement(),
    programName: varchar("program_name", { length: 255 }).notNull(),
    subjectId: int("subject_id").notNull().references(() => subjectsTable.id),
});

export const selfAssessmentsTable = mysqlTable("self_assessments", {
    id: int("id").primaryKey().autoincrement(),
    studentId: int("student_id").notNull().references(() => studentsTable.id),
    remarks: varchar("remarks", { length: 1024 }),
    createdAt: timestamp("created_at").defaultNow(),
});

export const gradeChangeRequestsTable = mysqlTable("grade_change_requests", {
    id: int("id").primaryKey().autoincrement(),
    gradeId: int("grade_id").notNull().references(() => gradesTable.id),
    requestedBy: int("requested_by").notNull().references(() => usersTable.id),
    reason: varchar("reason", { length: 1024 }).notNull(),
    status: mysqlEnum('status', ['pending', 'approved', 'rejected']).default('pending'),
    createdAt: timestamp("created_at").defaultNow(),
    resolvedAt: timestamp("resolved_at"),
});

export const prerequisitesTable = mysqlTable("prerequisites", {
    id: int("id").primaryKey().autoincrement(),
    subjectId: int("subject_id").notNull().references(() => subjectsTable.id),
    prerequisiteId: int("prerequisite_id").notNull().references(() => subjectsTable.id),
});

export const classesTable = mysqlTable("classes", {
    id: int("id").primaryKey().autoincrement(),
    subjectId: int("subject_id").notNull().references(() => subjectsTable.id),
    instructorId: int("instructor_id").references(() => usersTable.id), // Made nullable so a class can be created first
    advisorId: int("advisor_id").references(() => usersTable.id), // Faculty acting as the class advisor
    sectionCode: varchar("section_code", { length: 50 }).notNull(),
    room: varchar("room", { length: 100 }),
    schedule: varchar("schedule", { length: 255 }), // e.g. "MWF 9:00AM-10:00AM"
});

export const studentClassesTable = mysqlTable("student_classes", {
    id: int("id").primaryKey().autoincrement(),
    studentId: int("student_id").notNull().references(() => studentsTable.id),
    classId: int("class_id").notNull().references(() => classesTable.id),
    enrolledAt: timestamp("enrolled_at").defaultNow(),
});
