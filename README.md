# ?? College Admission AI Chatbot

A professional, RAG-based (Retrieval-Augmented Generation) AI assistant designed for college admission support. This chatbot acts as a friendly Reception Manager, helping students and parents with queries regarding courses, fees, placements, and more.

## ? Features
- **?? Smart RAG System**: Uses LangChain and FAISS vector database to provide accurate answers from college PDF documents.
- **?? Free Text-to-Speech**: Built-in voice support using Web Speech API & Google TTS fallback (no API keys required).
- **?? Professional Persona**: Programmed to act as a respectful and concise College Reception Manager.
- **?? Modern UI**: Responsive floating chat interface with glassmorphism effects and smooth animations.
- **? Fast Backend**: Powered by FastAPI and Ollama (running local LLM like Phi-3).

## ??? Tech Stack
- **Frontend**: Vanilla HTML5, CSS3 (Modern UI), JavaScript (ES6+)
- **Backend**: Python 3.10+, FastAPI
- **AI/ML**: LangChain, Ollama (Phi-3:mini), FAISS Vector DB
- **Tools**: Robocopy, Git

## ?? Project Structure
`	ext
+-- ui/                 # Frontend Chatbot Interface
¦   +-- index.html      # Main UI structure
¦   +-- style.css       # Premium glassmorphism styling
¦   +-- script.js       # Chat logic & TTS integration
+-- college_ai/         # Backend Python API
    +-- api.py          # FastAPI server with RAG logic
    +-- ingest.py       # PDF processing & embedding script
    +-- data/           # Folder for PDF documents
    +-- db/             # FAISS Vector database storage
`

## ?? Getting Started

### 1. Backend Setup
1. Install [Ollama](https://ollama.com/) and pull the model:
   `ash
   ollama pull phi3:mini
   `
2. Navigate to college_ai folder and install dependencies:
   `ash
   pip install fastapi uvicorn langchain langchain-ollama faiss-cpu pypdf
   `
3. Add your college PDFs to college_ai/data/ and run ingestion:
   `ash
   python ingest.py
   `
4. Start the API server:
   `ash
   uvicorn api:app --host 0.0.0.0 --port 8000
   `

### 2. Frontend Setup
1. Simply open ui/index.html in any modern web browser.
2. Ensure the API_URL in script.js points to your backend IP.

## ?? Contributing
Feel free to fork this project and submit pull requests for any improvements or bug fixes!

## ?? License
This project is open-source and available under the MIT License.
