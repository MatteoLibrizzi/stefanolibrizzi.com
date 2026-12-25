from typing import Literal

from pydantic import BaseModel, Field

Profile = Literal["squat", "bench", "deadlift"]


class LifterRequest(BaseModel):
    sex: Literal["M", "F"] = "M"
    bodyweight_kg: float = Field(default=83.0, ge=40.0, le=250.0)
    squat_kg: float = Field(default=200.0, ge=20.0, le=600.0)
    bench_kg: float = Field(default=130.0, ge=20.0, le=400.0)
    deadlift_kg: float = Field(default=240.0, ge=20.0, le=600.0)


class LiftShares(BaseModel):
    squat: float
    bench: float
    deadlift: float


class ProfileDistance(BaseModel):
    profile: Profile
    distance: float


class LifterResponse(BaseModel):
    total_kg: float
    shares: LiftShares
    profile: Profile
    distances: list[ProfileDistance]
    goodlift_points: float
    percentile_same_sex: float


class ProfileSummary(BaseModel):
    profile: Profile
    athletes: int
    shares: LiftShares
    male_share: float
    mean_goodlift: float
    mean_goodlift_men: float
    mean_goodlift_women: float


class DensityCell(BaseModel):
    bench: int
    deadlift: int
    profile: Profile
    athletes: int


class ProfileMapResponse(BaseModel):
    athletes: int
    median_shares: LiftShares
    profiles: list[ProfileSummary]
    cells: list[DensityCell]
