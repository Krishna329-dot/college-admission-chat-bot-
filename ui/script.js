document.addEventListener('DOMContentLoaded', () => {
    const chatbotContainer = document.querySelector('.chatbot-container');
    const floatingBtn = document.getElementById('floatingBtn');
    const closeBtn = document.getElementById('closeBtn');
    const chatBody = document.getElementById('chatBody');
    const chatInput = document.getElementById('chatInput');
    const sendBtn = document.getElementById('sendBtn');
    const suggestionChips = document.querySelectorAll('.chip');
    const typingIndicator = document.getElementById('typingIndicator');
    const suggestionChipsContainer = document.getElementById('suggestionChips');

    // ✅ LOCAL API
    const API_URL = "http://127.0.0.1:8000/ask";

    function toggleChat() {
        chatbotContainer.classList.toggle('is-open');
        if (chatbotContainer.classList.contains('is-open')) {
            setTimeout(() => {
                chatInput.focus();
                scrollToBottom();
            }, 400);
        }
    }

    floatingBtn.addEventListener('click', toggleChat);
    closeBtn.addEventListener('click', toggleChat);

    function scrollToBottom() {
        chatBody.scrollTop = chatBody.scrollHeight;
    }

    async function addUserMessage(text) {
        if (!text.trim()) return;

        if (suggestionChipsContainer.style.display !== 'none') {
            suggestionChipsContainer.style.opacity = '0';
            setTimeout(() => {
                suggestionChipsContainer.style.display = 'none';
            }, 300);
        }

        const messageDiv = document.createElement('div');
        messageDiv.className = 'message user-message';
        messageDiv.innerHTML = `<div class="message-content">${escapeHTML(text)}</div>`;
        chatBody.insertBefore(messageDiv, typingIndicator);
        scrollToBottom();

        chatInput.value = '';
        showTypingIndicator();

        try {
            const response = await fetch(API_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ question: text })
            });

            const data = await response.json();
            hideTypingIndicator();

            addBotMessage(data.answer || "No response");

        } catch (error) {
            console.error(error);
            hideTypingIndicator();
            addBotMessage("❌ Cannot connect to backend");
        }
    }

    // 🔊 Text-to-Speech
    let currentAudio = null;
    let currentSpeakBtn = null;

    function speakText(text, btn) {
        // If already playing, stop it
        if (currentSpeakBtn === btn) {
            stopSpeaking();
            return;
        }

        // Stop any previous audio
        stopSpeaking();

        // Clean text
        const cleanText = text
            .replace(/<[^>]*>/g, '')
            .replace(/[❌⚠️🔊✅🤖📄🎉💾🧠✂️]/g, '')
            .trim();

        if (!cleanText) return;

        currentSpeakBtn = btn;
        btn.classList.add('speaking');
        btn.innerHTML = '<i class="fas fa-stop"></i>';

        // Method 1: Google Translate TTS (works reliably)
        // Limit to 200 chars for Google TTS URL
        const shortText = cleanText.substring(0, 200);
        const audioUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(shortText)}&tl=en&client=tw-ob`;

        currentAudio = new Audio(audioUrl);
        currentAudio.volume = 1;

        currentAudio.onended = () => resetBtn(btn);
        currentAudio.onerror = () => {
            console.log('Google TTS failed, trying Web Speech API...');
            // Fallback: Web Speech API
            tryWebSpeech(cleanText, btn);
        };

        currentAudio.play().catch(() => {
            console.log('Audio play blocked, trying Web Speech API...');
            tryWebSpeech(cleanText, btn);
        });
    }

    function tryWebSpeech(text, btn) {
        if (!('speechSynthesis' in window)) {
            resetBtn(btn);
            alert('TTS not supported in this browser');
            return;
        }

        speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = 'en-US';
        utterance.rate = 0.95;
        utterance.volume = 1;

        const voices = speechSynthesis.getVoices();
        if (voices.length > 0) {
            const voice = voices.find(v => v.lang.startsWith('en')) || voices[0];
            utterance.voice = voice;
        }

        utterance.onend = () => resetBtn(btn);
        utterance.onerror = () => resetBtn(btn);

        speechSynthesis.speak(utterance);
    }

    function stopSpeaking() {
        if (currentAudio) {
            currentAudio.pause();
            currentAudio.currentTime = 0;
            currentAudio = null;
        }
        speechSynthesis.cancel();
        if (currentSpeakBtn) {
            resetBtn(currentSpeakBtn);
        }
    }

    function resetBtn(btn) {
        btn.classList.remove('speaking');
        btn.innerHTML = '<i class="fas fa-volume-up"></i>';
        currentSpeakBtn = null;
    }

    function addBotMessage(text) {
        const messageDiv = document.createElement('div');
        messageDiv.className = 'message bot-message';
        messageDiv.innerHTML = `
            <div class="message-content">${text}</div>
            <button class="tts-btn" title="Listen to response">
                <i class="fas fa-volume-up"></i>
            </button>
        `;

        // Attach TTS click handler
        const ttsBtn = messageDiv.querySelector('.tts-btn');
        ttsBtn.addEventListener('click', () => speakText(text, ttsBtn));

        chatBody.insertBefore(messageDiv, typingIndicator);
        scrollToBottom();
    }

    function showTypingIndicator() {
        typingIndicator.classList.add('active');
    }

    function hideTypingIndicator() {
        typingIndicator.classList.remove('active');
    }

    function escapeHTML(str) {
        const div = document.createElement('div');
        div.innerText = str;
        return div.innerHTML;
    }

    sendBtn.addEventListener('click', () => {
        addUserMessage(chatInput.value);
    });

    chatInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            addUserMessage(chatInput.value);
        }
    });

    suggestionChips.forEach(chip => {
        chip.addEventListener('click', () => {
            addUserMessage(chip.innerText);
        });
    });
});