import psycopg2
import os
from dotenv import load_dotenv

load_dotenv(os.path.join(os.path.dirname(__file__), "..", ".env"))

def get_pg_conn():
    return psycopg2.connect(os.environ["DATABASE_URL"])

conn = get_pg_conn()
cur = conn.cursor()
cur.execute("""
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public'
""")
for row in cur.fetchall():
    print(row[0])
cur.close()
conn.close()
