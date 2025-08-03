from project.databases import database as connection
from fastapi import FastAPI, APIRouter, Depends
from project.databases import User, Movie, UserReviewMovie
from fastapi.security import OAuth2PasswordRequestForm


from .router import users_router,reviews_router

app = FastAPI()

api_v1 = APIRouter(prefix="/api/v1")
api_v1.include_router(users_router)
api_v1.include_router(reviews_router)

@api_v1.post("/auth")
async def authenticate(data:OAuth2PasswordRequestForm = Depends()):
    return {
        "username": data.username,
        "password": data.password
    }

app.include_router(api_v1)


@app.on_event("startup")
def startup():
    if connection.is_closed():
        print("Iniciando conexion")
        connection.connect()
    connection.create_tables([User, Movie, UserReviewMovie])


@app.on_event("shutdown")
def shutdown():
    if not connection.is_closed():
        print("Cerrando conexion")
        connection.close()


@app.get("/")
async def index():
    return "Hola Mundo, desde el servidor"
