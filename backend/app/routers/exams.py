from collections import defaultdict
from typing import Dict, List, Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session, joinedload
from app.database import get_db
from app.models import Attempt, Certificate, Course, Enrollment, Exam, Lesson, LessonProgress, Question, User
from app.schemas import (
    AttemptResultOut,
    ExamCreate,
    ExamListItem,
    ExamSubmit,
    LeaderboardEntryOut,
    QuestionCreate,
    QuestionPublicOut,
    QuestionReviewOut,
    TopicDiagnosticOut,
)
from app.security import get_current_user, require_roles
from app.services.progress_service import (
    compute_course_best_score,
    create_notification,
)

router = APIRouter(prefix="/api", tags=["Exams & Marks"])


def _match_lesson_for_topic(lessons: List[Lesson], topic: str) -> Optional[str]:
    if not lessons:
        return None
    words = {w.lower() for w in topic.replace("&", " ").split() if len(w) > 2}
    best_title = lessons[0].title
    best_hits = 0
    for l in lessons:
        title_lower = l.title.lower()
        hits = sum(1 for w in words if w in title_lower)
        if hits > best_hits:
            best_hits = hits
            best_title = l.title
    return best_title


def _build_attempt_review(db: Session, attempt: Attempt, exam: Exam) -> AttemptResultOut:
    questions_sorted = sorted(exam.questions, key=lambda q: q.order_index)
    review_items: List[QuestionReviewOut] = []
    topic_counts: Dict[str, dict] = defaultdict(lambda: {"correct": 0, "total": 0})

    for q in questions_sorted:
        selected = attempt.answers.get(str(q.id))
        is_corr = selected == q.correct_index
        topic_counts[q.topic]["total"] += 1
        if is_corr:
            topic_counts[q.topic]["correct"] += 1
        review_items.append(
            QuestionReviewOut(
                id=q.id,
                prompt=q.prompt,
                options=q.options,
                topic=q.topic,
                points=q.points,
                order_index=q.order_index,
                correct_index=q.correct_index,
                selected_index=selected,
                is_correct=is_corr,
                explanation=q.explanation,
            )
        )

    course_lessons = sorted(exam.course.lessons, key=lambda l: l.order_index) if exam.course else []
    topic_breakdown: List[TopicDiagnosticOut] = []
    for topic, st in topic_counts.items():
        acc = round((st["correct"] / st["total"]) * 100.0, 1) if st["total"] else 0.0
        rec_lesson = _match_lesson_for_topic(course_lessons, topic)
        if acc >= 80.0:
            t_status = "Mastered"
            advice = f"Strong command in {topic}. Keep sharpening speed on edge cases."
        elif acc >= 50.0:
            t_status = "Needs Polish"
            advice = f"You have the basics of {topic}, but missed {st['total'] - st['correct']} question(s). Review '{rec_lesson or topic}' and re-attempt."
        else:
            t_status = "Weak Area"
            advice = f"Priority focus needed in {topic}. Revisit '{rec_lesson or topic}' in the Lesson Player or book a Doubt Session with a mentor."

        topic_breakdown.append(
            TopicDiagnosticOut(
                topic=topic,
                correct=st["correct"],
                total=st["total"],
                accuracy=acc,
                status=t_status,
                advice=advice,
                recommended_lesson_title=rec_lesson,
            )
        )
    topic_breakdown.sort(key=lambda x: x.accuracy)

    # Compute Exam Rank & Leaderboard (best attempt per student, tie-broken by fastest time)
    all_attempts = (
        db.query(Attempt)
        .options(joinedload(Attempt.user))
        .filter(Attempt.exam_id == exam.id)
        .all()
    )
    best_by_user: Dict[int, Attempt] = {}
    for a in all_attempts:
        prev = best_by_user.get(a.user_id)
        if not prev or (a.score_pct, -a.time_taken_seconds) > (prev.score_pct, -prev.time_taken_seconds):
            best_by_user[a.user_id] = a

    # Ensure current attempt is reflected if higher or first
    cur_best = best_by_user.get(attempt.user_id)
    if not cur_best or (attempt.score_pct, -attempt.time_taken_seconds) >= (cur_best.score_pct, -cur_best.time_taken_seconds):
        best_by_user[attempt.user_id] = attempt

    ranked_rows = sorted(
        best_by_user.values(),
        key=lambda a: (-a.score_pct, a.time_taken_seconds, a.id),
    )
    total_participants = len(ranked_rows) or 1
    user_rank = 1
    leaderboard: List[LeaderboardEntryOut] = []
    for idx, row in enumerate(ranked_rows, start=1):
        if row.user_id == attempt.user_id:
            user_rank = idx
        if idx <= 10 or row.user_id == attempt.user_id:
            leaderboard.append(
                LeaderboardEntryOut(
                    rank=idx,
                    student_name=row.user.name if row.user else "Learner",
                    college_id=row.user.college_id if row.user and row.user.college_id else "ASTRALENS",
                    score_pct=row.score_pct,
                    time_taken_seconds=row.time_taken_seconds,
                    is_current_user=(row.user_id == attempt.user_id),
                )
            )

    percentile = round(((total_participants - user_rank + 1) / total_participants) * 100.0, 1)

    return AttemptResultOut(
        id=attempt.id,
        exam_id=exam.id,
        exam_title=exam.title,
        course_id=exam.course_id,
        course_slug=exam.course.slug if exam.course else "",
        course_title=exam.course.title if exam.course else "",
        score_pct=attempt.score_pct,
        correct_count=attempt.correct_count,
        total_questions=attempt.total_questions,
        passed=attempt.passed,
        passing_score=exam.passing_score,
        time_taken_seconds=attempt.time_taken_seconds,
        submitted_at=attempt.submitted_at,
        rank=user_rank,
        total_participants=total_participants,
        percentile=percentile,
        topic_breakdown=topic_breakdown,
        leaderboard=leaderboard,
        questions=review_items,
    )


@router.get("/exams", response_model=List[ExamListItem])
def list_exams(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exams = (
        db.query(Exam)
        .options(joinedload(Exam.course), joinedload(Exam.questions))
        .filter(Exam.is_published.is_(True))
        .order_by(Exam.course_id.asc(), Exam.id.asc())
        .all()
    )
    enrollments = {
        e.course_id: e.progress_pct
        for e in db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    }
    attempts = (
        db.query(Attempt)
        .filter(Attempt.user_id == current_user.id)
        .order_by(Attempt.submitted_at.desc())
        .all()
    )
    attempts_by_exam: Dict[int, List[Attempt]] = defaultdict(list)
    for a in attempts:
        attempts_by_exam[a.exam_id].append(a)

    items: List[ExamListItem] = []
    for ex in exams:
        progress = enrollments.get(ex.course_id, 0.0)
        is_enrolled = ex.course_id in enrollments
        unlocked = is_enrolled and (progress >= ex.unlock_percentage)
        pct_left = max(0.0, round(ex.unlock_percentage - progress, 1)) if is_enrolled else float(ex.unlock_percentage)
        ex_attempts = attempts_by_exam.get(ex.id, [])
        best = max((a.score_pct for a in ex_attempts), default=None)
        latest = ex_attempts[0].score_pct if ex_attempts else None
        latest_id = ex_attempts[0].id if ex_attempts else None

        items.append(
            ExamListItem(
                id=ex.id,
                course_id=ex.course_id,
                course_title=ex.course.title if ex.course else "",
                course_slug=ex.course.slug if ex.course else "",
                title=ex.title,
                description=ex.description,
                duration_minutes=ex.duration_minutes,
                unlock_percentage=ex.unlock_percentage,
                passing_score=ex.passing_score,
                max_attempts=ex.max_attempts,
                question_count=len(ex.questions),
                course_progress_pct=progress,
                is_unlocked=unlocked,
                pct_left_to_unlock=pct_left,
                attempts_used=len(ex_attempts),
                best_score=best,
                latest_score=latest,
                latest_attempt_id=latest_id,
            )
        )
    return items


@router.get("/exams/{exam_id}/start")
def start_exam(
    exam_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exam = (
        db.query(Exam)
        .options(joinedload(Exam.course), joinedload(Exam.questions))
        .filter(Exam.id == exam_id, Exam.is_published.is_(True))
        .first()
    )
    if not exam:
        raise HTTPException(status_code=404, detail="Examination not found.")

    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == exam.course_id)
        .first()
    )
    if not enrollment:
        raise HTTPException(status_code=403, detail="Enroll in this course before taking its exam.")
    if enrollment.progress_pct < exam.unlock_percentage:
        left = round(exam.unlock_percentage - enrollment.progress_pct, 1)
        raise HTTPException(
            status_code=403,
            detail=f"{left}% of the course left to unlock this exam.",
        )

    attempts_used = (
        db.query(Attempt)
        .filter(Attempt.user_id == current_user.id, Attempt.exam_id == exam.id)
        .count()
    )
    if attempts_used >= exam.max_attempts:
        raise HTTPException(
            status_code=403,
            detail="Maximum attempts reached for this examination.",
        )

    questions = sorted(exam.questions, key=lambda q: q.order_index)
    return {
        "id": exam.id,
        "title": exam.title,
        "description": exam.description,
        "course_id": exam.course_id,
        "course_title": exam.course.title if exam.course else "",
        "duration_minutes": exam.duration_minutes,
        "passing_score": exam.passing_score,
        "attempts_used": attempts_used,
        "max_attempts": exam.max_attempts,
        "questions": [QuestionPublicOut.model_validate(q) for q in questions],
    }


@router.post("/exams/{exam_id}/submit", response_model=AttemptResultOut)
def submit_exam(
    exam_id: int,
    payload: ExamSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    exam = (
        db.query(Exam)
        .options(
            joinedload(Exam.course).joinedload(Course.lessons),
            joinedload(Exam.questions),
        )
        .filter(Exam.id == exam_id)
        .first()
    )
    if not exam:
        raise HTTPException(status_code=404, detail="Examination not found.")

    enrollment = (
        db.query(Enrollment)
        .filter(Enrollment.user_id == current_user.id, Enrollment.course_id == exam.course_id)
        .first()
    )
    if not enrollment or enrollment.progress_pct < exam.unlock_percentage:
        raise HTTPException(status_code=403, detail="Course completion requirement not met.")

    attempts_used = (
        db.query(Attempt)
        .filter(Attempt.user_id == current_user.id, Attempt.exam_id == exam.id)
        .count()
    )
    if attempts_used >= exam.max_attempts:
        raise HTTPException(status_code=403, detail="Maximum attempts reached.")

    questions = sorted(exam.questions, key=lambda q: q.order_index)
    total_points = sum(q.points for q in questions) or 1
    earned_points = 0
    correct_count = 0

    for q in questions:
        selected = payload.answers.get(str(q.id))
        if selected is not None and selected == q.correct_index:
            correct_count += 1
            earned_points += q.points

    score_pct = round((earned_points / total_points) * 100.0, 1)
    passed = score_pct >= exam.passing_score

    attempt = Attempt(
        user_id=current_user.id,
        exam_id=exam.id,
        answers=payload.answers,
        score_pct=score_pct,
        correct_count=correct_count,
        total_questions=len(questions),
        passed=passed,
        time_taken_seconds=payload.time_taken_seconds,
    )
    db.add(attempt)
    db.flush()

    cert = (
        db.query(Certificate)
        .filter(Certificate.user_id == current_user.id, Certificate.course_id == exam.course_id)
        .first()
    )
    if cert:
        cert.final_score = compute_course_best_score(db, current_user.id, exam.course_id)

    review = _build_attempt_review(db, attempt, exam)

    create_notification(
        db,
        user_id=current_user.id,
        title=f"Assessment ranked #{review.rank} of {review.total_participants}",
        message=f"You scored {score_pct}% on {exam.title} (Percentile: {review.percentile}%).",
        notif_type="exam",
        link=f"/portal/exams/result/{attempt.id}",
    )
    db.commit()
    db.refresh(attempt)
    return review


@router.get("/exams/attempts/{attempt_id}", response_model=AttemptResultOut)
def get_attempt_review(
    attempt_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempt = (
        db.query(Attempt)
        .options(joinedload(Attempt.user))
        .filter(Attempt.id == attempt_id)
        .first()
    )
    if not attempt:
        raise HTTPException(status_code=404, detail="Attempt not found.")
    if attempt.user_id != current_user.id and current_user.role not in ("instructor", "admin"):
        raise HTTPException(status_code=403, detail="Access denied.")

    exam = (
        db.query(Exam)
        .options(
            joinedload(Exam.course).joinedload(Course.lessons),
            joinedload(Exam.questions),
        )
        .filter(Exam.id == attempt.exam_id)
        .first()
    )
    return _build_attempt_review(db, attempt, exam)


@router.get("/marks/overview")
def get_marks_overview(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    attempts = (
        db.query(Attempt)
        .options(joinedload(Attempt.exam).joinedload(Exam.course), joinedload(Attempt.exam).joinedload(Exam.questions))
        .filter(Attempt.user_id == current_user.id)
        .order_by(Attempt.submitted_at.asc())
        .all()
    )

    if not attempts:
        return {
            "overall_average": 0.0,
            "total_attempts": 0,
            "highest_score": 0.0,
            "pass_rate": 0.0,
            "per_course": [],
            "per_test": [],
            "course_comparison": [],
            "radar_topics": [],
            "trend": [],
            "topics": [],
            "strengths": [],
            "weak_topics": [],
        }

    overall_avg = round(sum(a.score_pct for a in attempts) / len(attempts), 1)
    highest = max(a.score_pct for a in attempts)
    pass_rate = round((sum(1 for a in attempts if a.passed) / len(attempts)) * 100.0, 1)

    # Peer class averages across all users for rich comparison graphs
    all_peer_attempts = (
        db.query(Attempt)
        .options(joinedload(Attempt.exam))
        .all()
    )
    course_peer_scores: Dict[int, List[float]] = defaultdict(list)
    exam_peer_scores: Dict[int, List[float]] = defaultdict(list)
    for pa in all_peer_attempts:
        exam_peer_scores[pa.exam_id].append(pa.score_pct)
        if pa.exam:
            course_peer_scores[pa.exam.course_id].append(pa.score_pct)

    user_enrollments = {
        e.course_id: e.progress_pct
        for e in db.query(Enrollment).filter(Enrollment.user_id == current_user.id).all()
    }

    course_buckets: Dict[int, dict] = {}
    test_buckets: Dict[int, dict] = {}
    topic_stats: Dict[str, dict] = defaultdict(lambda: {"correct": 0, "total": 0})
    trend = []

    for a in attempts:
        exam = a.exam
        course = exam.course
        c_entry = course_buckets.setdefault(
            course.id,
            {
                "course_id": course.id,
                "course_title": course.title,
                "course_slug": course.slug,
                "scores": [],
                "tests_taken": set(),
            },
        )
        c_entry["scores"].append(a.score_pct)
        c_entry["tests_taken"].add(exam.id)

        t_entry = test_buckets.setdefault(
            exam.id,
            {
                "exam_id": exam.id,
                "exam_title": exam.title,
                "course_title": course.title,
                "scores": [],
                "latest_attempt_id": a.id,
                "passing_score": exam.passing_score,
            },
        )
        t_entry["scores"].append(a.score_pct)
        t_entry["latest_attempt_id"] = a.id

        trend.append(
            {
                "date": a.submitted_at.strftime("%b %d"),
                "exam_title": exam.title,
                "score": a.score_pct,
            }
        )

        for q in exam.questions:
            topic_stats[q.topic]["total"] += 1
            if a.answers.get(str(q.id)) == q.correct_index:
                topic_stats[q.topic]["correct"] += 1

    # Also fold in mid-lesson checkpoint results so "Where I Am Weak" is unified!
    lp_rows = db.query(LessonProgress).filter(LessonProgress.user_id == current_user.id).all()
    for lp in lp_rows:
        for res in (lp.checkpoint_results or {}).values():
            t_name = res.get("topic")
            if t_name:
                topic_stats[t_name]["total"] += 1
                if res.get("is_correct"):
                    topic_stats[t_name]["correct"] += 1

    per_course = []
    course_comparison = []
    for v in course_buckets.values():
        cid = v["course_id"]
        peer_list = course_peer_scores.get(cid, v["scores"])
        class_avg = round(sum(peer_list) / len(peer_list), 1) if peer_list else 0.0
        your_avg = round(sum(v["scores"]) / len(v["scores"]), 1)
        per_course.append(
            {
                "course_id": cid,
                "course_title": v["course_title"],
                "course_slug": v["course_slug"],
                "average_score": your_avg,
                "best_score": max(v["scores"]),
                "class_average": class_avg,
                "attempts": len(v["scores"]),
                "tests_taken": len(v["tests_taken"]),
            }
        )
        course_comparison.append(
            {
                "course_title": v["course_title"][:18] + ("..." if len(v["course_title"]) > 18 else ""),
                "full_title": v["course_title"],
                "your_score": your_avg,
                "class_average": class_avg,
                "completion_pct": user_enrollments.get(cid, 0.0),
            }
        )

    per_test = []
    for v in test_buckets.values():
        eid = v["exam_id"]
        peer_ex = exam_peer_scores.get(eid, v["scores"])
        ex_class_avg = round(sum(peer_ex) / len(peer_ex), 1) if peer_ex else 0.0
        per_test.append(
            {
                "exam_id": eid,
                "exam_title": v["exam_title"],
                "course_title": v["course_title"],
                "latest_score": v["scores"][-1],
                "best_score": max(v["scores"]),
                "class_average": ex_class_avg,
                "attempts": len(v["scores"]),
                "passing_score": v["passing_score"],
                "passed": max(v["scores"]) >= v["passing_score"],
                "latest_attempt_id": v["latest_attempt_id"],
            }
        )

    topics = []
    for topic, st in topic_stats.items():
        acc = round((st["correct"] / st["total"]) * 100.0, 1) if st["total"] else 0.0
        topics.append({"topic": topic, "accuracy": acc, "total": st["total"], "correct": st["correct"]})
    topics.sort(key=lambda x: x["accuracy"], reverse=True)

    radar_topics = [
        {"topic": t["topic"][:18], "full_topic": t["topic"], "accuracy": t["accuracy"], "target": 80}
        for t in topics[:8]
    ]

    strengths = [t for t in topics if t["accuracy"] >= 75.0][:5]
    weak_topics = [t for t in reversed(topics) if t["accuracy"] < 75.0][:5]

    return {
        "overall_average": overall_avg,
        "total_attempts": len(attempts),
        "highest_score": highest,
        "pass_rate": pass_rate,
        "per_course": per_course,
        "per_test": per_test,
        "course_comparison": course_comparison,
        "radar_topics": radar_topics,
        "trend": trend,
        "topics": topics,
        "strengths": strengths,
        "weak_topics": weak_topics,
    }


@router.post("/exams", status_code=status.HTTP_201_CREATED)
def create_exam(
    payload: ExamCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("instructor", "admin")),
):
    course = db.query(Course).filter(Course.id == payload.course_id).first()
    if not course:
        raise HTTPException(status_code=404, detail="Course not found.")

    exam = Exam(
        course_id=payload.course_id,
        title=payload.title.strip(),
        description=payload.description.strip(),
        duration_minutes=payload.duration_minutes,
        unlock_percentage=payload.unlock_percentage,
        passing_score=payload.passing_score,
        max_attempts=payload.max_attempts,
        is_published=payload.is_published,
    )
    db.add(exam)
    db.commit()
    db.refresh(exam)
    return {
        "id": exam.id,
        "course_id": exam.course_id,
        "title": exam.title,
        "duration_minutes": exam.duration_minutes,
        "unlock_percentage": exam.unlock_percentage,
        "passing_score": exam.passing_score,
    }


@router.post("/exams/{exam_id}/questions", status_code=status.HTTP_201_CREATED)
def add_question(
    exam_id: int,
    payload: QuestionCreate,
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("instructor", "admin")),
):
    exam = db.query(Exam).filter(Exam.id == exam_id).first()
    if not exam:
        raise HTTPException(status_code=404, detail="Exam not found.")
    if payload.correct_index >= len(payload.options):
        raise HTTPException(status_code=400, detail="correct_index must refer to a valid option.")

    q = Question(
        exam_id=exam.id,
        prompt=payload.prompt.strip(),
        options=[o.strip() for o in payload.options],
        correct_index=payload.correct_index,
        explanation=payload.explanation.strip(),
        topic=payload.topic.strip(),
        points=payload.points,
        order_index=payload.order_index,
    )
    db.add(q)
    db.commit()
    db.refresh(q)
    return {"id": q.id, "exam_id": q.exam_id, "prompt": q.prompt}


@router.get("/instructor/scores")
def get_instructor_student_scores(
    db: Session = Depends(get_db),
    _: User = Depends(require_roles("instructor", "admin")),
):
    attempts = (
        db.query(Attempt)
        .options(
            joinedload(Attempt.user),
            joinedload(Attempt.exam).joinedload(Exam.course),
        )
        .order_by(Attempt.submitted_at.desc())
        .limit(200)
        .all()
    )
    return [
        {
            "attempt_id": a.id,
            "student_name": a.user.name if a.user else "Unknown",
            "student_email": a.user.email if a.user else "",
            "college_id": a.user.college_id if a.user else "",
            "course_title": a.exam.course.title if a.exam and a.exam.course else "",
            "exam_title": a.exam.title if a.exam else "",
            "score_pct": a.score_pct,
            "passed": a.passed,
            "submitted_at": a.submitted_at,
        }
        for a in attempts
    ]
