from flask import Flask
from flask_cors import CORS
from database import init_db
from routes.chat import chat_bp
from routes.quran import quran_bp
from routes.topics import topics_bp
import os
from dotenv import load_dotenv

load_dotenv()

def create_app():
    app = Flask(__name__)
    CORS(app, origins=["http://localhost:5173", "http://localhost:3000"])

    app.config["GROQ_API_KEY"] = os.environ.get("GROQ_API_KEY", "")
    app.config["DATABASE_PATH"] = os.environ.get("DATABASE_PATH", "al_bayan.db")

    init_db(app.config["DATABASE_PATH"])

    app.register_blueprint(chat_bp,   url_prefix="/api/chat")
    app.register_blueprint(quran_bp,  url_prefix="/api/quran")
    app.register_blueprint(topics_bp, url_prefix="/api/topics")

    @app.route("/api/health")
    def health():
        return {"status": "ok", "message": "Al-Bayan API running — Groq + alquran.cloud"}

    return app

if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5000)
