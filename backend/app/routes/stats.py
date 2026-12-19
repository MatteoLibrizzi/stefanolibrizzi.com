from fastapi import APIRouter

from app.schemas.stats import (
    BayesianABRequest,
    BayesianABResponse,
    BootstrapRequest,
    BootstrapResponse,
)
from app.services.inference import evaluate_bayesian_ab, evaluate_bootstrap

router = APIRouter(prefix="/stats", tags=["statistics"])


@router.post("/bayesian-ab", response_model=BayesianABResponse)
def post_bayesian_ab(payload: BayesianABRequest) -> BayesianABResponse:
    return evaluate_bayesian_ab(payload)


@router.post("/bootstrap", response_model=BootstrapResponse)
def post_bootstrap(payload: BootstrapRequest) -> BootstrapResponse:
    return evaluate_bootstrap(payload)
