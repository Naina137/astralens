export type UserRole = "student" | "instructor" | "admin";

export interface User {
  id: number;
  name: string;
  email: string;
  role: UserRole;
  approval_status: "pending" | "approved" | "rejected";
  is_active: boolean;
  college: string;
  college_id: string;
  branch: string;
  skills: string[];
  github_url: string;
  linkedin_url: string;
  bio: string;
  public_profile: boolean;
  created_at: string;
}

export interface LessonCheckpoint {
  id: string;
  prompt: string;
  options: string[];
  correct_index: number;
  explanation: string;
  topic: string;
}

export interface CheckpointResult {
  selected: number;
  correct_index: number;
  is_correct: boolean;
  topic: string;
  explanation: string;
}

export interface Lesson {
  id: number;
  course_id: number;
  title: string;
  order_index: number;
  duration_minutes: number;
  summary: string;
  content_markdown: string;
  checkpoints: LessonCheckpoint[];
  star_x: number;
  star_y: number;
  completed: boolean;
  notes: string;
  checkpoint_results: Record<string, CheckpointResult>;
}

export interface CourseSummary {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  category: string;
  level: string;
  duration: string;
  constellation_name: string;
  accent_color: string;
  instructor_name: string;
  lesson_count: number;
  exam_count: number;
  enrolled: boolean;
  progress_pct: number;
  is_published: boolean;
}

export interface CourseDetail extends CourseSummary {
  lessons: Lesson[];
}

export interface ConstellationStar {
  id: number;
  title: string;
  order_index: number;
  x: number;
  y: number;
  completed: boolean;
}

export interface DashboardCourse {
  id: number;
  slug: string;
  title: string;
  category: string;
  level: string;
  duration: string;
  constellation_name: string;
  accent_color: string;
  progress_pct: number;
  completed_lessons: number;
  total_lessons: number;
  stars: ConstellationStar[];
}

export interface ExamItem {
  id: number;
  course_id: number;
  course_title: string;
  course_slug: string;
  title: string;
  description: string;
  duration_minutes: number;
  unlock_percentage: number;
  passing_score: number;
  max_attempts: number;
  question_count: number;
  course_progress_pct: number;
  is_unlocked: boolean;
  pct_left_to_unlock: number;
  attempts_used: number;
  best_score: number | null;
  latest_score: number | null;
  latest_attempt_id: number | null;
}

export interface QuestionPublic {
  id: number;
  prompt: string;
  options: string[];
  topic: string;
  points: number;
  order_index: number;
}

export interface QuestionReview extends QuestionPublic {
  correct_index: number;
  selected_index: number | null;
  is_correct: boolean;
  explanation: string;
}

export interface TopicDiagnostic {
  topic: string;
  correct: number;
  total: number;
  accuracy: number;
  status: "Mastered" | "Needs Polish" | "Weak Area";
  advice: string;
  recommended_lesson_title: string | null;
}

export interface LeaderboardEntry {
  rank: number;
  student_name: string;
  college_id: string;
  score_pct: number;
  time_taken_seconds: number;
  is_current_user: boolean;
}

export interface AttemptResult {
  id: number;
  exam_id: number;
  exam_title: string;
  course_id: number;
  course_slug: string;
  course_title: string;
  score_pct: number;
  correct_count: number;
  total_questions: number;
  passed: boolean;
  passing_score: number;
  time_taken_seconds: number;
  submitted_at: string;
  rank: number;
  total_participants: number;
  percentile: number;
  topic_breakdown: TopicDiagnostic[];
  leaderboard: LeaderboardEntry[];
  questions: QuestionReview[];
}

export interface DoubtSessionItem {
  id: number;
  user_id: number;
  student_name: string;
  college_id: string;
  course_id: number | null;
  course_title: string;
  topic: string;
  question: string;
  mode: "live_session" | "qa_thread";
  preferred_slot: string;
  status: "scheduled" | "live" | "resolved";
  meeting_link: string;
  mentor_reply: string;
  replied_by_name: string;
  created_at: string;
  updated_at: string;
}

export interface CertificateItem {
  id: number;
  certificate_code: string;
  user_id: number;
  student_name: string;
  college: string;
  college_id: string;
  course_id: number;
  course_title: string;
  course_slug: string;
  course_category: string;
  course_level: string;
  course_duration: string;
  constellation_name: string;
  skills_verified: string[];
  mastery_summary: string;
  final_score: number;
  issued_at: string;
  revoked: boolean;
  verify_url: string;
}

export interface InternshipItem {
  id: number;
  title: string;
  company: string;
  domain: string;
  location: string;
  is_remote: boolean;
  duration: string;
  stipend: string;
  stipend_amount: number;
  description: string;
  requirements: string[];
  skills: string[];
  deadline: string;
  is_open: boolean;
  created_at: string;
  applied: boolean;
  application_status: string | null;
}

export interface ApplicationItem {
  id: number;
  user_id: number;
  student_name: string;
  student_email: string;
  internship_id: number;
  internship_title: string;
  company: string;
  domain: string;
  status: "applied" | "shortlisted" | "selected" | "rejected";
  cover_note: string;
  resume_filename: string;
  applied_at: string;
  updated_at: string;
}

export interface NotificationItem {
  id: number;
  title: string;
  message: string;
  type: string;
  link: string;
  is_read: boolean;
  created_at: string;
}

export interface SupportTicketItem {
  id: number;
  user_id: number;
  subject: string;
  category: string;
  message: string;
  status: string;
  admin_reply: string;
  created_at: string;
  updated_at: string;
}
