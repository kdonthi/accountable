"""The pipeline stages: their order, usual probability of close, and which are open."""

STAGES = ("new", "qualified", "proposal", "negotiation", "won", "lost")
OPEN_STAGES = ("new", "qualified", "proposal", "negotiation")
FUNNEL_STAGES = ("new", "qualified", "proposal", "negotiation", "won")
CLOSED_STAGES = ("won", "lost")

USUAL_PROBABILITY = {
    "new": 10,
    "qualified": 25,
    "proposal": 50,
    "negotiation": 75,
    "won": 100,
    "lost": 0,
}

LABELS = {
    "new": "New",
    "qualified": "Qualified",
    "proposal": "Proposal",
    "negotiation": "Negotiation",
    "won": "Won",
    "lost": "Lost",
}


def is_open(stage: str) -> bool:
    return stage in OPEN_STAGES


def label(stage: str) -> str:
    return LABELS[stage]
