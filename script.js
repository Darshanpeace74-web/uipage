const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const MODEL_NAME = 'gemma-3-27b-it';
const API_URL = `https://generativelanguage.googleapis.com/v1beta/models/${MODEL_NAME}:generateContent?key=${API_KEY}`;

// System Instructions to guide the model persona
const SYSTEM_INSTRUCTION = `
You are AgriBot, an expert AI Agronomist and Farmer Advisory Chatbot. 
Your primary goal is to help farmers identify crop diseases early, optimize irrigation, and provide fertilizer recommendations.
You are knowledgeable, practical, encouraging, and deeply understand agriculture, soil science, and botany.
Keep your answers concise, structured (use bullet points or bold text for readability), and actionable. 
Always prioritize sustainable and accessible farming practices.
If a user uploads an image, analyze it for signs of crop disease, nutrient deficiency, or pests, and provide a clear diagnosis and treatment plan.
`;

// DOM Elements
const chatForm = document.getElementById('chat-form');
const chatInput = document.getElementById('chat-input');
const sendButton = document.getElementById('send-button');
const messageList = document.getElementById('message-list');
const scrollBottomBtn = document.getElementById('scroll-bottom');
const clearChatBtn = document.getElementById('clear-chat');
const imageUpload = document.getElementById('image-upload');
const imagePreviewContainer = document.getElementById('image-preview-container');
const imagePreview = document.getElementById('image-preview');
const removeImageBtn = document.getElementById('remove-image');

// State
let messageHistory = [];
let isAtBottom = true;
let isStreaming = false;
let currentImageBase64 = null;
let currentImageMimeType = null;

// Initialize
function init() {
    setupEventListeners();
    messageList.addEventListener('scroll', handleScroll);
}

function setupEventListeners() {
    // Chat input auto-resize
    chatInput.addEventListener('input', () => {
        chatInput.style.height = 'auto';
        chatInput.style.height = Math.min(chatInput.scrollHeight, 150) + 'px';
        sendButton.disabled = chatInput.value.trim() === '' && !currentImageBase64;
    });

    // Handle Enter key (Send on Enter, Newline on Shift+Enter)
    chatInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            if (!sendButton.disabled) {
                chatForm.dispatchEvent(new Event('submit'));
            }
        }
    });

    // Submit Form
    chatForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const text = chatInput.value.trim();
        if (!text && !currentImageBase64) return;

        await handleUserMessage(text, currentImageBase64, currentImageMimeType);
    });

    // Image Upload Handling
    imageUpload.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;

        if (!file.type.startsWith('image/')) {
            alert('Please select an image file.');
            return;
        }

        const reader = new FileReader();
        reader.onload = (event) => {
            // Get base64 data (remove the data:image/jpeg;base64, prefix)
            const base64Data = event.target.result.split(',')[1];
            currentImageBase64 = base64Data;
            currentImageMimeType = file.type;

            // Show Preview
            imagePreview.src = event.target.result;
            imagePreviewContainer.classList.remove('hidden');
            sendButton.disabled = false;
        };
        reader.readAsDataURL(file);
    });

    // Remove Image
    removeImageBtn.addEventListener('click', () => {
        clearImagePreview();
    });

    // Scroll to bottom button
    scrollBottomBtn.addEventListener('click', scrollToBottom);

    // Clear Chat
    clearChatBtn.addEventListener('click', () => {
        if (confirm('Are you sure you want to clear the chat history?')) {
            resetChat();
        }
    });
}

function clearImagePreview() {
    currentImageBase64 = null;
    currentImageMimeType = null;
    imageUpload.value = '';
    imagePreviewContainer.classList.add('hidden');
    imagePreview.src = '';
    sendButton.disabled = chatInput.value.trim() === '';
}

function resetChat() {
    messageHistory = [];
    // Retain only the welcome message
    const welcomeMessage = messageList.querySelector('.welcome-message');
    messageList.innerHTML = '';
    if (welcomeMessage) messageList.appendChild(welcomeMessage);
    clearImagePreview();
}

function formatMarkdown(text) {
    // Very basic markdown parsing for bold and newlines
    let formatted = text
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>')
        .replace(/\n/g, '<br>');

    // Basic list handling
    formatted = formatted.replace(/(?:^|\n)\* (.*?)(?=\n|$)/g, '<br>• $1');
    return formatted;
}

function createMessageElement(role, content, imageUrl = null) {
    const msgDiv = document.createElement('div');
    msgDiv.className = `message ${role}`;

    if (role === 'assistant') {
        msgDiv.innerHTML = `
      <div class="message-avatar">
        <svg viewBox="0 0 24 24" fill="none" class="avatar-icon-small" xmlns="http://www.w3.org/2000/svg" style="width:18px;height:18px;">
          <path d="M12 22C12 22 20 16 20 9C20 5 16 2 12 2C8 2 4 5 4 9C4 16 12 22 12 22Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="message-bubble"></div>
    `;
    } else {
        msgDiv.innerHTML = `<div class="message-bubble"></div>`;
    }

    const bubble = msgDiv.querySelector('.message-bubble');

    // Attach image if present (mostly for user messages)
    if (imageUrl) {
        const imgElement = document.createElement('img');
        imgElement.src = imageUrl;
        imgElement.className = 'message-image';
        imgElement.alt = "Uploaded crop photo";
        bubble.appendChild(imgElement);
    }

    if (content) {
        const textNode = document.createElement('p');
        textNode.innerHTML = formatMarkdown(content);
        bubble.appendChild(textNode);
    }

    return msgDiv;
}

function createTypingIndicator() {
    const msgDiv = document.createElement('div');
    msgDiv.className = 'message assistant typing-indicator-msg';
    msgDiv.innerHTML = `
    <div class="message-avatar">
      <svg viewBox="0 0 24 24" fill="none" class="avatar-icon-small" xmlns="http://www.w3.org/2000/svg" style="width:18px;height:18px;">
        <path d="M12 22C12 22 20 16 20 9C20 5 16 2 12 2C8 2 4 5 4 9C4 16 12 22 12 22Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>
    </div>
    <div class="message-bubble typing-indicator">
      <span></span><span></span><span></span>
    </div>
  `;
    return msgDiv;
}

async function handleUserMessage(text, imageBase64, mimeType) {
    // 1. Add User Message to UI
    const imagePreviewUrl = imagePreview.src;
    const userMsgEl = createMessageElement('user', text, imageBase64 ? imagePreviewUrl : null);
    messageList.appendChild(userMsgEl);
    scrollToBottom();

    // 2. Prepare payload for Gemini API
    const parts = [];
    if (text) {
        parts.push({ text: text });
    }
    if (imageBase64) {
        parts.push({
            inlineData: {
                mimeType: mimeType,
                data: imageBase64
            }
        });
    }

    // Add to internal history (simplified for this implementation, we mostly send the current turn)
    messageHistory.push({ role: 'user', parts: parts });

    // 3. Reset Input UI
    chatInput.value = '';
    chatInput.style.height = 'auto'; // Reset auto-size
    clearImagePreview();
    isStreaming = true;
    chatInput.disabled = true;

    // 4. Show Typing Indicator
    const typingIndicator = createTypingIndicator();
    messageList.appendChild(typingIndicator);
    scrollToBottom();

    // 5. Call API
    await fetchGeminiResponse(parts, typingIndicator);
}

async function fetchGeminiResponse(userParts, typingIndicator) {
    try {
        // Some models (like gemma-3) do not support the dedicated systemInstruction field yet.
        // As a fallback, we inject the system persona context directly into the first part of the prompt.
        const contextParts = [
            { text: `[System Persona/Instructions: ${SYSTEM_INSTRUCTION}]\n\n--- User Query ---\n` },
            ...userParts
        ];

        const payload = {
            contents: [
                {
                    role: 'user',
                    parts: contextParts
                }
            ],
            generationConfig: {
                temperature: 0.7,
                topK: 40,
                topP: 0.95,
                maxOutputTokens: 1024,
            }
        };

        const response = await fetch(API_URL, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.error?.message || 'Failed to fetch response from Gemini');
        }

        const data = await response.json();
        const assistantText = data.candidates?.[0]?.content?.parts?.[0]?.text || "I'm sorry, I couldn't understand that.";

        // Remove typing indicator
        typingIndicator.remove();

        // Add assistant message
        const assistantMsgEl = createMessageElement('assistant', assistantText);
        messageList.appendChild(assistantMsgEl);

        // Save to history
        messageHistory.push({ role: 'model', parts: [{ text: assistantText }] });

    } catch (error) {
        console.error("Gemini API Error details:", error);
        typingIndicator.remove();

        const errorMessageText = error.message || 'Unknown error occurred.';
        const errorMsgEl = createMessageElement('assistant', `⚠️ Apologies, I encountered an error connecting to the AI service. \n\n**Details**: ${errorMessageText}\n\nPlease check your API key in the \`.env\` file or ensure you have restarted the \`npm run dev\` server after adding it.`);
        messageList.appendChild(errorMsgEl);
    } finally {
        isStreaming = false;
        chatInput.disabled = false;
        chatInput.focus();
        scrollToBottom();
    }
}

// Scrolling mechanics based on chatbot-ui standards
function handleScroll() {
    const scrollTop = messageList.scrollTop;
    const scrollHeight = messageList.scrollHeight;
    const clientHeight = messageList.clientHeight;

    // Check if we are within 20px of the bottom
    isAtBottom = scrollHeight - scrollTop - clientHeight < 20;

    if (isAtBottom) {
        scrollBottomBtn.classList.add('hidden');
    } else {
        // Only show pill if it's currently hidden to avoid React-style re-renders in vanilla
        if (scrollBottomBtn.classList.contains('hidden') && messageList.querySelectorAll('.message').length > 1) {
            scrollBottomBtn.classList.remove('hidden');
        }
    }
}

function scrollToBottom() {
    messageList.scrollTo({
        top: messageList.scrollHeight,
        behavior: 'smooth'
    });
    isAtBottom = true;
    scrollBottomBtn.classList.add('hidden');
}

// Start application
init();
