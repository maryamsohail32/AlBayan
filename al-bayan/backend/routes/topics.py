from flask import Blueprint, request, jsonify, current_app
from groq import Groq
import json
from database import get_db

topics_bp = Blueprint("topics", __name__)

PREDEFINED_TOPICS = [
    {"id":"sabr",      "name":"Patience (Sabr)",             "name_ur":"صبر",           "icon":"🌿","color":"teal"},
    {"id":"tawakkul",  "name":"Trust in Allah (Tawakkul)",   "name_ur":"توکل",          "icon":"⭐","color":"amber"},
    {"id":"salah",     "name":"Prayer (Salah)",               "name_ur":"نماز",          "icon":"🕌","color":"green"},
    {"id":"tawbah",    "name":"Repentance (Tawbah)",          "name_ur":"توبہ",          "icon":"💧","color":"blue"},
    {"id":"rizq",      "name":"Sustenance (Rizq)",            "name_ur":"رزق",           "icon":"🌾","color":"amber"},
    {"id":"jannah",    "name":"Paradise (Jannah)",            "name_ur":"جنت",           "icon":"✨","color":"purple"},
    {"id":"aakhirah",  "name":"Day of Judgment",              "name_ur":"آخرت",          "icon":"⚖️","color":"red"},
    {"id":"parents",   "name":"Parents & Family",             "name_ur":"والدین",        "icon":"❤️","color":"coral"},
    {"id":"knowledge", "name":"Knowledge (Ilm)",              "name_ur":"علم",           "icon":"📖","color":"blue"},
    {"id":"shukr",     "name":"Gratitude (Shukr)",            "name_ur":"شکر",           "icon":"🙏","color":"green"},
    {"id":"taqwa",     "name":"God-consciousness (Taqwa)",    "name_ur":"تقویٰ",        "icon":"🌟","color":"purple"},
    {"id":"zikr",      "name":"Remembrance of Allah (Zikr)", "name_ur":"ذکر",           "icon":"💫","color":"teal"},
    {"id":"marriage",  "name":"Marriage & Relationships",     "name_ur":"نکاح",          "icon":"🌸","color":"pink"},
    {"id":"justice",   "name":"Justice (Adl)",                "name_ur":"عدل",           "icon":"⚖️","color":"amber"},
    {"id":"dua",       "name":"Supplication (Dua)",           "name_ur":"دعا",           "icon":"🤲","color":"blue"},
    {"id":"prophets",  "name":"Stories of Prophets",          "name_ur":"قصص الانبیاء", "icon":"📜","color":"coral"},
]


def get_cached(db_path, key):
    db = get_db(db_path)
    try:
        row = db.execute("SELECT data FROM topic_cache WHERE topic_key=?", (key,)).fetchone()
        return json.loads(row["data"]) if row else None
    finally:
        db.close()


def set_cached(db_path, key, data):
    db = get_db(db_path)
    try:
        db.execute("INSERT OR REPLACE INTO topic_cache (topic_key,data) VALUES (?,?)",
                   (key, json.dumps(data)))
        db.commit()
    finally:
        db.close()


def ask_groq_for_ayaat(api_key, topic_name):
    client = Groq(api_key=api_key)

    prompt = f"""You are a Quran expert. List ALL significant Ayaat related to: "{topic_name}"

Be comprehensive — include 15 to 30+ Ayaat from across all 114 Surahs.
Return ONLY valid JSON, no markdown fences, no explanation outside the JSON:
{{
  "topic_summary": "English overview 2-3 sentences",
  "topic_summary_ur": "اردو خلاصہ 2-3 جملے",
  "total_count": <integer>,
  "ayaat": [
    {{"surah":<int>,"ayah":<int>,"note":"English note max 10 words","note_ur":"اردو نوٹ"}}
  ],
  "key_themes": ["theme1","theme2","theme3"],
  "suggested_reading_order": "Brief guidance"
}}
Rules: verify all references, order by surah ascending, no duplicates, return ONLY the JSON object."""

    response = client.chat.completions.create(
        model="llama-3.3-70b-versatile",
        messages=[
            {"role": "system", "content": "You are a Quran expert. Always respond with valid JSON only, no extra text."},
            {"role": "user", "content": prompt}
        ],
        max_tokens=3000,
        temperature=0.3,
    )

    raw = response.choices[0].message.content.strip()

    # Strip markdown fences if model added them
    if "```" in raw:
        for part in raw.split("```"):
            p = part.strip().lstrip("json").strip()
            if p.startswith("{"):
                raw = p
                break

    return json.loads(raw)


@topics_bp.route("/list", methods=["GET"])
def list_topics():
    return jsonify(PREDEFINED_TOPICS)


@topics_bp.route("/<topic_id>/ayaat", methods=["GET"])
def get_topic_ayaat(topic_id):
    topic = next((t for t in PREDEFINED_TOPICS if t["id"] == topic_id), None)
    if not topic:
        return jsonify({"error": "Topic not found"}), 404

    api_key = current_app.config.get("GROQ_API_KEY")
    if not api_key:
        return jsonify({"error": "GROQ_API_KEY not set in .env"}), 500

    db_path = current_app.config["DATABASE_PATH"]
    cached = get_cached(db_path, f"topic_{topic_id}")
    if cached:
        return jsonify({**cached, "topic": topic, "count": cached["total_count"], "from_cache": True})

    try:
        result = ask_groq_for_ayaat(api_key, topic["name"])
        set_cached(db_path, f"topic_{topic_id}", result)
        return jsonify({**result, "topic": topic, "count": result["total_count"], "from_cache": False})
    except json.JSONDecodeError as e:
        return jsonify({"error": "Failed to parse AI response", "detail": str(e)}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500


@topics_bp.route("/<topic_id>/refresh", methods=["POST"])
def refresh_topic(topic_id):
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        db.execute("DELETE FROM topic_cache WHERE topic_key=?", (f"topic_{topic_id}",))
        db.commit()
        return jsonify({"success": True})
    finally:
        db.close()


@topics_bp.route("/discover", methods=["POST"])
def discover_topic():
    data = request.json
    topic = data.get("topic", "").strip()
    if len(topic) < 2:
        return jsonify({"error": "Topic too short"}), 400

    api_key = current_app.config.get("GROQ_API_KEY")
    if not api_key:
        return jsonify({"error": "GROQ_API_KEY not set in .env"}), 500

    db_path = current_app.config["DATABASE_PATH"]
    key = f"discover_{topic.lower()}"
    cached = get_cached(db_path, key)
    if cached:
        return jsonify({**cached, "from_cache": True})

    try:
        result = ask_groq_for_ayaat(api_key, topic)
        set_cached(db_path, key, result)
        return jsonify({**result, "from_cache": False})
    except json.JSONDecodeError:
        return jsonify({"error": "Failed to parse AI response"}), 500
    except Exception as e:
        return jsonify({"error": str(e)}), 500
