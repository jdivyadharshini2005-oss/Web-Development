-- Sri Shanmugha Chatbot - Permanent MySQL Database Schema

CREATE DATABASE IF NOT EXISTS shanmugha_chatbot;
USE shanmugha_chatbot;

-- Table 1: Permanent Visitor Logins
CREATE TABLE IF NOT EXISTS visitors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    login_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Table 2: Permanent Chat Logs (Questions & Bot Responses)
CREATE TABLE IF NOT EXISTS chat_logs (
    id INT AUTO_INCREMENT PRIMARY KEY,
    visitor_name VARCHAR(255) NOT NULL,
    college_id VARCHAR(100) NOT NULL,
    user_message TEXT NOT NULL,
    bot_response TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
