from typing import List

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session, joinedload

from app.database import get_db
from app.deps import get_current_user, require_admin
from app.models import Class, Exam, ExamQuestion, Subject, User, UserRole
from app.schemas import ExamListOut
from app.schemas import SubjectCreate, SubjectDetailOut, SubjectExamsByClass, SubjectOut, SubjectUpdate

router = APIRouter(prefix="/subjects", tags=["subjects"])


@router.get("", response_model=List[SubjectOut])
def list_subjects(
    db: Session = Depends(get_db), current_user: User = Depends(get_current_user)
):
    return (
        db.query(Subject)
        .filter(Subject.institution_id == current_user.institution_id)
        .all()
    )


@router.post("", response_model=SubjectOut, status_code=201)
def create_subject(
    payload: SubjectCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    existing = (
        db.query(Subject)
        .filter(
            Subject.name == payload.name,
            Subject.institution_id == current_user.institution_id,
        )
        .first()
    )
    if existing:
        raise HTTPException(400, "Matéria já cadastrada")
    subj = Subject(name=payload.name, institution_id=current_user.institution_id)
    db.add(subj)
    db.commit()
    db.refresh(subj)
    return subj


@router.get("/{subject_id}", response_model=SubjectDetailOut)
def get_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    subj = db.get(Subject, subject_id)
    if not subj or subj.institution_id != current_user.institution_id:
        raise HTTPException(404, "Matéria não encontrada")

    if current_user.role == UserRole.PROFESSOR:
        from sqlalchemy import func

        # Provas do professor nesta matéria
        exams = (
            db.query(Exam)
            .filter(Exam.subject_id == subject_id, Exam.professor_id == current_user.id)
            .options(joinedload(Exam.class_), joinedload(Exam.subject), joinedload(Exam.professor))
            .order_by(Exam.created_at.desc())
            .all()
        )

        # Contagem de questões por prova
        q_counts = dict(
            db.query(ExamQuestion.exam_id, func.count(ExamQuestion.id))
            .filter(ExamQuestion.exam_id.in_([e.id for e in exams]))
            .group_by(ExamQuestion.exam_id)
            .all()
        ) if exams else {}

        # Agrupar por turma
        classes_map = {}
        for e in exams:
            c = e.class_
            if c.id not in classes_map:
                classes_map[c.id] = {
                    "class_id": c.id,
                    "class_name": c.name,
                    "class_year": c.year,
                    "exams": [],
                }
            item = ExamListOut.model_validate(e)
            item.question_count = q_counts.get(e.id, 0)
            classes_map[c.id]["exams"].append(item.model_dump(mode="json"))

        exams_by_class = list(classes_map.values())

        return SubjectDetailOut(
            id=subj.id,
            name=subj.name,
            institution_id=subj.institution_id,
            exams_by_class=exams_by_class,
        )

    return subj


@router.put("/{subject_id}", response_model=SubjectOut)
def update_subject(
    subject_id: int,
    payload: SubjectUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    subj = db.get(Subject, subject_id)
    if not subj or subj.institution_id != current_user.institution_id:
        raise HTTPException(404, "Matéria não encontrada")
    for field, value in payload.model_dump(exclude_none=True).items():
        setattr(subj, field, value)
    db.commit()
    db.refresh(subj)
    return subj


@router.delete("/{subject_id}", status_code=204)
def delete_subject(
    subject_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    subj = db.get(Subject, subject_id)
    if not subj or subj.institution_id != current_user.institution_id:
        raise HTTPException(404, "Matéria não encontrada")
    db.delete(subj)
    db.commit()
