import os
import json
import hashlib
import firebase_admin
from firebase_admin import credentials, firestore
from sentence_transformers import SentenceTransformer
import google.generativeai as genai

# 1. Инициализация ИИ-моделей
print("Инициализация локальной модели векторизации...")
embed_model = SentenceTransformer('cointegrated/rubert-tiny2')

# Настройка API Gemini
api_key = os.environ.get("GEMINI_API_KEY") or "ВАШ_ЛОКАЛЬНЫЙ_КЛЮЧ_ИЗ_ENV"
genai.configure(api_key=api_key)
llm_model = genai.GenerativeModel('gemini-1.5-flash')

# 2. Подключение к Firebase
try:
    if not firebase_admin._apps:
        if "FIREBASE_KEY_JSON" in os.environ:
            key_data = json.loads(os.environ.get("FIREBASE_KEY_JSON"))
            cred = credentials.Certificate(key_data)
        else:
            cred = credentials.Certificate("firebase-key.json")
        firebase_admin.initialize_app(cred)
    db = firestore.client()
    print("✅ Успешное подключение к Firebase Firestore!")
except Exception as e:
    print(f"❌ Ошибка подключения к Firebase: {e}")
    exit()

# 3. Чтение дампа форума
dump_path = "forum_dump.txt"
if not os.path.exists(dump_path):
    print(f"❌ Файл дампа {dump_path} не найден!")
    exit()

with open(dump_path, "r", encoding="utf-8") as f:
    raw_content = f.read()

raw_posts = [post.strip() for post in raw_content.split("---") if post.strip()]
print(f"Найдено {len(raw_posts)} сообщений. Начинаю умный анализ через Gemini...")

# Инструкция для Gemini по извлечению параметров
prompt_template = """
Анализируй текст сообщения с рыболовного форума Рыбинского водохранилища.
Выдели из него строго структурированные данные на русском языке. Текст может содержать информацию про уровень воды, сброс воды или открытие шлюзов.

Верни ответ СТРОГО в формате JSON, без каких-либо markdown-тегов (без ```json) или лишнего текста. Структура:
{{
  "author": "Имя автора или 'Рыболов'",
  "location": "Конкретное место (например, Коприно, Себла, Борок, Море) или 'Рыбинское море'",
  "target_species": "Какую рыбу ловили или обсуждают (например, Судак, Окунь, Плотва) или 'Разная рыба'",
  "depth_m": "Глубина в метрах (например, '8-10м') или 'Поливы'/'Нет данных'",
  "water_status": "Информация об уровне воды, течении или шлюзах (например, 'Сброс воды на 2 метра', 'Шлюзы открыты', 'Вода падает') или 'Норма'"
}}

Текст сообщения:
{post_text}
"""

for idx, post_text in enumerate(raw_posts):
    # Ограничимся первыми 15-20 свежими сообщениями, чтобы не спамить API в один часовой цикл
    if idx >= 20:
        break
        
    # Генерируем уникальный ID на основе хэша текста, чтобы сообщения не дублировались, а копились
    doc_id = "report_" + hashlib.mdsig(post_text.encode('utf-8')).hexdigest()[:16]
    
    print(f" -> Обработка сообщения [{idx+1}/{min(len(raw_posts), 20)}]...")
    
    try:
        # Просим Gemini вытащить шлюзы и воду
        response = llm_model.generate_content(prompt_template.format(post_text=post_text))
        ai_data = json.loads(response.text.strip())
        
        # Генерируем смысловой вектор для поиска
        embedding_vector = embed_model.encode(post_text).tolist()
        
        # Собираем финальный документ
        data_payload = {
            "id": doc_id,
            "author": ai_data.get("author", "Рыболов"),
            "location": ai_data.get("location", "Рыбинское море"),
            "target_species": ai_data.get("target_species", "Разная рыба"),
            "depth_m": ai_data.get("depth_m", "Нет данных"),
            "time_ago": ai_data.get("water_status", "Свежий отчет"),
            "content": post_text,
            "embedding": embedding_vector
        }
        
        # Загружаем в Firebase
        db.collection('forum_reports').document(doc_id).set(data_payload)
        
    except Exception as e:
        print(f"⚠️ Ошибка обработки сообщения {idx}: {e}. Пропускаю.")
        continue

print("✅ Все живые отчеты со шлюзами и уровнем воды векторизованы и отправлены в Firebase!")
