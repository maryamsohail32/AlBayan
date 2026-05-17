from flask import Blueprint, request, jsonify
import urllib.request
import urllib.parse
import json
import random
from datetime import date

quran_bp = Blueprint("quran", __name__)
QURAN_API = "https://api.alquran.cloud/v1"

SURAH_NAMES = {
    1:("Al-Fatihah","الفاتحة"),2:("Al-Baqarah","البقرة"),3:("Aal-Imran","آل عمران"),
    4:("An-Nisa","النساء"),5:("Al-Ma'idah","المائدة"),6:("Al-An'am","الأنعام"),
    7:("Al-A'raf","الأعراف"),8:("Al-Anfal","الأنفال"),9:("At-Tawbah","التوبة"),
    10:("Yunus","يونس"),11:("Hud","هود"),12:("Yusuf","يوسف"),
    13:("Ar-Ra'd","الرعد"),14:("Ibrahim","إبراهيم"),15:("Al-Hijr","الحجر"),
    16:("An-Nahl","النحل"),17:("Al-Isra","الإسراء"),18:("Al-Kahf","الكهف"),
    19:("Maryam","مريم"),20:("Ta-Ha","طه"),21:("Al-Anbiya","الأنبياء"),
    22:("Al-Hajj","الحج"),23:("Al-Mu'minun","المؤمنون"),24:("An-Nur","النور"),
    25:("Al-Furqan","الفرقان"),26:("Ash-Shu'ara","الشعراء"),27:("An-Naml","النمل"),
    28:("Al-Qasas","القصص"),29:("Al-Ankabut","العنكبوت"),30:("Ar-Rum","الروم"),
    31:("Luqman","لقمان"),32:("As-Sajdah","السجدة"),33:("Al-Ahzab","الأحزاب"),
    34:("Saba","سبأ"),35:("Fatir","فاطر"),36:("Ya-Sin","يس"),
    37:("As-Saffat","الصافات"),38:("Sad","ص"),39:("Az-Zumar","الزمر"),
    40:("Ghafir","غافر"),41:("Fussilat","فصلت"),42:("Ash-Shura","الشورى"),
    43:("Az-Zukhruf","الزخرف"),44:("Ad-Dukhan","الدخان"),45:("Al-Jathiyah","الجاثية"),
    46:("Al-Ahqaf","الأحقاف"),47:("Muhammad","محمد"),48:("Al-Fath","الفتح"),
    49:("Al-Hujurat","الحجرات"),50:("Qaf","ق"),51:("Adh-Dhariyat","الذاريات"),
    52:("At-Tur","الطور"),53:("An-Najm","النجم"),54:("Al-Qamar","القمر"),
    55:("Ar-Rahman","الرحمن"),56:("Al-Waqi'ah","الواقعة"),57:("Al-Hadid","الحديد"),
    58:("Al-Mujadila","المجادلة"),59:("Al-Hashr","الحشر"),60:("Al-Mumtahanah","الممتحنة"),
    61:("As-Saf","الصف"),62:("Al-Jumu'ah","الجمعة"),63:("Al-Munafiqun","المنافقون"),
    64:("At-Taghabun","التغابن"),65:("At-Talaq","الطلاق"),66:("At-Tahrim","التحريم"),
    67:("Al-Mulk","الملك"),68:("Al-Qalam","القلم"),69:("Al-Haqqah","الحاقة"),
    70:("Al-Ma'arij","المعارج"),71:("Nuh","نوح"),72:("Al-Jinn","الجن"),
    73:("Al-Muzzammil","المزمل"),74:("Al-Muddaththir","المدثر"),75:("Al-Qiyamah","القيامة"),
    76:("Al-Insan","الإنسان"),77:("Al-Mursalat","المرسلات"),78:("An-Naba","النبأ"),
    79:("An-Nazi'at","النازعات"),80:("Abasa","عبس"),81:("At-Takwir","التكوير"),
    82:("Al-Infitar","الانفطار"),83:("Al-Mutaffifin","المطففين"),84:("Al-Inshiqaq","الانشقاق"),
    85:("Al-Buruj","البروج"),86:("At-Tariq","الطارق"),87:("Al-A'la","الأعلى"),
    88:("Al-Ghashiyah","الغاشية"),89:("Al-Fajr","الفجر"),90:("Al-Balad","البلد"),
    91:("Ash-Shams","الشمس"),92:("Al-Layl","الليل"),93:("Ad-Duha","الضحى"),
    94:("Ash-Sharh","الشرح"),95:("At-Tin","التين"),96:("Al-Alaq","العلق"),
    97:("Al-Qadr","القدر"),98:("Al-Bayyinah","البينة"),99:("Az-Zalzalah","الزلزلة"),
    100:("Al-Adiyat","العاديات"),101:("Al-Qari'ah","القارعة"),102:("At-Takathur","التكاثر"),
    103:("Al-Asr","العصر"),104:("Al-Humazah","الهمزة"),105:("Al-Fil","الفيل"),
    106:("Quraysh","قريش"),107:("Al-Ma'un","الماعون"),108:("Al-Kawthar","الكوثر"),
    109:("Al-Kafirun","الكافرون"),110:("An-Nasr","النصر"),111:("Al-Masad","المسد"),
    112:("Al-Ikhlas","الإخلاص"),113:("Al-Falaq","الفلق"),114:("An-Nas","الناس"),
}

# Curated beautiful Ayaat for Verse of the Day
VOTD_POOL = [
    (2,286),(2,255),(2,153),(3,173),(9,51),(13,28),(14,7),(16,97),
    (17,82),(18,10),(20,114),(24,35),(25,63),(29,69),(33,41),(39,10),
    (39,53),(40,60),(41,34),(49,13),(51,56),(55,13),(57,4),(65,3),
    (67,2),(93,5),(94,5),(94,6),(96,1),(103,1),
]

def fetch(url):
    try:
        with urllib.request.urlopen(url, timeout=10) as r:
            return json.loads(r.read().decode())
    except:
        return None


@quran_bp.route("/votd", methods=["GET"])
def verse_of_the_day():
    """Returns a daily verse — same verse all day, changes at midnight."""
    day_seed = int(date.today().strftime("%Y%m%d"))
    random.seed(day_seed)
    surah, ayah = random.choice(VOTD_POOL)

    ar = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/ar.alafasy")
    en = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/en.sahih")
    ur = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/ur.junagarhi")

    if not ar:
        return jsonify({"error": "Failed to fetch verse"}), 502

    name = SURAH_NAMES.get(surah, (f"Surah {surah}", ""))
    return jsonify({
        "surah_number": surah,
        "ayah_number": ayah,
        "surah_name_en": name[0],
        "surah_name_ar": name[1],
        "arabic": ar.get("data", {}).get("text", ""),
        "translation_en": en.get("data", {}).get("text", "") if en else "",
        "translation_ur": ur.get("data", {}).get("text", "") if ur else "",
    })


@quran_bp.route("/ayah/<int:surah>/<int:ayah>", methods=["GET"])
def get_ayah(surah, ayah):
    if not 1 <= surah <= 114:
        return jsonify({"error": "Invalid surah"}), 400
    ar = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/ar.alafasy")
    en = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/en.sahih")
    ur = fetch(f"{QURAN_API}/ayah/{surah}:{ayah}/ur.junagarhi")
    if not ar:
        return jsonify({"error": "Not found"}), 404
    name = SURAH_NAMES.get(surah, (f"Surah {surah}", ""))
    return jsonify({
        "surah_number": surah, "ayah_number": ayah,
        "surah_name_en": name[0], "surah_name_ar": name[1],
        "arabic": ar.get("data", {}).get("text", ""),
        "translation_en": en.get("data", {}).get("text", "") if en else "",
        "translation_ur": ur.get("data", {}).get("text", "") if ur else "",
        "audio_url": ar.get("data", {}).get("audio", ""),
    })


@quran_bp.route("/surah/<int:surah>", methods=["GET"])
def get_surah(surah):
    if not 1 <= surah <= 114:
        return jsonify({"error": "Invalid surah"}), 400
    data = fetch(f"{QURAN_API}/surah/{surah}/editions/quran-uthmani,en.sahih,ur.junagarhi")
    if not data or data.get("code") != 200:
        return jsonify({"error": "Failed"}), 502
    eds = data.get("data", [])
    name = SURAH_NAMES.get(surah, (f"Surah {surah}", ""))
    result = {
        "surah_number": surah,
        "surah_name_en": name[0], "surah_name_ar": name[1],
        "total_ayaat": eds[0].get("numberOfAyahs", 0) if eds else 0,
        "ayaat": []
    }
    if len(eds) >= 3:
        for i, ar in enumerate(eds[0].get("ayahs", [])):
            result["ayaat"].append({
                "number": ar.get("numberInSurah"),
                "arabic": ar.get("text", ""),
                "translation_en": eds[1]["ayahs"][i].get("text", "") if i < len(eds[1]["ayahs"]) else "",
                "translation_ur": eds[2]["ayahs"][i].get("text", "") if i < len(eds[2]["ayahs"]) else "",
                "audio_url": ar.get("audio", ""),
            })
    return jsonify(result)


@quran_bp.route("/surah/list", methods=["GET"])
def list_surahs():
    return jsonify([{"number": n, "name_en": v[0], "name_ar": v[1]} for n, v in SURAH_NAMES.items()])


@quran_bp.route("/search", methods=["GET"])
def search_quran():
    q = request.args.get("q", "")
    if len(q) < 2:
        return jsonify({"error": "Query too short"}), 400
    data = fetch(f"{QURAN_API}/search/{urllib.parse.quote(q)}/all/en.sahih")
    if not data:
        return jsonify({"results": []})
    results = []
    for m in data.get("data", {}).get("matches", [])[:20]:
        s = m.get("surah", {}).get("number", 0)
        name = SURAH_NAMES.get(s, (f"Surah {s}", ""))
        results.append({
            "surah_number": s, "ayah_number": m.get("numberInSurah"),
            "surah_name_en": name[0], "surah_name_ar": name[1],
            "text": m.get("text", ""),
        })
    return jsonify({"results": results})


@quran_bp.route("/stats", methods=["GET"])
def stats():
    return jsonify({
        "surahs": 114, "ayaat": 6236, "juz": 30,
        "words": 77439, "letters": 323671, "pages": 604
    })
