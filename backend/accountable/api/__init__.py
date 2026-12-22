"""The FastAPI app: routes under /api, and errors turned into clear JSON messages."""

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.middleware.trustedhost import TrustedHostMiddleware

from .. import config
from ..errors import DomainError

FIELD_NAMES = {
    "name": "Name",
    "first_name": "First name",
    "organization_id": "Organization",
    "contact_id": "Main contact",
    "value_cents": "Value",
    "close_date": "Close date",
    "description": "Description",
    "probability": "Probability",
    "email": "Email",
    "website": "Website",
    "type": "Type",
    "stage": "Stage",
}


def _friendly(error: dict) -> tuple[str, str]:
    field = str(error["loc"][-1]) if error.get("loc") else "body"
    label = FIELD_NAMES.get(field, field.replace("_", " ").capitalize())
    kind = error.get("type", "")
    message = error.get("msg", "This value isn't valid.")
    if kind == "missing":
        message = f"{label} is required."
    elif kind == "value_error":
        message = message.removeprefix("Value error, ")
    elif kind in ("int_parsing", "int_type", "float_parsing"):
        message = f"{label} must be a number."
    elif kind in ("greater_than_equal",):
        message = f"{label} can't be negative." if field == "value_cents" else f"{label} is too small."
    elif kind in ("less_than_equal",):
        message = f"{label} can't be more than {error.get('ctx', {}).get('le')}."
    elif kind.startswith("date"):
        message = f"{label} must be a date."
    elif kind == "literal_error":
        message = f"Choose a {label.lower()} from the list."
    elif kind == "string_too_long":
        message = f"{label} is too long."
    elif kind == "extra_forbidden":
        message = f"{label} isn't a field here."
    return field, message


# Requests must be addressed to this computer. Refusing other host names stops a website
# from reaching the API through DNS rebinding. "testserver" is the name the tests use.
ALLOWED_HOSTS = ["localhost", "127.0.0.1", "testserver"]


def build_app(lifespan=None) -> FastAPI:
    app = FastAPI(title="Accountable", lifespan=lifespan)
    app.add_middleware(TrustedHostMiddleware, allowed_hosts=ALLOWED_HOSTS)

    @app.exception_handler(DomainError)
    async def _domain_error(_request: Request, exc: DomainError):
        return JSONResponse({"message": exc.message, **exc.details}, status_code=exc.status)

    @app.exception_handler(RequestValidationError)
    async def _validation_error(_request: Request, exc: RequestValidationError):
        errors: dict[str, str] = {}
        for error in exc.errors():
            field, message = _friendly(error)
            errors.setdefault(field, message)
        return JSONResponse({"message": "Some fields need attention.", "errors": errors}, status_code=422)

    from . import activities, contacts, dashboard, deals, delete_preview, organizations, pipeline

    @app.get("/api/health")
    def health():
        return {"ok": True, "today": config.today().isoformat()}

    for module in (organizations, contacts, deals, activities, pipeline, dashboard, delete_preview):
        app.include_router(module.router, prefix="/api")

    if config.test_mode():
        from . import test_support

        app.include_router(test_support.router, prefix="/api")

    return app
