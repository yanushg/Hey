import uuid
from sqlalchemy.orm import Session

from app.models.values import Value
from app.models.preferences import PreferenceQuestion, PreferenceOption
from app.core.config import settings
from app.core.db import init_db
import app.core.db as dbmod


init_db(settings.DATABASE_URL)



init_db(settings.DATABASE_URL)





# ---- Values catalog (user picks top 5) ----
VALUES = [
    ("kindness", "Kindness"),
    ("family_minded", "Family-minded"),
    ("healthy_lifestyle", "Healthy lifestyle"),
    ("emotional_openness", "Emotional openness"),
    ("ambition_growth", "Ambition & growth"),
    ("honesty", "Honesty"),
    ("humor", "Humor"),
    ("loyalty", "Loyalty"),
    ("independence", "Independence"),
    ("curiosity", "Curiosity"),
    ("stability", "Stability & calm"),
    ("adventure", "Adventure"),
    ("communication", "Communication"),
]

# ---- Preference questions catalog ----
QUESTIONS = [
    # RANGE
    {
        "key": "age_range",
        "label": "Age range",
        "description": "Who do you want to see?",
        "answer_type": "range",
        "is_required": True,
        "sort_order": 10,
        "options": [],
    },
    # NUMBER
    {
        "key": "distance_km",
        "label": "Distance (km)",
        "description": "Max distance for venues/people (later used with location).",
        "answer_type": "number",
        "is_required": True,
        "sort_order": 15,
        "options": [],
    },
    # SINGLE
    {
        "key": "relationship_intent",
        "label": "What are you looking for?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 20,
        "options": [
            ("serious", "Serious relationship"),
            ("dating", "Dating"),
            ("open", "Open / not sure"),
        ],
    },
    {
        "key": "kids",
        "label": "Kids",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 30,
        "options": [
            ("want", "Want kids"),
            ("have", "Have kids"),
            ("no", "Don’t want"),
            ("open", "Open to it"),
        ],
    },
    {
        "key": "smoking",
        "label": "Smoking",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 40,
        "options": [
            ("no", "No"),
            ("sometimes", "Sometimes"),
            ("yes", "Yes"),
        ],
    },
    {
        "key": "drinking",
        "label": "Drinking",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 50,
        "options": [
            ("never", "Never"),
            ("social", "Socially"),
            ("often", "Often"),
        ],
    },
    {
        "key": "activity_level",
        "label": "Activity level",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 60,
        "options": [
            ("low", "Low"),
            ("medium", "Medium"),
            ("high", "High"),
        ],
    },
    {
        "key": "weekend_vibe",
        "label": "Weekend vibe",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 70,
        "options": [
            ("calm", "Calm / home"),
            ("social", "Social / friends"),
            ("outdoors", "Outdoors / trips"),
            ("mixed", "Mixed"),
        ],
    },
    {
        "key": "strictness",
        "label": "Dealbreakers strictness",
        "description": "How strongly should we filter?",
        "answer_type": "single",
        "is_required": True,
        "sort_order": 80,
        "options": [
            ("strict", "Strict (filter hard)"),
            ("balanced", "Balanced"),
            ("open", "Open"),
        ],
    },
    # MULTI example
    {
        "key": "love_languages",
        "label": "Love languages (pick up to 2)",
        "description": None,
        "answer_type": "multi",
        "is_required": False,
        "sort_order": 90,
        "options": [
            ("quality_time", "Quality time"),
            ("words", "Words of affirmation"),
            ("acts", "Acts of service"),
            ("gifts", "Gifts"),
            ("touch", "Physical touch"),
        ],
    },
]
# ---- V1 Wizard Questions (single-choice, original) ----
V1_WIZARD = [
    # energy_pace
    {
        "key": "start_feeling",
        "group": "energy_pace",
        "label": "When something good starts, you usually feel…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1000,
        "options": [
            ("calm", "Calm and grounded"),
            ("excited_steady", "Excited but steady"),
            ("fast", "Very excited, fast"),
            ("cautious", "Cautious until proven"),
        ],
    },
    {
        "key": "early_comfort",
        "group": "energy_pace",
        "label": "In the beginning, you’re more comfortable with…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1010,
        "options": [
            ("consistency", "Consistency"),
            ("spontaneity", "Spontaneity"),
            ("mix", "A mix of both"),
            ("adapt", "I adapt to the person"),
        ],
    },
    {
        "key": "drains_you",
        "group": "energy_pace",
        "label": "What drains you faster in dating?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1020,
        "options": [
            ("talk_no_action", "Too much talking, no action"),
            ("expectations_early", "Too many expectations early"),
            ("distance", "Emotional distance"),
            ("uncertainty", "Uncertainty"),
        ],
    },
    {
        "key": "pace_preference",
        "group": "energy_pace",
        "label": "Your ideal pace feels like…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1030,
        "options": [
            ("slow_intentional", "Slow and intentional"),
            ("natural", "Natural, no labels rush"),
            ("fast_if_clicks", "Fast if it clicks"),
            ("no_plan", "I don’t plan pace"),
        ],
    },

    # emotional_style
    {
        "key": "bother_instinct",
        "group": "emotional_style",
        "label": "When something bothers you, your instinct is to…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1100,
        "options": [
            ("say_quickly", "Say it fairly quickly"),
            ("think_then_talk", "Think first, then talk"),
            ("let_pass", "Let it pass if it’s small"),
            ("depends", "Depends on the situation"),
        ],
    },
    {
        "key": "closest_when",
        "group": "emotional_style",
        "label": "You feel closest to someone when there is…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1110,
        "options": [
            ("openness", "Emotional openness"),
            ("experiences", "Shared experiences"),
            ("physical", "Physical closeness"),
            ("humor", "Humor and lightness"),
        ],
    },
    {
        "key": "conversation_appreciate",
        "group": "emotional_style",
        "label": "In conversations, you appreciate people who are…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1120,
        "options": [
            ("direct", "Direct"),
            ("gentle", "Gentle"),
            ("curious", "Curious"),
            ("playful", "Playful"),
        ],
    },
    {
        "key": "pull_back_trigger",
        "group": "emotional_style",
        "label": "What makes you pull back?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1130,
        "options": [
            ("pressure", "Pressure"),
            ("mixed_signals", "Mixed signals"),
            ("intensity", "Emotional intensity"),
            ("taken_for_granted", "Feeling taken for granted"),
        ],
    },

    # lifestyle_rhythm
    {
        "key": "free_time",
        "group": "lifestyle_rhythm",
        "label": "Your free time usually leans toward…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1200,
        "options": [
            ("quiet", "Quiet & recharge"),
            ("social", "Social & active"),
            ("structured", "Structured & productive"),
            ("spontaneous", "Spontaneous & unplanned"),
        ],
    },
    {
        "key": "routine_relation",
        "group": "lifestyle_rhythm",
        "label": "Your relationship with routine is…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1210,
        "options": [
            ("need_it", "I need it"),
            ("some", "I like some structure"),
            ("resist", "I resist it"),
            ("changes", "It changes"),
        ],
    },
    {
        "key": "relationship_feels_like_you",
        "group": "lifestyle_rhythm",
        "label": "What feels most “you” in a relationship?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1220,
        "options": [
            ("stability", "Stability"),
            ("growth", "Growth"),
            ("fun", "Fun"),
            ("support", "Support"),
        ],
    },
    {
        "key": "shared_lifestyle_importance",
        "group": "lifestyle_rhythm",
        "label": "How important is shared lifestyle?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1230,
        "options": [
            ("very", "Very"),
            ("somewhat", "Somewhat"),
            ("not_important", "Not that important"),
            ("dont_know", "I don’t know yet"),
        ],
    },

    # values_depth
    {
        "key": "missing_is_hard",
        "group": "values_depth",
        "label": "If one of these was missing, it would be hard for you:",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1300,
        "options": [
            ("kindness", "Kindness"),
            ("reliability", "Reliability"),
            ("ambition", "Ambition"),
            ("emotional_availability", "Emotional availability"),
            ("family_orientation", "Family orientation"),
        ],
    },
    {
        "key": "long_run_feels",
        "group": "values_depth",
        "label": "In the long run, you’re drawn to relationships that feel…",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1310,
        "options": [
            ("safe", "Safe"),
            ("alive", "Alive"),
            ("deep", "Deep"),
            ("balanced", "Balanced"),
        ],
    },
    {
        "key": "what_you_want_more_of",
        "group": "values_depth",
        "label": "What do you want more of in a relationship?",
        "description": None,
        "answer_type": "single",
        "is_required": True,
        "sort_order": 1320,
        "options": [
            ("calm", "Calm"),
            ("adventure", "Adventure"),
            ("support", "Support"),
            ("growth", "Growth"),
            ("fun", "Fun"),
        ],
    },
]

# Then combine:
QUESTIONS = QUESTIONS + V1_WIZARD


def upsert_values(db: Session) -> None:
    for slug, label in VALUES:
        exists = db.query(Value).filter(Value.slug == slug).first()
        if not exists:
            db.add(Value(id=uuid.uuid4(), slug=slug, label=label, description=None, is_active=True))

def upsert_questions(db: Session) -> None:
    for q in QUESTIONS:
        existing = db.query(PreferenceQuestion).filter(PreferenceQuestion.key == q["key"]).first()

        if existing:
            # ✅ Update fields (so you can iterate copy/order safely)
            existing.label = q["label"]
            existing.description = q.get("description")
            existing.answer_type = q["answer_type"]
            existing.is_required = q["is_required"]
            existing.is_active = True
            existing.sort_order = q["sort_order"]

            # ✅ If you added `group` column, keep it updated.
            # (Safe even if you didn’t yet; remove if your model doesn't have group.)
            if hasattr(existing, "group"):
                existing.group = q.get("group", getattr(existing, "group", "other"))

            # ✅ Upsert options (add missing + update label/order for existing ones)
            if q["answer_type"] in ("single", "multi"):
                existing_opts_by_value = {o.value: o for o in existing.options}

                for idx, (val, lab) in enumerate(q.get("options", []), start=1):
                    opt = existing_opts_by_value.get(val)
                    if not opt:
                        db.add(
                            PreferenceOption(
                                id=uuid.uuid4(),
                                question_id=existing.id,
                                value=val,
                                label=lab,
                                sort_order=idx,
                            )
                        )
                    else:
                        opt.label = lab
                        opt.sort_order = idx

            continue

        # ---- Insert new question ----
        qq = PreferenceQuestion(
            id=uuid.uuid4(),
            key=q["key"],
            label=q["label"],
            description=q.get("description"),
            answer_type=q["answer_type"],
            is_required=q["is_required"],
            is_active=True,
            sort_order=q["sort_order"],
        )

        # group for V1 wizard (if your model has it)
        if hasattr(qq, "group"):
            qq.group = q.get("group", "other")

        db.add(qq)
        db.flush()

        if q["answer_type"] in ("single", "multi"):
            for idx, (val, lab) in enumerate(q.get("options", []), start=1):
                db.add(
                    PreferenceOption(
                        id=uuid.uuid4(),
                        question_id=qq.id,
                        value=val,
                        label=lab,
                        sort_order=idx,
                    )
                )

def main() -> None:
    db = dbmod.SessionLocal()
    try:
        upsert_values(db)
        upsert_questions(db)
        db.commit()
        print("✅ Seeded values + preference questions/options.")
    finally:
        db.close()

if __name__ == "__main__":
    main()
