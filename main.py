import asyncio
import psutil

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from sqlalchemy import insert, select

from database import engine
from models import readings

app = FastAPI()


def get_reading():
    return psutil.cpu_percent(interval=1)


def get_status(value):
    if value > 80:
        return "warning"
    else:
        return "ok"


def save_reading(value, status):
    with engine.begin() as connection:
        connection.execute(
            insert(readings).values(
                value=value,
                status=status
            )
        )


@app.get("/api/readings/recent")
def get_recent_readings():
    with engine.connect() as connection:
        result = connection.execute(
            select(readings)
            .order_by(readings.c.id.desc())
            .limit(10)
        )

        rows = result.mappings().all()

        return [
            {
                "id": row["id"],
                "value": row["value"],
                "status": row["status"],
                "created_at": row["created_at"]
            }
            for row in rows
        ]


@app.websocket("/ws/metrics")
async def websocket_metrics(websocket: WebSocket):
    await websocket.accept()

    try:
        while True:
            cpu_usage = get_reading()
            status = get_status(cpu_usage)

            save_reading(cpu_usage, status)

            await websocket.send_json({
                "cpu": cpu_usage,
                "status": status
            })

            await asyncio.sleep(2)

    except WebSocketDisconnect:
        print("Client disconnected")
