
import sqlite3
from pathlib import Path

DATABASE_PATH = Path(__file__).parent / "testpilot.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_PATH)
    connection.row_factory = sqlite3.Row
    return connection


def create_table():
    connection = get_connection()

    connection.execute("""
        CREATE TABLE IF NOT EXISTS test_executions (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            url TEXT NOT NULL,
            title TEXT,
            status_code INTEGER,
            test_status TEXT NOT NULL,
            message TEXT,
            ai_analysis TEXT,
            screenshot_path TEXT,
            executed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Add new columns to an existing database without deleting old records.
    columns = connection.execute(
        "PRAGMA table_info(test_executions)"
    ).fetchall()

    column_names = [column["name"] for column in columns]

    if "ai_analysis" not in column_names:
        connection.execute(
            "ALTER TABLE test_executions ADD COLUMN ai_analysis TEXT"
        )

    if "screenshot_path" not in column_names:
        connection.execute(
            "ALTER TABLE test_executions ADD COLUMN screenshot_path TEXT"
        )

    if "report_url" not in column_names:
        connection.execute(
            "ALTER TABLE test_executions ADD COLUMN report_url TEXT"
        )

    connection.commit()
    connection.close()


def save_test_result(result):
    connection = get_connection()

    cursor = connection.execute("""
        INSERT INTO test_executions
        (
            url,
            title,
            status_code,
            test_status,
            message,
            ai_analysis,
            screenshot_path,
            report_url
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    """, (
        result.get("url"),
        result.get("title"),
        result.get("status_code"),
        result.get("test_status"),
        result.get("message"),
        result.get("ai_analysis"),
        result.get("screenshot_path"),
        result.get("report_url")
    ))

    connection.commit()
    execution_id = cursor.lastrowid
    connection.close()

    return execution_id


def get_test_history():
    connection = get_connection()

    rows = connection.execute("""
        SELECT *
        FROM test_executions
        ORDER BY id DESC
    """).fetchall()

    connection.close()

    return [dict(row) for row in rows]



def get_test_execution(execution_id):
    """Return one saved execution by its database ID."""
    connection = get_connection()
    row = connection.execute(
        "SELECT * FROM test_executions WHERE id = ?", (execution_id,)
    ).fetchone()
    connection.close()
    return dict(row) if row else None


def update_test_analysis(execution_id, analysis):
    """Persist the AI analysis for a saved execution."""
    connection = get_connection()
    cursor = connection.execute(
        "UPDATE test_executions SET ai_analysis = ? WHERE id = ?",
        (analysis, execution_id),
    )
    connection.commit()
    updated = cursor.rowcount > 0
    connection.close()
    return updated
