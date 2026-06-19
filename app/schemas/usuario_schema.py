from pydantic import BaseModel

class UsuarioLogin(BaseModel):
    usuario: str
    password: str

class UsuarioResponse(BaseModel):
    id_usuario: int
    nombres: str
    apellidos: str
    nickname: str
    estado_cuenta: str

    class Config:
        from_attributes = True