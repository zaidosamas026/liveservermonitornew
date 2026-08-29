from sqlalchemy import create_engine, MetaData

DATABASE_URL = "postgresql://postgres:123456@localhost/live_server_monitor"

engine = create_engine(DATABASE_URL)

metadata = MetaData()
