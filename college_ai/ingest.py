from langchain_community.document_loaders import PyPDFLoader
from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_community.vectorstores import FAISS
from langchain_ollama import OllamaEmbeddings
import os

# ✅ Path to your PDF
PDF_PATH = "data/myfile.pdf"

# ✅ Check if file exists
if not os.path.exists(PDF_PATH):
    print(f"❌ File not found: {PDF_PATH}")
    exit()

print("📄 Loading PDF...")
loader = PyPDFLoader(PDF_PATH)
documents = loader.load()

print(f"✅ Loaded {len(documents)} pages")

# ✂️ Split into chunks
print("✂️ Splitting into chunks...")
text_splitter = RecursiveCharacterTextSplitter(
    chunk_size=500,
    chunk_overlap=50
)
chunks = text_splitter.split_documents(documents)

print(f"✅ Created {len(chunks)} chunks")

# 🧠 Create embeddings
print("🧠 Creating embeddings...")
embeddings = OllamaEmbeddings(model="phi3:mini")

# 💾 Store in FAISS
print("💾 Storing in vector database...")
vectorstore = FAISS.from_documents(chunks, embeddings)

# Save locally
vectorstore.save_local("db")

print("🎉 Done! PDF indexed successfully.")