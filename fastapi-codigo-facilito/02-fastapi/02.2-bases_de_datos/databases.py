from peewee import MySQLDatabase, Model, CharField, DateTimeField, ForeignKeyField, TextField, IntegerField
from datetime import datetime
import hashlib

database = MySQLDatabase(
    "cinemark", user="", password="", host="", port=""
)


class User(Model):
    username = CharField(max_length=50, unique=True)
    password = CharField(max_length=50)
    created_at = DateTimeField(default=datetime.now)

    def __str__(self):
        return self.username

    class Meta:
        database = database
        table_name = "users"
        
    @classmethod
    def create_password(cls, password):
        password_hash = hashlib.md5()
        password_hash.update(password.encode('utf-8'))
        return password_hash.hexdigest()


class Movie(Model):
    title = CharField(max_length=50)
    created_at = DateTimeField(default=datetime.now)

    def __str__(self):
        return self.title

    class Meta:
        database = database
        table_name = "movies"


class UserReviewMovie(Model):
    user = ForeignKeyField(User, backref="reviews")
    movie = ForeignKeyField(Movie, backref="reviews")
    review = TextField()
    score = IntegerField()
    created_at = DateTimeField(default=datetime.now)
    
    def __str__(self):
        return f"{self.user.username} - {self.movie.title}"

    class Meta:
        database = database
        table_name = "user_reviews"
