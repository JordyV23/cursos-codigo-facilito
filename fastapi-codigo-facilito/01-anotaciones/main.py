from pydantic import BaseModel, field_validator, ValidationError
from typing import Optional


class User(BaseModel):
    username: str
    password: str
    repeat_password: str
    email: str
    edad: Optional[int] = None
    
    @field_validator('username')
    def username_validation_length(cls,username):
        if len(username) < 3:
            raise ValueError('La longitud minima es de 4 caracteres')
        
        if len(username) >= 50:
            raise ValueError('La longitud maxima es de 50 caracteres')
        
        return username
        
    @field_validator('repeat_password')
    def repeat_password_validation(cls, repeat_password,values):
        print(values.data)
        if 'password' in values.data and repeat_password != values.data['password']:
            raise ValueError('Las contrasenias son diferentes')
        return repeat_password
        
try :
    user1 = User(
        username = 'Jordy',
        password = 'pass1234',
        repeat_password = 'pass1234',
        email = 'correo@algo.com'
    )

    print(user1)

except ValidationError as e:
    print(e.json())