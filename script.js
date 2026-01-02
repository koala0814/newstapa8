// Google Cloud Translation API Configuration
const API_KEY = 'YOUR_API_KEY_HERE'; // REPLACE WITH YOUR REAL API KEY
const API_URL = 'https://translation.googleapis.com/language/translate/v2';

// State to track current language
let currentLang = 'mn'; // 'mn' = Mongolian, 'en' = English

// ======================
// MOBILE MENU & NAVIGATION (KEEP YOUR EXISTING CODE)
// ======================
document.addEventListener('DOMContentLoaded', function() {
    // ... [KEEP ALL YOUR EXISTING MOBILE MENU AND NAVIGATION CODE HERE] ...
    
    // ======================
    // TRANSLATE BUTTON - NEW API VERSION
    // ======================
    const translateBtn = document.getElementById('translateBtn');
    
    if (translateBtn) {
        translateBtn.addEventListener('click', async function() {
            try {
                // Show loading state
                const originalText = translateBtn.querySelector('.btn-text').textContent;
                translateBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i><span class="btn-text">...</span>';
                translateBtn.disabled = true;
                
                // Determine target language
                const targetLang = (currentLang === 'mn') ? 'en' : 'mn';
                
                // Get all text content from the active section
                const activeSection = document.querySelector('.section.active');
                if (!activeSection) {
                    throw new Error('No active section found');
                }
                
                // Translate the content
                await translateSection(activeSection, targetLang);
                
                // Update UI state
                currentLang = targetLang;
                updateTranslateButton(translateBtn, targetLang);
                
                // Show success message briefly
                showMessage(`Translated to ${targetLang === 'en' ? 'English' : 'Mongolian'}`, 'success');
                
            } catch (error) {
                console.error('Translation failed:', error);
                showMessage('Translation failed. Please check your API key and connection.', 'error');
                // Reset button on error
                updateTranslateButton(translateBtn, currentLang);
            } finally {
                translateBtn.disabled = false;
            }
        });
    }
});

// ======================
// CORE TRANSLATION FUNCTION
// ======================
async function translateSection(sectionElement, targetLang) {
    // Define elements to translate (avoid translating buttons, nav, etc.)
    const selectors = 'h1, h2, h3, h4, h5, h6, p, span:not(.btn-text):not(.logo-text), li, td, th, .article-text, .video-title, .section-subtitle';
    const elements = sectionElement.querySelectorAll(selectors);
    
    // Extract text content
    const texts = Array.from(elements).map(el => el.textContent.trim()).filter(text => text.length > 0);
    
    if (texts.length === 0) {
        console.warn('No text found to translate');
        return;
    }
    
    // Prepare API request
    const requestBody = {
        q: texts,
        target: targetLang,
        source: currentLang,
        format: 'text'
    };
    
    // Call Google Cloud Translation API
    const response = await fetch(`${API_URL}?key=${API_KEY}`, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
    });
    
    if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`API Error: ${errorData.error?.message || response.statusText}`);
    }
    
    const data = await response.json();
    
    // Apply translations back to elements
    if (data.data && data.data.translations) {
        data.data.translations.forEach((translation, index) => {
            if (elements[index]) {
                elements[index].textContent = translation.translatedText;
            }
        });
    }
}

// ======================
// HELPER FUNCTIONS
// ======================
function updateTranslateButton(button, targetLang) {
    if (targetLang === 'en') {
        button.querySelector('.btn-text').textContent = 'Монгол';
        button.title = "Switch back to Mongolian";
    } else {
        button.querySelector('.btn-text').textContent = 'English';
        button.title = "Translate to English";
    }
    // Remove spinner if present
    const spinner = button.querySelector('.fa-spinner');
    if (spinner) {
        spinner.replaceWith('<i class="fas fa-language"></i>');
    }
}

function showMessage(text, type = 'info') {
    // Remove any existing message
    const existingMsg = document.getElementById('custom-translate-message');
    if (existingMsg) existingMsg.remove();
    
    // Create message element
    const msgEl = document.createElement('div');
    msgEl.id = 'custom-translate-message';
    msgEl.textContent = text;
    msgEl.style.cssText = `
        position: fixed;
        top: 70px;
        right: 20px;
        background: ${type === 'error' ? '#f44336' : type === 'success' ? '#4CAF50' : '#2196F3'};
        color: white;
        padding: 12px 20px;
        border-radius: 4px;
        z-index: 10000;
        box-shadow: 0 2px 10px rgba(0,0,0,0.2);
        font-size: 14px;
        max-width: 300px;
    `;
    
    document.body.appendChild(msgEl);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (msgEl.parentNode) {
            msgEl.style.opacity = '0';
            msgEl.style.transition = 'opacity 0.3s';
            setTimeout(() => msgEl.remove(), 300);
        }
    }, 3000);
}