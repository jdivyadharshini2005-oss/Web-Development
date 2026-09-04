# Sri Shanmugha Chatbot Application

A modular, multi-tier Chatbot Application for Sri Shanmugha Educational Institutions.

---

## 📁 Directory Architecture

```
sri-shanmugha-chatbot/
│
├── frontend/                     # Front-End UI Layer
│   ├── static/                   # CSS styles, JavaScript logic, and Images
│   │   ├── css/style.css
│   │   ├── js/ (chatbot.js, dashboard.js, login.js, select.js)
│   │   └── images/
│   └── templates/                # Jinja HTML templates (login.html, select.html, chat.html, dashboard.html)
│
├── backend/                      # Back-End Server & API Logic
│   ├── app.py                    # Main Flask server application
│   ├── requirements.txt          # Python dependencies
│   └── render.yaml               # Deployment config
│
├── database/                     # Database & Data Persistence
│   ├── db_config.py              # MySQL database connection helper
│   ├── schema.sql                # SQL database table creation script
│   └── data/                     # JSON data stores (colleges.json, chatbot_responses.json)
│
├── README.md                     # Project documentation
└── venv/                         # Python Virtual Environment
```

---

## 🚀 How to Run the Application

### 1. Database Setup (Optional MySQL Connection)
If using MySQL, create the database and tables using the schema script:
```bash
mysql -u root -p < database/schema.sql
```

### 2. Install Dependencies
Activate your virtual environment and install the backend requirements:
```bash
# On Windows PowerShell
.\venv\Scripts\Activate.ps1

# Install requirements
pip install -r backend/requirements.txt
```

### 3. Start the Flask Backend Server
Run the Flask server script:
```bash
python backend/app.py
```

Open your browser and navigate to:
```
http://localhost:5000
```