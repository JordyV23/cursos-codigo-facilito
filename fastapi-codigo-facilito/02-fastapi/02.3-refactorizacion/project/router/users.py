from fastapi import HTTPException,APIRouter, Response, Cookie
from typing import List
from fastapi.security import HTTPBasicCredentials
from project.databases import User
from project.shcemas import (
    UserBaseModel,
    UserResponseModel,
    ReviewResponseModel
)

router = APIRouter(prefix='/users')

@router.post('', response_model=UserResponseModel)
async def create_user(user: UserBaseModel):
    if User.select().where(User.username == user.username).exists():
        return HTTPException(409, "El username ya se encuentra en uso.")

    hash_password = User.create_password(user.password)

    user = User.create(
        username=user.username,
        password=hash_password,
    )

    return user

@router.post('/login', response_model=UserResponseModel)
async def login(credentials:HTTPBasicCredentials, response: Response):
    
    user = User.select().where(User.username == credentials.username).first()
    
    if user is None:
        raise HTTPException(409, "User not found.")
    
    if user.password != User.create_password(credentials.password):
        raise HTTPException(401, "Invalid password.")

    response.set_cookie(key="user_id", value=user.id)
    return user

@router.get('/reviews', response_model=List[ReviewResponseModel])
async def get_reviews(user_id: int = Cookie(None)):

    user = User.select().where(User.id == user_id).first()
    
    if user is None:
        raise HTTPException(409, "User not found.")
    
    return [user_review for user_review in user.reviews]

