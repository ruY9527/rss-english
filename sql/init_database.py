#!/usr/bin/env python3
"""
RSS English Reader - Database Initialization Script
Reference: card_learn project style

Usage:
    python3 sql/init_database.py
"""

import pymysql
import os

# Database configuration (same as card_learn)
DB_CONFIG = {
    'host': '127.0.0.1',
    'port': 3306,
    'user': 'root',
    'password': '123456',
    'charset': 'utf8mb4',
}

DB_NAME = 'rss_english'

def get_connection(database=None):
    config = DB_CONFIG.copy()
    if database:
        config['database'] = database
    return pymysql.connect(**config)

def create_database():
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(f"CREATE DATABASE IF NOT EXISTS {DB_NAME} DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci")
    print(f"✓ Database '{DB_NAME}' created/verified")
    conn.close()

def execute_sql_file(filepath):
    conn = get_connection(DB_NAME)
    cursor = conn.cursor()

    with open(filepath, 'r') as f:
        sql = f.read()

    # Split by semicolons and execute each statement
    statements = [s.strip() for s in sql.split(';') if s.strip()]
    for stmt in statements:
        if stmt.upper().startswith(('CREATE', 'DROP', 'INSERT', 'ALTER', 'USE')):
            try:
                cursor.execute(stmt)
                print(f"  ✓ Executed: {stmt[:60]}...")
            except Exception as e:
                print(f"  ✗ Error: {e}")

    conn.commit()
    conn.close()

def verify_tables():
    conn = get_connection(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SHOW TABLES")
    tables = cursor.fetchall()
    print(f"\n✓ Tables in '{DB_NAME}':")
    for table in tables:
        print(f"  - {table[0]}")
    conn.close()

def verify_data():
    conn = get_connection(DB_NAME)
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM rss_sources")
    count = cursor.fetchone()[0]
    print(f"\n✓ RSS sources: {count} entries")
    conn.close()

if __name__ == '__main__':
    print("=" * 50)
    print("RSS English Reader - Database Init")
    print("=" * 50)

    # Step 1: Create database
    print("\n[1/3] Creating database...")
    create_database()

    # Step 2: Execute SQL file
    sql_file = os.path.join(os.path.dirname(__file__), 'rss_english_init.sql')
    print(f"\n[2/3] Executing SQL file: {sql_file}")
    execute_sql_file(sql_file)

    # Step 3: Verify
    print("\n[3/3] Verifying...")
    verify_tables()
    verify_data()

    print("\n" + "=" * 50)
    print("✓ Database initialization complete!")
    print("=" * 50)
