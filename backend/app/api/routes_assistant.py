from typing import Literal
from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, Field

from app.core.security import AuthenticatedUser, get_current_user
from app.services.assistant_service import (
    assistant_rate_limiter,
    build_user_financial_context,
    detect_reply_language,
    llm_provider,
)

router = APIRouter(prefix="/api/assistant", tags=["assistant"])


class AssistantAskRequest(BaseModel):
    question: str = Field(min_length=1, max_length=500)
    language: Literal["auto", "en", "hi", "hinglish"] = "auto"


@router.post("/ask")
async def ask_assistant(
    payload: AssistantAskRequest,
    current_user: AuthenticatedUser = Depends(get_current_user),
):
    if not assistant_rate_limiter.allow(current_user.user_id):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Rate limit exceeded. Please wait a minute before asking again.",
        )

    context = build_user_financial_context(current_user.user_id)
    lang = (
        detect_reply_language(payload.question)
        if payload.language == "auto"
        else payload.language
    )
    answer = await llm_provider.generate_reply(payload.question, context, lang)
    return {
        "answer": answer,
        "language": lang,
        "context_summary": context,
    }
