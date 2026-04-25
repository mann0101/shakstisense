"""WebSocket endpoint for live data streaming."""
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from datetime import datetime
import asyncio
import json

from app.services.simulator import get_simulator
from app.db import SessionLocal
from app.models import Alert

router = APIRouter(prefix="/ws", tags=["websocket"])


class ConnectionManager:
    """Manages WebSocket connections."""
    
    def __init__(self):
        self.active_connections: list[WebSocket] = []
    
    async def connect(self, websocket: WebSocket):
        await websocket.accept()
        self.active_connections.append(websocket)
    
    def disconnect(self, websocket: WebSocket):
        self.active_connections.remove(websocket)
    
    async def send_personal_message(self, message: dict, websocket: WebSocket):
        await websocket.send_json(message)
    
    async def broadcast(self, message: dict):
        for connection in self.active_connections:
            try:
                await connection.send_json(message)
            except:
                pass


manager = ConnectionManager()


@router.websocket("/live")
async def websocket_live(websocket: WebSocket):
    """
    WebSocket endpoint for live sensor readings.
    
    Checks for active alerts - if alerts are active, solar power is 0 and grid is used.
    """
    await manager.connect(websocket)
    simulator = get_simulator()
    
    # Get database session (we'll need to check for alerts)
    from app.db import SessionLocal
    db = SessionLocal()
    
    try:
        while True:
            # Check for active unresolved alerts
            has_active = db.query(Alert).filter(Alert.resolved == False).count() > 0
            
            # Generate reading (with alert status)
            reading = simulator.generate_reading(has_active_alerts=has_active)
            
            # Send to client
            await manager.send_personal_message(reading, websocket)
            
            # Wait 1-2 seconds before next reading
            await asyncio.sleep(1.5)
    except WebSocketDisconnect:
        manager.disconnect(websocket)
    except Exception as e:
        print(f"WebSocket error: {e}")
        manager.disconnect(websocket)
    finally:
        db.close()

