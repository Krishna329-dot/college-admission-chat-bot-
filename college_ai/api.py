from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# LangChain imports
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings, OllamaLLM

app = FastAPI()

# ✅ CORS (IMPORTANT)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # allow all (for testing)
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ✅ Request body
class Question(BaseModel):
    question: str

# ✅ Load embeddings + DB
embeddings = OllamaEmbeddings(model="phi3:mini")
db = FAISS.load_local("db", embeddings, allow_dangerous_deserialization=True)

# ✅ Load LLM
llm = OllamaLLM(model="phi3:mini")

# ✅ API route
@app.post("/ask")
async def ask(data: Question):
    query = data.question

    # Search similar docs
    docs = db.similarity_search(query, k=3)

    if not docs:
        return {"answer": "I apologize, but I don't have that information. Please contact our admission desk for assistance. 🙏"}

    # Combine context
    context = "\n".join([doc.page_content for doc in docs])

    # Prompt (College Admission Bot - Concise & Respectful)
    prompt = f"""
You are the official Admissions Bot for Allenhouse Group of Institutions (AGOI).
You are extremely respectful, welcoming, and precise.

Rules for your response:
1. Answer ONLY the specific question asked by the user based on the context.
2. Keep your response VERY concise and direct (1 to 2 sentences maximum). Do NOT write long paragraphs.
3. Be highly respectful and professional.
4. Do NOT add extra unnecessary details that the user didn't ask for.
5. If the answer is not in the context, say politely: "I apologize, but I don't have that information. Please contact our admission desk for help."

Context:
{context}

User's Question:
{query}

Your Precise & Respectful Reply:
"""

    result = llm.invoke(prompt)

    return {"answer": result.strip()}


# ✅ Root check
@app.get("/")
def home():
    return {"message": "API is running 🚀"}
