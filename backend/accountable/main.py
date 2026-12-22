"""Entry point for uvicorn: `uvicorn accountable.main:app --app-dir backend`."""

from contextlib import asynccontextmanager

from fastapi import FastAPI

from .api import build_app
from .reset import load_sample_data_if_new


@asynccontextmanager
async def lifespan(_app: FastAPI):
    load_sample_data_if_new()
    yield


app = build_app(lifespan=lifespan)
