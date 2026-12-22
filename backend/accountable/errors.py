"""Errors the business rules raise. The API turns each into an HTTP status."""


class DomainError(Exception):
    status = 400

    def __init__(self, message: str, **details):
        super().__init__(message)
        self.message = message
        self.details = details


class NotFound(DomainError):
    status = 404


class Conflict(DomainError):
    """The action breaks a rule, for example deleting a contact who is on a deal."""

    status = 409


class FieldErrors(DomainError):
    """One message per field, like a validation error."""

    status = 422

    def __init__(self, errors: dict[str, str]):
        super().__init__("Some fields need attention.", errors=errors)
        self.errors = errors
