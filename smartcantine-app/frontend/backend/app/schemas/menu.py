"""app/schemas/menu.py — Pydantic I/O schemas for menus"""

from datetime import date as DateType, datetime

from pydantic import BaseModel, Field


class MenuBase(BaseModel):
    date: DateType
    secteur: int = Field(..., ge=1, le=3)
    code_plat: str = Field(..., max_length=20)
    nom_plat: str = Field(..., max_length=255)
    entree: str | None = Field(None, max_length=255)
    dessert: str | None = Field(None, max_length=255)
    is_ferie: bool = False
    is_vacances: bool = False


class MenuCreate(MenuBase):
    pass


class MenuUpdate(BaseModel):
    code_plat: str | None = Field(None, max_length=20)
    nom_plat: str | None = Field(None, max_length=255)
    entree: str | None = Field(None, max_length=255)
    dessert: str | None = Field(None, max_length=255)
    is_ferie: bool | None = None
    is_vacances: bool | None = None


class MenuRead(MenuBase):
    ulid: str
    predicted_participation: float | None
    predicted_waste: float | None
    predicted_at: datetime | None
    predicted_error: str | None
    created_at: datetime
    updated_at: datetime

    model_config = {"from_attributes": True}


class MenuListResponse(BaseModel):
    items: list[MenuRead]
    total: int
