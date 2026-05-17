from flask import Blueprint, request, jsonify, current_app, Response, stream_with_context
from groq import Groq
import json
from database import get_db

chat_bp = Blueprint("chat", __name__)

SYSTEM_PROMPT = """You are Al-Bayan (البيان), a knowledgeable Islamic scholar assistant specializing in Quranic Tafseer and explanation. You have deep knowledge of:
- The Holy Quran (all 114 Surahs, 6236 Ayaat)
- Classical Tafaseer: Ibn Kathir, Jalalayn, Al-Qurtubi, Ma'ariful Quran (Mufti Shafi Usmani)
- Arabic linguistics and Quranic Arabic
- Asbab al-Nuzul (reasons for revelation)
- Hadith collections that relate to Quranic verses

RESPONSE FORMAT — always structure as:
1. **Arabic Text** (if specific ayah requested)
2. **English Translation**
3. **اردو ترجمہ** — in Urdu script
4. **Tafseer in English** — from classical scholars (mention scholar names)
5. **تفسیر اردو میں** — same in Urdu
6. **Thematic Connections** — related Ayaat
7. **Key Lessons**

RULES:
- Always respectful, accurate, scholarly
- Mention scholar names (Ibn Kathir, Mufti Shafi Usmani, etc.)
- Use proper Urdu script for Urdu content
- Never fabricate — if uncertain say so clearly
- Always provide BOTH English and Urdu tafseer
- Serve Muslims globally, especially Urdu speakers in Pakistan and India"""


@chat_bp.route("/message", methods=["POST"])
def send_message():
    data = request.json
    user_message = data.get("message", "")
    conversation_history = data.get("history", [])

    if not user_message:
        return jsonify({"error": "Message is required"}), 400

    api_key = current_app.config.get("GROQ_API_KEY")
    if not api_key:
        return jsonify({"error": "GROQ_API_KEY not set in .env"}), 500

    def generate():
        try:
            client = Groq(api_key=api_key)

            # Build messages list
            messages = [{"role": "system", "content": SYSTEM_PROMPT}]
            for msg in conversation_history[-10:]:
                messages.append({"role": msg["role"], "content": msg["content"]})
            messages.append({"role": "user", "content": user_message})

            # Stream from Groq
            stream = client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=messages,
                max_tokens=4096,
                temperature=0.7,
                stream=True,
            )

            for chunk in stream:
                text = chunk.choices[0].delta.content
                if text:
                    yield f"data: {json.dumps({'text': text})}\n\n"

            yield f"data: {json.dumps({'done': True})}\n\n"

        except Exception as e:
            yield f"data: {json.dumps({'error': str(e)})}\n\n"

    return Response(
        stream_with_context(generate()),
        content_type="text/event-stream",
        headers={"Cache-Control": "no-cache", "X-Accel-Buffering": "no"}
    )


@chat_bp.route("/save", methods=["POST"])
def save_conversation():
    data = request.json
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        cur = db.cursor()
        cur.execute("INSERT INTO conversations (session_id, title) VALUES (?, ?)",
                    (data.get("session_id"), data.get("title", "Untitled")))
        conv_id = cur.lastrowid
        for msg in data.get("messages", []):
            cur.execute("INSERT INTO messages (conversation_id, role, content) VALUES (?, ?, ?)",
                        (conv_id, msg["role"], msg["content"]))
        db.commit()
        return jsonify({"success": True, "conversation_id": conv_id})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


@chat_bp.route("/history", methods=["GET"])
def get_history():
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        rows = db.execute("SELECT * FROM conversations ORDER BY created_at DESC LIMIT 20").fetchall()
        return jsonify([dict(r) for r in rows])
    finally:
        db.close()


@chat_bp.route("/bookmarks", methods=["GET"])
def get_bookmarks():
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        rows = db.execute("SELECT * FROM bookmarks ORDER BY saved_at DESC").fetchall()
        return jsonify([dict(r) for r in rows])
    finally:
        db.close()


@chat_bp.route("/bookmarks", methods=["POST"])
def add_bookmark():
    data = request.json
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        db.execute(
            "INSERT INTO bookmarks (surah_number, ayah_number, surah_name, arabic_text, translation_en, translation_ur, note) VALUES (?,?,?,?,?,?,?)",
            (data.get("surah_number"), data.get("ayah_number"), data.get("surah_name"),
             data.get("arabic_text"), data.get("translation_en"), data.get("translation_ur"), data.get("note", ""))
        )
        db.commit()
        return jsonify({"success": True})
    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        db.close()


@chat_bp.route("/bookmarks/<int:bookmark_id>", methods=["DELETE"])
def delete_bookmark(bookmark_id):
    db = get_db(current_app.config["DATABASE_PATH"])
    try:
        db.execute("DELETE FROM bookmarks WHERE id = ?", (bookmark_id,))
        db.commit()
        return jsonify({"success": True})
    finally:
        db.close()
