from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaLLM, OllamaEmbeddings

# Load embeddings
embeddings = OllamaEmbeddings(model="phi3:mini")

# Load DB
db = FAISS.load_local("db", embeddings, allow_dangerous_deserialization=True)

# Load model
llm = OllamaLLM(model="phi3:mini")

print("🤖 Clean PDF Chatbot Ready! (type 'exit' to quit)\n")

while True:
    query = input("Ask: ")

    if query.lower() == "exit":
        break

    docs = db.similarity_search(query, k=3)
    context = "\n\n".join([doc.page_content for doc in docs])

    prompt = f"""
Extract ONLY the exact answer from the context.

Rules:
- Only final answer
- No explanation
- One line only
- If not found, say: Not found in document

Context:
{context}

Question: {query}

Answer:
"""

    response = llm.invoke(prompt)

    # force clean output
    print(response.strip().split("\n")[0])