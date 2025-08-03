from databases import database as connection
from fastapi import FastAPI, HTTPException
from databases import User, Movie, UserReviewMovie
from shcemas import (
    UserBaseModel,
    UserResponseModel,
    ReviewRequestModel,
    ReviewResponseModel,
    ReviewRequestPutModel
)
from typing import List

app = FastAPI()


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


@app.post("/users", response_model=UserResponseModel)
async def create_user(user: UserBaseModel):
    if User.select().where(User.username == user.username).exists():
        return HTTPException(409, "El username ya se encuentra en uso.")

    hash_password = User.create_password(user.password)

    user = User.create(
        username=user.username,
        password=hash_password,
    )

    return user


@app.post("/reviews", response_model=ReviewResponseModel)
async def create_reviews(user_review: ReviewRequestModel):
    if User.select().where(User.id == user_review.user_id).first() is None:
        raise HTTPException(status_code=404, detail="El usuario no fue encontrado.")

    if Movie.select().where(Movie.id == user_review.movie_id).first() is None:
        raise HTTPException(status_code=404, detail="La pelicula no fue encontrada.")

    user_review = UserReviewMovie.create(
        user_id=user_review.user_id,
        movie_id=user_review.movie_id,
        review=user_review.review,
        score=user_review.score,
    )

    return user_review


@app.get("/reviews", response_model=List[ReviewResponseModel])
async def get_reviews(page: int = 1, limit: int = 10):
    reviews = UserReviewMovie.select().paginate(page,limit)

    reviews_list = [user_review for user_review in reviews]

    print(reviews_list)

    return [user_review for user_review in reviews]


@app.get("/reviews/${review_id}", response_model=ReviewResponseModel)
async def get_review(review_id: int):
    user_review = UserReviewMovie.select().where(UserReviewMovie.id == review_id).first()

    if user_review is None:
        raise HTTPException(status_code=404, detail="La reseña no fue encontrada.")

    return user_review


@app.put("/reviews/${review_id}", response_model=ReviewResponseModel)
async def update_review(review_id: int, review_request: ReviewRequestPutModel):
    user_review = UserReviewMovie.select().where(UserReviewMovie.id == review_id).first()
    
    if user_review is None:
        raise HTTPException(status_code=404, detail="La reseña no fue encontrada.")
    

    user_review.review = review_request.review
    user_review.score = review_request.score
    
    user_review.save()
    
    return user_review


@app.delete("/reviews/${review_id}", response_model=ReviewResponseModel)
async def delete_review(review_id: int):
    user_review = UserReviewMovie.select().where(UserReviewMovie.id == review_id).first()
    
    if user_review is None:
        raise HTTPException(status_code=404, detail="La reseña no fue encontrada.")
    

    user_review.delete_instance()
    
    return user_review