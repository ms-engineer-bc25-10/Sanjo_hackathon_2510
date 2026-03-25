from fastapi import APIRouter, HTTPException

from app.schemas.schemas import AdviceRequest, AdviceResponse
from app.services.gemini import get_advice

router = APIRouter()


# ----------------------
# POST /records/advice AIの感想アドバイス
# ----------------------
@router.post("/records/advice", response_model=AdviceResponse)
def create_advice(body: AdviceRequest):
    try:
        advice = get_advice(
            activity_name=body.activity_name,
            location=body.location,
            reflection=body.reflection,
            skills=body.skills,
            tags=body.tags,
            location_detail=body.location_detail,
        )
    except Exception:
        raise HTTPException(status_code=500, detail="AIアドバイスの取得に失敗しました")

    return AdviceResponse(advice=advice)
