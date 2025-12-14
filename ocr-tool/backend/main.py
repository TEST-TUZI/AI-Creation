from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from rapidocr_onnxruntime import RapidOCR
import io
import os

app = FastAPI()

# Allow CORS for frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize RapidOCR engine
# It will automatically download models if not present
engine = RapidOCR()

@app.get("/")
def read_root():
    return {"message": "OCR API is running (powered by RapidOCR)"}

@app.post("/ocr")
async def ocr_image(file: UploadFile = File(...)):
    if not file.content_type.startswith("image/"):
        raise HTTPException(status_code=400, detail="File must be an image")

    try:
        contents = await file.read()
        
        # RapidOCR accepts bytes directly
        result, elapse = engine(contents)
        
        if not result:
            return {"filename": file.filename, "text": ""}
            
        # result is a list of [box, text, score]
        # We join the text parts
        extracted_text = "\n".join([line[1] for line in result])
            
        return {"filename": file.filename, "text": extracted_text}
    except Exception as e:
        print(f"OCR Error: {e}")
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
