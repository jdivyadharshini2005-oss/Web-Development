import mysql.connector
import os

def get_db_connection():
    """
    Establish and return a MySQL database connection.
    Modify host, user, password, and database parameters as per your environment.
    """
    try:
        db = mysql.connector.connect(
            host=os.getenv("DB_HOST", "localhost"),
            user=os.getenv("DB_USER", "root"),
            password=os.getenv("DB_PASSWORD", "Divya@2005"),
            database=os.getenv("DB_NAME", "shanmugha_chatbot")
        )
        return db
    except mysql.connector.Error as err:
        # Log warning if MySQL is offline or password needs configuration
        print(f"[Database Warning]: MySQL Connection issue - {err}")
        return None

def init_db():
    """
    Initialize database tables for permanent storage if they don't exist.
    """
    conn = get_db_connection()
    if not conn:
        return

    try:
        cursor = conn.cursor()
        
        # Create visitors table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS visitors (
                id INT AUTO_INCREMENT PRIMARY KEY,
                name VARCHAR(255) NOT NULL,
                login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        # Create chat_logs table
        cursor.execute("""
            CREATE TABLE IF NOT EXISTS chat_logs (
                id INT AUTO_INCREMENT PRIMARY KEY,
                visitor_name VARCHAR(255) NOT NULL,
                college_id VARCHAR(100) NOT NULL,
                user_message TEXT NOT NULL,
                bot_response TEXT NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        """)
        
        conn.commit()
        cursor.close()
        conn.close()
        print("[Database]: Tables initialized successfully.")
    except Exception as e:
        print(f"[Database Error]: Table initialization failed - {e}")

def save_visitor(name):
    """
    Permanently save visitor login record into MySQL 'visitors' table.
    """
    if not name:
        return False

    conn = get_db_connection()
    if not conn:
        return False

    try:
        cursor = conn.cursor()
        query = "INSERT INTO visitors (name) VALUES (%s)"
        cursor.execute(query, (name,))
        conn.commit()
        cursor.close()
        conn.close()
        print(f"[Database]: Visitor '{name}' saved permanently.")
        return True
    except Exception as e:
        print(f"[Database Error]: Failed to save visitor '{name}' - {e}")
        return False

def save_chat_log(visitor_name, college_id, user_message, bot_response):
    """
    Permanently save chat conversation query and reply into MySQL 'chat_logs' table.
    """
    if not user_message or not bot_response:
        return False

    conn = get_db_connection()
    if not conn:
        return False

    try:
        cursor = conn.cursor()
        query = """
            INSERT INTO chat_logs (visitor_name, college_id, user_message, bot_response)
            VALUES (%s, %s, %s, %s)
        """
        cursor.execute(query, (visitor_name, college_id, user_message, bot_response))
        conn.commit()
        cursor.close()
        conn.close()
        print(f"[Database]: Chat log saved permanently for '{visitor_name}'.")
        return True
    except Exception as e:
        print(f"[Database Error]: Failed to save chat log - {e}")
        return False
