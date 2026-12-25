from fastapi import APIRouter

from app.schemas.conformal import ConformalRequest, ConformalResponse
from app.schemas.football import BenchmarkRequest, BenchmarkResponse
from app.schemas.powerlifting import LifterRequest, LifterResponse, ProfileMapResponse
from app.services.conformal import evaluate_conformal
from app.services.football import evaluate_benchmark
from app.services.powerlifting import classify_lifter, profile_map

router = APIRouter(tags=["projects"])


@router.post("/conformal/intervals", response_model=ConformalResponse)
def post_conformal_intervals(payload: ConformalRequest) -> ConformalResponse:
    return evaluate_conformal(payload)


@router.post("/football/benchmark", response_model=BenchmarkResponse)
def post_football_benchmark(payload: BenchmarkRequest) -> BenchmarkResponse:
    return evaluate_benchmark(payload)


@router.post("/powerlifting/profile", response_model=LifterResponse)
def post_powerlifting_profile(payload: LifterRequest) -> LifterResponse:
    return classify_lifter(payload)


@router.get("/powerlifting/map", response_model=ProfileMapResponse)
def get_powerlifting_map() -> ProfileMapResponse:
    return profile_map()
