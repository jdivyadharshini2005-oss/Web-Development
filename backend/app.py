import os
import sys
import json
import random
from flask import Flask, render_template, request, redirect, url_for, session, jsonify

sys.path.append(os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
from database.db_config import get_db_connection, init_db, save_visitor, save_chat_log

# Compute absolute paths for frontend templates, static files, and database data
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
TEMPLATE_DIR = os.path.join(BASE_DIR, 'frontend', 'templates')
STATIC_DIR = os.path.join(BASE_DIR, 'frontend', 'static')
DATA_DIR = os.path.join(BASE_DIR, 'database', 'data')

app = Flask(
    __name__,
    template_folder=TEMPLATE_DIR,
    static_folder=STATIC_DIR
)
app.secret_key = 'srishanmugha_secret_key_2024'

# Initialize database tables on app startup
try:
    init_db()
except Exception as err:
    print(f"[App Warning]: Database initialization skipped - {err}")

def load_colleges():
    with open(os.path.join(DATA_DIR, 'colleges.json'), 'r', encoding='utf-8') as f:
        return json.load(f)['colleges']

def load_responses():
    with open(os.path.join(DATA_DIR, 'chatbot_responses.json'), 'r', encoding='utf-8') as f:
        return json.load(f)

def generate_captcha():
    operators = ['+', '-', '×']
    op = random.choice(operators)

    if op == '+':
        a = random.randint(2, 15)
        b = random.randint(2, 15)
        answer = a + b
    elif op == '-':
        a = random.randint(5, 20)
        b = random.randint(1, a)
        answer = a - b
    else:
        a = random.randint(2, 9)
        b = random.randint(2, 9)
        answer = a * b

    question = f"{a} {op} {b} = ?"
    return question, str(answer)

def _captcha_ctx():
    captcha_q, captcha_a = generate_captcha()
    session['captcha_answer'] = captcha_a
    return {'captcha_question': captcha_q}

@app.route('/')
def index():
    return redirect(url_for('login'))

@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        name = request.form.get('name', '').strip()
        captcha_answer = request.form.get('captcha_answer', '').strip()
        correct_answer = session.get('captcha_answer', '')

        if not name:
            return render_template(
                'login.html',
                error='Please enter your name.',
                **_captcha_ctx()
            )

        if captcha_answer != correct_answer:
            return render_template(
                'login.html',
                error='Incorrect CAPTCHA. Please try again.',
                **_captcha_ctx()
            )

        session['visitor_name'] = name
        session['logged_in'] = True

        # Permanently save visitor login to MySQL database
        save_visitor(name)

        return redirect(url_for('select_college'))

    captcha_q, captcha_a = generate_captcha()
    session['captcha_answer'] = captcha_a

    return render_template(
        'login.html',
        captcha_question=captcha_q
    )

@app.route('/api/captcha')
def refresh_captcha():
    captcha_q, captcha_a = generate_captcha()
    session['captcha_answer'] = captcha_a
    return jsonify({'question': captcha_q})

@app.route('/select')
def select_college():
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    colleges = load_colleges()
    visitor_name = session.get('visitor_name', 'Visitor')

    return render_template(
        'select.html',
        colleges=colleges,
        visitor_name=visitor_name
    )

@app.route('/college/<college_id>')
def dashboard(college_id):
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    colleges = load_colleges()

    college = next(
        (c for c in colleges if c['id'] == college_id),
        None
    )

    if not college:
        return redirect(url_for('select_college'))

    session['current_college'] = college_id
    visitor_name = session.get('visitor_name', 'Visitor')

    return render_template(
        'dashboard.html',
        college=college,
        visitor_name=visitor_name
    )

@app.route('/chat/<college_id>')
def chat(college_id):
    if not session.get('logged_in'):
        return redirect(url_for('login'))

    colleges = load_colleges()

    college = next(
        (c for c in colleges if c['id'] == college_id),
        None
    )

    if not college:
        return redirect(url_for('select_college'))

    session['current_college'] = college_id
    visitor_name = session.get('visitor_name', 'Visitor')

    return render_template(
        'chat.html',
        college=college,
        visitor_name=visitor_name
    )

@app.route('/api/chat', methods=['POST'])
def chatbot_api():
    if not session.get('logged_in'):
        return jsonify({'error': 'Not logged in'}), 401

    data = request.get_json()

    user_message = data.get(
        'message',
        ''
    ).strip().lower()

    college_id = data.get(
        'college_id',
        session.get('current_college', '')
    )

    responses = load_responses()

    reply = find_response(
        user_message,
        college_id,
        responses
    )

    # Permanently save chat conversation log to MySQL database
    visitor_name = session.get('visitor_name', 'Visitor')
    save_chat_log(
        visitor_name=visitor_name,
        college_id=college_id,
        user_message=user_message,
        bot_response=reply.get('text', '')
    )

    return jsonify(reply)

def find_response(message, college_id, responses):
    msg = message.lower()

    global_data = responses.get('global', {})

    for key, item in global_data.items():
        if any(
            keyword in msg
            for keyword in item.get('keywords', [])
        ):
            return {
                'text': item['response'],
                'type': 'text'
            }

    college_data = responses.get(college_id, {})

    for key, item in college_data.items():
        if any(
            keyword in msg
            for keyword in item.get('keywords', [])
        ):
            result = {
                'text': item['response'],
                'type': item.get('type', 'text')
            }

            if item.get('type') == 'image':
                result['image'] = item.get('image', '')
                result['image_caption'] = item.get(
                    'image_caption',
                    ''
                )

            return result

    common_data = responses.get('common', {})

    for key, item in common_data.items():
        if key == 'default':
            continue

        if any(
            keyword in msg
            for keyword in item.get('keywords', [])
        ):
            result = {
                'text': item['response'],
                'type': item.get('type', 'text')
            }

            if item.get('type') == 'image':
                result['image'] = item.get('image', '')
                result['image_caption'] = item.get(
                    'image_caption',
                    ''
                )

            return result

    if college_id == 'engineering':
        fee_map = {
            'cse': responses['engineering'].get('fees_cse', {}),
            'it': responses['engineering'].get('fees_it', {}),
            'aids': responses['engineering'].get('fees_aids', {}),
            'mech': responses['engineering'].get('fees_mech', {}),
            'ece': responses['engineering'].get('fees_ece', {}),
            'eee': responses['engineering'].get('fees_eee', {}),
            'civil': responses['engineering'].get('fees_civil', {})
        }

        for keyword, item in fee_map.items():
            if keyword in msg and item:
                return {
                    'text': item.get('response', ''),
                    'type': 'text'
                }

    default = common_data.get('default', {})

    return {
        'text': default.get(
            'response',
            "I'm sorry, I didn't understand that. Please try rephrasing your question."
        ),
        'type': 'text'
    }

@app.route('/logout')
def logout():
    session.clear()
    return redirect(url_for('login'))

if __name__ == '__main__':
    app.run(
        debug=True,
        host='0.0.0.0',
        port=5000
    )
