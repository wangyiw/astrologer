from fastapi import APIRouter, HTTPException
from fastapi.responses import StreamingResponse
from sqlalchemy.orm import Session

from app.db.base import get_db, init_db
from app.models.request.divination import CastDivinationRequest
from app.core.response import ok
from app.service.divination import cast_hexagram, get_interpretation_rules, process_lines
from app.service.analysis import analyze_divination_stream
from app.core.hexagram_data import HEXAGRAMS

router = APIRouter(tags=["divination"])


@router.post("/divination/coin")
async def coin_divination(body: dict = {}):
    """Coin divination: accept user-tossed lines, return hexagram + optional AI stream."""
    from app.service.divination import process_lines, get_interpretation_rules

    lines = body.get("lines", [])
    question = body.get("question", "")

    if len(lines) != 6 or not all(v in (6, 7, 8, 9) for v in lines):
        from app.core.response import fail
        return fail(message="需要6个有效的爻值 (6/7/8/9)")

    result = process_lines(lines)
    rules = get_interpretation_rules(result.lines)

    data = {
        "lines": result.lines,
        "original_hexagram_id": result.original_hexagram_id,
        "original_hexagram_name": result.original_hexagram_name,
        "original_hexagram_symbol": result.original_hexagram_symbol,
        "original_hexagram_guaci": result.original_hexagram_guaci,
        "changed_hexagram_id": result.changed_hexagram_id,
        "changed_hexagram_name": result.changed_hexagram_name,
        "changed_hexagram_symbol": result.changed_hexagram_symbol,
        "changed_hexagram_guaci": result.changed_hexagram_guaci,
        "changing_lines": result.changing_lines,
        "changing_lines_detail": result.changing_lines_detail,
        "interpretation_rule": rules["rule"],
        "changing_count": rules["changing_count"],
    }

    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = DivinationRecord(
            question=question or "",
            lines=result.lines,
            original_hexagram_id=result.original_hexagram_id,
            original_hexagram_name=result.original_hexagram_name,
            changed_hexagram_id=result.changed_hexagram_id,
            changed_hexagram_name=result.changed_hexagram_name,
            changing_lines=result.changing_lines,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        data["id"] = record.id
        data["created_at"] = record.created_at.isoformat() if record.created_at else None
    finally:
        db.close()

    return ok(data=data)


@router.post("/divination/coin/stream")
async def coin_divination_stream(body: dict = {}):
    """Coin divination with SSE AI analysis stream."""
    from app.service.divination import process_lines, get_interpretation_rules

    lines = body.get("lines", [])
    question = body.get("question", "")

    if len(lines) != 6 or not all(v in (6, 7, 8, 9) for v in lines):
        from app.core.response import fail
        return fail(message="需要6个有效的爻值 (6/7/8/9)")

    result = process_lines(lines)
    rules = get_interpretation_rules(result.lines)

    record_id = None
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = DivinationRecord(
            question=question or "",
            lines=result.lines,
            original_hexagram_id=result.original_hexagram_id,
            original_hexagram_name=result.original_hexagram_name,
            changed_hexagram_id=result.changed_hexagram_id,
            changed_hexagram_name=result.changed_hexagram_name,
            changing_lines=result.changing_lines,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        record_id = record.id
    finally:
        db.close()

    async def event_stream():
        import json
        hexagram_data = {
            "id": record_id,
            "lines": result.lines,
            "original_hexagram_name": result.original_hexagram_name,
            "original_hexagram_symbol": result.original_hexagram_symbol,
            "original_hexagram_guaci": result.original_hexagram_guaci,
            "changed_hexagram_name": result.changed_hexagram_name,
            "changed_hexagram_symbol": result.changed_hexagram_symbol,
            "changed_hexagram_guaci": result.changed_hexagram_guaci,
            "changing_lines": result.changing_lines,
            "changing_lines_detail": result.changing_lines_detail,
            "interpretation_rule": rules["rule"],
        }
        yield f"data: {json.dumps({'type': 'hexagram', 'data': hexagram_data}, ensure_ascii=False)}\n\n"

        # Stream AI analysis and accumulate full text
        analysis_parts: list[str] = []
        try:
            async for chunk in analyze_divination_stream(result, question):
                yield f"data: {json.dumps(chunk, ensure_ascii=False)}\n\n"
                if chunk.get("type") == "content" and chunk.get("content"):
                    analysis_parts.append(chunk["content"])
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)}, ensure_ascii=False)}\n\n"

        # Save accumulated analysis to DB
        full_analysis = "".join(analysis_parts).strip()
        if full_analysis and record_id:
            try:
                db2 = next(get_db())
                from app.models.entity.divination import DivinationRecord
                rec = db2.query(DivinationRecord).filter(DivinationRecord.id == record_id).first()
                if rec:
                    rec.ai_analysis = full_analysis
                    db2.commit()
            finally:
                db2.close()

        yield f"data: {json.dumps({'type': 'done', 'content': ''})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.post("/divination/cast")
async def cast(body: CastDivinationRequest = CastDivinationRequest()):
    result = cast_hexagram(verbose=False)
    rules = get_interpretation_rules(result.lines)

    # Build response data
    data = {
        "lines": result.lines,
        "original_hexagram_id": result.original_hexagram_id,
        "original_hexagram_name": result.original_hexagram_name,
        "original_hexagram_symbol": result.original_hexagram_symbol,
        "original_hexagram_guaci": result.original_hexagram_guaci,
        "changed_hexagram_id": result.changed_hexagram_id,
        "changed_hexagram_name": result.changed_hexagram_name,
        "changed_hexagram_symbol": result.changed_hexagram_symbol,
        "changed_hexagram_guaci": result.changed_hexagram_guaci,
        "changing_lines": result.changing_lines,
        "changing_lines_detail": result.changing_lines_detail,
        "interpretation_rule": rules["rule"],
        "changing_count": rules["changing_count"],
    }

    # Save to database
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = DivinationRecord(
            question=body.question or "",
            lines=result.lines,
            original_hexagram_id=result.original_hexagram_id,
            original_hexagram_name=result.original_hexagram_name,
            changed_hexagram_id=result.changed_hexagram_id,
            changed_hexagram_name=result.changed_hexagram_name,
            changing_lines=result.changing_lines,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        data["id"] = record.id
        data["created_at"] = record.created_at.isoformat() if record.created_at else None
    finally:
        db.close()

    return ok(data=data)


@router.post("/divination/cast/stream")
async def cast_stream(body: CastDivinationRequest = CastDivinationRequest()):
    result = cast_hexagram(verbose=False)
    rules = get_interpretation_rules(result.lines)

    # Save to database
    record_id = None
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = DivinationRecord(
            question=body.question or "",
            lines=result.lines,
            original_hexagram_id=result.original_hexagram_id,
            original_hexagram_name=result.original_hexagram_name,
            changed_hexagram_id=result.changed_hexagram_id,
            changed_hexagram_name=result.changed_hexagram_name,
            changing_lines=result.changing_lines,
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        record_id = record.id
    finally:
        db.close()

    async def event_stream():
        import json

        # Send hexagram info
        hexagram_data = {
            "id": record_id,
            "lines": result.lines,
            "original_hexagram_name": result.original_hexagram_name,
            "original_hexagram_symbol": result.original_hexagram_symbol,
            "original_hexagram_guaci": result.original_hexagram_guaci,
            "changed_hexagram_name": result.changed_hexagram_name,
            "changed_hexagram_symbol": result.changed_hexagram_symbol,
            "changed_hexagram_guaci": result.changed_hexagram_guaci,
            "changing_lines": result.changing_lines,
            "changing_lines_detail": result.changing_lines_detail,
            "interpretation_rule": rules["rule"],
        }
        yield f"data: {json.dumps({'type': 'hexagram', 'data': hexagram_data}, ensure_ascii=False)}\n\n"

        # Stream AI analysis and accumulate
        analysis_parts: list[str] = []
        try:
            async for chunk in analyze_divination_stream(result, question):
                yield f"data: {json.dumps(chunk, ensure_ascii=False)}\n\n"
                if chunk.get("type") == "content" and chunk.get("content"):
                    analysis_parts.append(chunk["content"])
        except Exception as e:
            yield f"data: {json.dumps({'type': 'error', 'content': str(e)}, ensure_ascii=False)}\n\n"

        full_analysis = "".join(analysis_parts).strip()
        if full_analysis and record_id:
            try:
                db2 = next(get_db())
                from app.models.entity.divination import DivinationRecord
                rec = db2.query(DivinationRecord).filter(DivinationRecord.id == record_id).first()
                if rec:
                    rec.ai_analysis = full_analysis
                    db2.commit()
            finally:
                db2.close()

        yield f"data: {json.dumps({'type': 'done', 'content': ''})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")


@router.get("/divination/history")
async def get_history(page: int = 1, page_size: int = 20):
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        total = db.query(DivinationRecord).count()
        records = (
            db.query(DivinationRecord)
            .order_by(DivinationRecord.created_at.desc())
            .offset((page - 1) * page_size)
            .limit(page_size)
            .all()
        )

        items = []
        for r in records:
            items.append({
                "id": r.id,
                "question": r.question,
                "original_hexagram_name": r.original_hexagram_name,
                "original_hexagram_symbol": HEXAGRAMS[r.original_hexagram_id]["symbol"],
                "changing_lines": r.changing_lines or [],
                "created_at": r.created_at.isoformat() if r.created_at else None,
            })

        return ok(data={"items": items, "total": total, "page": page, "page_size": page_size})
    finally:
        db.close()


@router.delete("/divination/history/clear")
async def clear_history():
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        count = db.query(DivinationRecord).count()
        db.query(DivinationRecord).delete()
        db.commit()
        return ok(data={"deleted": count})
    finally:
        db.close()


@router.get("/divination/{record_id}")
async def get_divination(record_id: str):
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = db.query(DivinationRecord).filter(DivinationRecord.id == record_id).first()
        if not record:
            raise HTTPException(status_code=404, detail="Record not found")

        original = HEXAGRAMS[record.original_hexagram_id]
        data = {
            "id": record.id,
            "question": record.question,
            "lines": record.lines,
            "original_hexagram_id": record.original_hexagram_id,
            "original_hexagram_name": record.original_hexagram_name,
            "original_hexagram_symbol": original["symbol"],
            "original_hexagram_guaci": original["guaci"],
            "changed_hexagram_id": record.changed_hexagram_id,
            "changed_hexagram_name": record.changed_hexagram_name,
            "changing_lines": record.changing_lines or [],
            "changing_count": len(record.changing_lines or []),
            "ai_analysis": record.ai_analysis,
            "created_at": record.created_at.isoformat() if record.created_at else None,
        }
        if record.changed_hexagram_id:
            changed = HEXAGRAMS[record.changed_hexagram_id]
            data["changed_hexagram_symbol"] = changed["symbol"]
            data["changed_hexagram_guaci"] = changed["guaci"]

        return ok(data=data)
    finally:
        db.close()


@router.delete("/divination/{record_id}")
async def delete_divination(record_id: str):
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        record = db.query(DivinationRecord).filter(DivinationRecord.id == record_id).first()
        if not record:
            raise HTTPException(status_code=404, detail="Record not found")
        db.delete(record)
        db.commit()
        return ok(data={"deleted": record_id})
    finally:
        db.close()


@router.post("/divination/{record_id}/analyze")
async def reanalyze(record_id: str):
    try:
        db = next(get_db())
        from app.models.entity.divination import DivinationRecord
        from app.service.divination import CastResult

        record = db.query(DivinationRecord).filter(DivinationRecord.id == record_id).first()
        if not record:
            db.close()
            raise HTTPException(status_code=404, detail="Record not found")
        db.close()

        result = CastResult(
            lines=record.lines,
            original_hexagram_id=record.original_hexagram_id,
            original_hexagram_name=record.original_hexagram_name,
            original_hexagram_symbol=HEXAGRAMS[record.original_hexagram_id]["symbol"],
            original_hexagram_guaci=HEXAGRAMS[record.original_hexagram_id]["guaci"],
        )
        if record.changed_hexagram_id:
            result.changed_hexagram_id = record.changed_hexagram_id
            result.changed_hexagram_name = record.changed_hexagram_name
            result.changed_hexagram_symbol = HEXAGRAMS[record.changed_hexagram_id]["symbol"]
            result.changed_hexagram_guaci = HEXAGRAMS[record.changed_hexagram_id]["guaci"]
        result.changing_lines = record.changing_lines or []

    except HTTPException:
        raise
    finally:
        if 'db' in locals() and db:
            db.close()

    async def event_stream():
        import json
        async for chunk in analyze_divination_stream(result, record.question):
            yield f"data: {json.dumps(chunk, ensure_ascii=False)}\n\n"
        yield f"data: {json.dumps({'type': 'done', 'content': ''})}\n\n"

    return StreamingResponse(event_stream(), media_type="text/event-stream")
