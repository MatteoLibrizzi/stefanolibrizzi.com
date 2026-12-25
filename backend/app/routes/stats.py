from fastapi import APIRouter

from app.schemas.stats import BootstrapRequest, BootstrapResponse
from app.services.inference import evaluate_bootstrap

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.post("/bootstrap", response_model=BootstrapResponse)
def post_bootstrap(payload: BootstrapRequest) -> BootstrapResponse:
    return evaluate_bootstrap(payload)
