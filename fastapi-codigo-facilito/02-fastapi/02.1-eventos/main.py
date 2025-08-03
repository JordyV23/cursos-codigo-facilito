from fastapi import FastAPI

app = FastAPI()

@app.on_event('startup')
def startup():
    print("El servidor va a comenzar.")

@app.on_event('shutdown')
def shutdown():
    print("El servidor acaba de finalizar.")
    
@app.get("/")
async def index():
    return 'Hola Mundo, desde el servidor'