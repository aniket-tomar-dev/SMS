export type RoleType = 'ADMIN' | 'TEACHER' | 'STUDENT' | 'PARENT';
export type AttendanceStatus = 'PRESENT' | 'ABSENT' | 'LATE' | 'LEAVE';
export type PaymentMethod = 'CASH' | 'CHEQUE' | 'DEMAND_DRAFT' | 'ONLINE' | 'CARD';
export type InvoiceStatus = 'PENDING' | 'PARTIALLY_PAID' | 'PAID' | 'CANCELLED';
export type AssessmentStatus = 'DRAFT' | 'PUBLISHED' | 'ARCHIVED';
export type AssessmentType = 'QUIZ' | 'UNIT_TEST' | 'MIDTERM' | 'FINAL' | 'PROJECT';
export type NoticeTarget = 'ALL' | 'TEACHERS' | 'STUDENTS' | 'PARENTS' | 'CLASS';
export interface UserSummary {
    id: string;
    email: string;
    firstName: string;
    lastName: string;
    role: RoleType;
    phone?: string;
    avatarUrl?: string;
    createdAt: string;
}
export interface Permission {
    id: string;
    code: string;
    description: string;
    category: string;
}
export interface RoleWithPermissions {
    id: string;
    name: RoleType;
    description: string;
    permissions: string[];
}
export interface SchoolProfile {
    id: string;
    name: string;
    code: string;
    address?: string;
    phone?: string;
    email?: string;
    currency: string;
    logoUrl?: string;
    currentAcademicYearId?: string;
}
export interface AcademicYear {
    id: string;
    name: string;
    startDate: string;
    endDate: string;
    isCurrent: boolean;
}
export interface ClassSection {
    id: string;
    name: string;
    gradeLevel: number;
    sections: {
        id: string;
        name: string;
        classId: string;
        room?: string;
        capacity: number;
        classTeacherId?: string;
        classTeacherName?: string;
        studentCount?: number;
    }[];
}
export interface Subject {
    id: string;
    name: string;
    code: string;
    description?: string;
}
export interface TeacherAssignment {
    id: string;
    teacherId: string;
    classId: string;
    sectionId: string;
    subjectId: string;
    className?: string;
    sectionName?: string;
    subjectName?: string;
    teacherName?: string;
}
export interface StudentRecord {
    id: string;
    admissionNo: string;
    rollNo?: string;
    firstName: string;
    lastName: string;
    gender: string;
    dob: string;
    bloodGroup?: string;
    address?: string;
    classId: string;
    sectionId: string;
    className?: string;
    sectionName?: string;
    userId?: string;
    email?: string;
    status: 'ACTIVE' | 'INACTIVE' | 'GRADUATED' | 'TRANSFERRED';
    guardians?: GuardianRecord[];
    createdAt: string;
}
export interface GuardianRecord {
    id: string;
    firstName: string;
    lastName: string;
    relationship: string;
    phone: string;
    email?: string;
    occupation?: string;
    userId?: string;
}
export interface TeacherRecord {
    id: string;
    employeeNo: string;
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    qualification: string;
    experienceYears: number;
    specialization?: string;
    joiningDate: string;
    userId?: string;
    status: 'ACTIVE' | 'ON_LEAVE' | 'RESIGNED';
    assignments?: TeacherAssignment[];
}
export interface AttendanceRecordItem {
    id: string;
    studentId: string;
    studentName: string;
    rollNo?: string;
    status: AttendanceStatus;
    remarks?: string;
}
export interface AttendanceSessionView {
    id: string;
    date: string;
    classId: string;
    sectionId: string;
    className?: string;
    sectionName?: string;
    takenById: string;
    takenByName?: string;
    records: AttendanceRecordItem[];
}
export interface FeeHeadItem {
    id: string;
    name: string;
    code: string;
    frequency: 'ONE_TIME' | 'MONTHLY' | 'TERMLY' | 'ANNUAL';
    amount: number;
    description?: string;
}
export interface StudentInvoiceItem {
    id: string;
    invoiceNo: string;
    studentId: string;
    studentName?: string;
    className?: string;
    sectionName?: string;
    feeHeadId: string;
    feeHeadName?: string;
    amount: number;
    concessionAmount: number;
    netAmount: number;
    paidAmount: number;
    balanceAmount: number;
    dueDate: string;
    status: InvoiceStatus;
    createdAt: string;
}
export interface PaymentRecord {
    id: string;
    receiptNo: string;
    invoiceId: string;
    studentId: string;
    studentName?: string;
    amount: number;
    paymentMethod: PaymentMethod;
    referenceNo?: string;
    remarks?: string;
    receivedById: string;
    receivedByName?: string;
    createdAt: string;
}
export interface TimetableSlot {
    id: string;
    dayOfWeek: number;
    periodNumber: number;
    startTime: string;
    endTime: string;
    isBreak: boolean;
    classId?: string;
    sectionId?: string;
    subjectId?: string;
    teacherId?: string;
    className?: string;
    sectionName?: string;
    subjectName?: string;
    teacherName?: string;
    room?: string;
}
export interface AssessmentItem {
    id: string;
    title: string;
    type: AssessmentType;
    classId: string;
    sectionId: string;
    subjectId: string;
    className?: string;
    sectionName?: string;
    subjectName?: string;
    examDate: string;
    durationMinutes: number;
    totalMarks: number;
    passingMarks: number;
    status: AssessmentStatus;
    createdAt: string;
}
export interface StudentResultItem {
    id: string;
    assessmentId: string;
    studentId: string;
    studentName: string;
    rollNo?: string;
    marksObtained: number;
    percentage: number;
    grade: string;
    isPassed: boolean;
    remarks?: string;
}
export interface NoticeItem {
    id: string;
    title: string;
    content: string;
    target: NoticeTarget;
    targetClassId?: string;
    targetClassName?: string;
    publishedById: string;
    publishedByName?: string;
    isPinned: boolean;
    createdAt: string;
    expiresAt?: string;
}
export interface CalendarEventItem {
    id: string;
    title: string;
    description?: string;
    startDate: string;
    endDate: string;
    category: 'ACADEMIC' | 'HOLIDAY' | 'EXAM' | 'SPORTS' | 'CULTURAL';
}
export interface HomeworkItem {
    id: string;
    title: string;
    description: string;
    classId: string;
    sectionId: string;
    subjectId: string;
    className?: string;
    sectionName?: string;
    subjectName?: string;
    teacherId: string;
    teacherName?: string;
    dueDate: string;
    attachmentUrl?: string;
    createdAt: string;
}
export interface StudyMaterialItem {
    id: string;
    title: string;
    description?: string;
    classId: string;
    subjectId: string;
    className?: string;
    subjectName?: string;
    category: 'NOTES' | 'WORKSHEET' | 'PAST_PAPER' | 'BOOK_CHAPTER' | 'SLIDES';
    fileUrl: string;
    fileType: string;
    fileSizeKb: number;
    uploadedById: string;
    uploadedByName?: string;
    createdAt: string;
}
export interface ChatMessageItem {
    id: string;
    conversationId: string;
    senderId: string;
    senderName: string;
    senderRole: RoleType;
    senderAvatar?: string;
    content: string;
    createdAt: string;
}
export interface ConversationItem {
    id: string;
    title: string;
    isGroup: boolean;
    participants: {
        userId: string;
        name: string;
        role: RoleType;
        avatarUrl?: string;
    }[];
    lastMessage?: ChatMessageItem;
    unreadCount?: number;
}
export interface DashboardSummaryData {
    studentCount: number;
    teacherCount: number;
    todayAttendanceRate: number;
    totalCollectedMonth: number;
    pendingFeesAmount: number;
    attendanceTrends: {
        date: string;
        present: number;
        absent: number;
        late: number;
    }[];
    monthlyFinanceTrends: {
        month: string;
        collected: number;
        projected: number;
    }[];
    classPerformances: {
        className: string;
        averageScore: number;
        attendanceRate: number;
    }[];
    recentActivities: {
        id: string;
        title: string;
        time: string;
        type: 'ATTENDANCE' | 'FEE' | 'EXAM' | 'NOTICE' | 'HOMEWORK';
        user: string;
    }[];
    upcomingExams: {
        id: string;
        title: string;
        subject: string;
        className: string;
        date: string;
        time: string;
    }[];
    pendingFeeList: {
        id: string;
        studentName: string;
        className: string;
        amount: number;
        dueDate: string;
    }[];
    calendarEvents: {
        id: string;
        title: string;
        date: string;
        category: string;
    }[];
}
export interface ApiResponse<T> {
    success: boolean;
    data?: T;
    error?: string;
    message?: string;
}
export interface PaginatedResult<T> {
    items: T[];
    total: number;
    page: number;
    pageSize: number;
    totalPages: number;
}
