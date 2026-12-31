from fastapi import FastAPI

app = FastAPI(title="FTaxAI")


@app.get("/health")
def health():
    return {"status": "ok"}
