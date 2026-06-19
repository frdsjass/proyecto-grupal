from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from app.config.database import Base

class Usuario(Base):
    __tablename__ = "usuarios"

    id_usuario = Column(Integer, primary_key=True, index=True)
    carnet_identidad = Column(String(20), unique=True, nullable=False)
    nombres = Column(String(100), nullable=False)
    apellidos = Column(String(100), nullable=False)
    nickname = Column(String(50), unique=True)
    password_hash = Column(String(255))
    id_departamento = Column(Integer)
    id_rol = Column(Integer)
    id_sucursal = Column(Integer)
    estado_cuenta = Column(String(30), default="ACTIVO")
    fecha_creacion = Column(DateTime(timezone=True), server_default=func.now())