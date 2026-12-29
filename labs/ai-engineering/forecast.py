"""Small, inspectable serving contract. No training dependencies on this path."""
from typing import Literal
from pydantic import BaseModel, ConfigDict, Field


class Record(BaseModel):
    model_config = ConfigDict(extra="forbid", strict=True, frozen=True, allow_inf_nan=False)


class Trip(Record):
    queue: int = Field(ge=0, le=6)
    km: float = Field(gt=0, le=5)


class Artifact(Record):
    features: Literal["queue_orders,km/v1"]
    revision: str = Field(pattern=r"^eta-[0-9]+$")
    intercept: float = Field(ge=0, le=60)
    per_order: float = Field(ge=0, le=15)
    per_km: float = Field(ge=0, le=20)

    def predict(self, trip: Trip) -> float:
        return round(self.intercept + trip.queue * self.per_order + trip.km * self.per_km, 2)
