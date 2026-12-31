// Newsletter form submission handlers
document.addEventListener('DOMContentLoaded', function() {
    const newsletterForm = document.getElementById('newsletterForm');
    const newsletterFormBottom = document.getElementById('newsletterFormBottom');
    const newsletterFormGhostwriting = document.getElementById('newsletterFormGhostwriting');
    const emailInput = document.getElementById('emailInput');
    const emailInputBottom = document.getElementById('emailInputBottom');
    const emailInputGhostwriting = document.getElementById('emailInputGhostwriting');
    
    // ConvertKit Configuration
    // Get ConvertKit form ID from data attribute or use default
    const convertKitFormIdFromAttr = document.body ? document.body.getAttribute('data-convertkit-form-id') : null;
    const CONVERTKIT_FORM_ID = convertKitFormIdFromAttr || (typeof window !== 'undefined' && window.CONVERTKIT_FORM_ID) || 'YOUR_FORM_ID';
    const CONVERTKIT_API_KEY = (typeof window !== 'undefined' && window.CONVERTKIT_API_KEY) || 'YOUR_API_KEY';
    
    const formMessage = document.getElementById('formMessage');
    const formMessageBottom = document.getElementById('formMessageBottom');
    const formMessageGhostwriting = document.getElementById('formMessageGhostwriting');
    const articleUnlockForm = document.getElementById('articleUnlockForm');
    const articleEmailInput = document.getElementById('articleEmail');
    const articleUnlockMessage = document.getElementById('articleUnlockMessage');
    const articleBody = document.getElementById('articleBody');
    const articleLockOverlay = document.getElementById('articleLockOverlay');
    const articleUnlockKey = articleBody ? articleBody.getAttribute('data-unlock-key') : null;
    const articleUnlockStorageKey = articleUnlockKey ? `andrei_unlock_${articleUnlockKey}` : null;

    // Top form handler
    if (newsletterForm) {
        newsletterForm.addEventListener('submit', function(e) {
            e.preventDefault();
            handleConvertKitSubmission(emailInput, formMessage, CONVERTKIT_FORM_ID, CONVERTKIT_API_KEY);
        });
    }

    // Bottom form handler
    if (newsletterFormBottom) {
        newsletterFormBottom.addEventListener('submit', function(e) {
            e.preventDefault();
            handleConvertKitSubmission(emailInputBottom, formMessageBottom, CONVERTKIT_FORM_ID, CONVERTKIT_API_KEY);
        });
    }

    // Ghostwriting page form handler
    if (newsletterFormGhostwriting) {
        newsletterFormGhostwriting.addEventListener('submit', function(e) {
            e.preventDefault();
            handleConvertKitSubmission(emailInputGhostwriting, formMessageGhostwriting, CONVERTKIT_FORM_ID, CONVERTKIT_API_KEY);
        });
    }

    // Check if user is a subscriber - if so, unlock all articles automatically
    if (localStorage.getItem('andrei_subscriber') === 'true') {
        unlockArticleBody();
    }
    
    // Article unlock handler (for per-article unlock)
    if (articleUnlockStorageKey && localStorage.getItem(articleUnlockStorageKey) === 'true') {
        unlockArticleBody();
    }

    // Dan Koe-style "Load more" on homepage letter archive
    const loadMoreBtn = document.getElementById('loadMoreLetters');
    const archiveGrid = document.getElementById('letterArchiveGrid');
    if (loadMoreBtn && archiveGrid) {
        const extraCards = archiveGrid.querySelectorAll('[data-archive-extra]');
        if (extraCards.length > 0) {
            loadMoreBtn.hidden = false;
            loadMoreBtn.addEventListener('click', function() {
                archiveGrid.classList.add('is-expanded');
                loadMoreBtn.hidden = true;
            });
        }
    }

    if (articleUnlockForm) {
        articleUnlockForm.addEventListener('submit', function(e) {
            e.preventDefault();
            if (!articleEmailInput) return;

            const email = articleEmailInput.value.trim();

            if (!email) {
                showMessage(articleUnlockMessage, 'Please enter your email address.', 'error');
                return;
            }

            if (!isValidEmail(email)) {
                showMessage(articleUnlockMessage, 'Please enter a valid email address.', 'error');
                return;
            }

            unlockArticleBody();

            showMessage(articleUnlockMessage, 'Unlocked! Enjoy the full breakdown.', 'success');
            setTimeout(() => {
                clearMessage(articleUnlockMessage);
            }, 4000);
            articleEmailInput.value = '';
        });
    }

    document.querySelectorAll('[data-scroll-target]').forEach(button => {
        button.addEventListener('click', () => {
            const targetSelector = button.getAttribute('data-scroll-target');
            if (!targetSelector) return;
            const target = document.querySelector(targetSelector);
            if (target) {
                target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
        });
    });

    // Keep newsletter anchor links for smooth scrolling
    // No need to rewrite them anymore since we're using ConvertKit

    function unlockArticleBody() {
        if (!articleBody) return;
        articleBody.classList.remove('locked');
        if (articleLockOverlay) {
            articleLockOverlay.style.display = 'none';
        }
        if (articleUnlockStorageKey) {
            localStorage.setItem(articleUnlockStorageKey, 'true');
        }
    }
});

function getConvertKitRedirectUrl(email) {
    const giveawayUrl = (typeof window !== 'undefined' && window.GIVEAWAY_FORM_URL)
        ? String(window.GIVEAWAY_FORM_URL).trim()
        : '';
    const isHomeGiveaway = typeof document !== 'undefined'
        && document.body
        && document.body.classList.contains('home-page')
        && !document.body.classList.contains('letters-archive-page');
    const redirectUrl = (isHomeGiveaway && giveawayUrl)
        ? giveawayUrl
        : ((typeof window !== 'undefined' && window.CONVERTKIT_REDIRECT_URL) || null);
    if (!redirectUrl) return null;

    try {
        const url = new URL(redirectUrl);
        if (email) {
            url.searchParams.set('email', email);
        }
        return url.toString();
    } catch (error) {
        return redirectUrl;
    }
}

function isKitLandingRedirect(url) {
    if (!url) return false;

    try {
        const hostname = new URL(url).hostname;
        return hostname.endsWith('kit.com') || hostname.includes('convertkit.com');
    } catch (error) {
        return false;
    }
}

// Handle ConvertKit form submission
function handleConvertKitSubmission(emailInput, messageElement, formId, apiKey) {
    const email = emailInput.value.trim();
    
    if (!email) {
        showMessage(messageElement, 'Please enter your email address.', 'error');
        return;
    }
    
    if (!isValidEmail(email)) {
        showMessage(messageElement, 'Please enter a valid email address.', 'error');
        return;
    }

    const redirectUrl = getConvertKitRedirectUrl(email);

    // Kit landing pages handle subscription + lead magnet delivery
    if (redirectUrl && isKitLandingRedirect(redirectUrl)) {
        localStorage.setItem('andrei_subscriber', 'true');
        showMessage(messageElement, 'Taking you to your free ebook...', 'success');
        emailInput.disabled = true;
        setTimeout(() => {
            window.location.href = redirectUrl;
        }, 400);
        return;
    }
    
    // Check if ConvertKit is configured
    if (formId === 'YOUR_FORM_ID' || apiKey === 'YOUR_API_KEY') {
        showMessage(messageElement, 'ConvertKit is not configured. Please add your Form ID and API Key.', 'error');
        console.error('ConvertKit not configured. Please set CONVERTKIT_FORM_ID and CONVERTKIT_API_KEY.');
        return;
    }
    
    // Show loading state
    showMessage(messageElement, 'Subscribing...', 'loading');
    emailInput.disabled = true;
    
    // ConvertKit API endpoint
    // For public forms, we can use the form's public endpoint
    // Alternative: Use the API endpoint with api_key as query parameter
    const convertKitUrl = `https://api.convertkit.com/v3/forms/${formId}/subscribe`;
    
    // Submit to ConvertKit
    // Note: For public forms, you can also use the form's embed URL
    // But using API gives more control
    fetch(convertKitUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            api_key: apiKey,
            email: email,
        })
    })
    .then(response => response.json())
    .then(data => {
        if (data.subscription) {
            // Mark user as subscriber in localStorage - this unlocks all articles
            localStorage.setItem('andrei_subscriber', 'true');
            
            showMessage(messageElement, 'Thank you for subscribing! Redirecting...', 'success');
            emailInput.value = '';
            
            if (redirectUrl) {
                // Redirect to thank-you page or lead magnet after 1.5 seconds
                setTimeout(() => {
                    window.location.href = redirectUrl;
                }, 1500);
            } else {
                // No redirect - just show success message
                showMessage(messageElement, 'Thank you for subscribing! Check your email to confirm. You now have access to all articles!', 'success');
                setTimeout(() => {
                    clearMessage(messageElement);
                }, 5000);
            }
        } else {
            throw new Error(data.error || 'Subscription failed');
        }
    })
    .catch(error => {
        console.error('ConvertKit subscription error:', error);
        showMessage(messageElement, 'Something went wrong. Please try again later.', 'error');
        
        // Reset form after 3 seconds
        setTimeout(() => {
            clearMessage(messageElement);
        }, 3000);
    })
    .finally(() => {
        emailInput.disabled = false;
    });
}

// Legacy function for backward compatibility (if needed)
function handleFormSubmission(emailInput, messageElement) {
    handleConvertKitSubmission(emailInput, messageElement, 'YOUR_FORM_ID', 'YOUR_API_KEY');
}

// Show message
function showMessage(element, message, type) {
    if (!element) return;
    
    element.textContent = message;
    element.className = `form-message ${type}`;
    element.style.display = 'block';
}

// Clear message
function clearMessage(element) {
    if (!element) return;
    
    element.textContent = '';
    element.className = 'form-message';
    element.style.display = 'none';
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Smooth scroll for anchor links
(function() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            const href = this.getAttribute('href');
            // Allow normal behavior for placeholders
            if (href === '#') return;
            
            e.preventDefault();
            const target = document.querySelector(href);
            if (target) {
                const offsetTop = target.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
})();

// Make resource cover images act like their card buttons
document.addEventListener('DOMContentLoaded', function() {
    const resourceCards = document.querySelectorAll('.resource-card');
    resourceCards.forEach(card => {
        // Password-gated product — handled separately
        if (card.id === 'x-growth-access-card') return;

        const button = card.querySelector('.resource-button');
        const coverImage = card.querySelector('img');
        if (!button || !coverImage) return;

        coverImage.style.cursor = 'pointer';

        coverImage.addEventListener('click', function(e) {
            e.preventDefault();
            button.click();
        });
    });
});

// Product filtering (if filter buttons are added in the future)
function filterProducts(category) {
    const products = document.querySelectorAll('.resource-card');
    products.forEach(product => {
        if (category === 'all') {
            product.style.display = 'block';
        } else if (category === 'free' && product.classList.contains('free')) {
            product.style.display = 'block';
        } else if (category === 'paid' && product.classList.contains('paid')) {
            product.style.display = 'block';
        } else {
            product.style.display = 'none';
        }
    });
}

// Optional: Add countdown timer for offers
function initOfferCountdown() {
    const countdownElements = document.querySelectorAll('.offer-countdown');
    countdownElements.forEach(element => {
        const endDate = new Date(element.getAttribute('data-end')).getTime();
        
        const timer = setInterval(() => {
            const now = new Date().getTime();
            const distance = endDate - now;
            
            if (distance < 0) {
                element.textContent = 'Offer Expired';
                clearInterval(timer);
                return;
            }
            
            const days = Math.floor(distance / (1000 * 60 * 60 * 24));
            const hours = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
            const minutes = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
            
            element.textContent = `${days}d ${hours}h ${minutes}m remaining`;
        }, 1000);
    });
}

// Initialize countdown on page load if countdown elements exist
document.addEventListener('DOMContentLoaded', function() {
    if (document.querySelectorAll('.offer-countdown').length > 0) {
        initOfferCountdown();
    }
});

// Remove Aesthetic Writing and X Growth System product cards from article pages
function removeUnwantedProductCards() {
    const productCards = document.querySelectorAll('.article-product-card');
    let removed = 0;
    
    productCards.forEach(card => {
        const title = card.querySelector('h3');
        if (title) {
            const titleText = title.textContent.trim();
            // Remove cards with these exact titles or partial matches
            if (titleText.includes('Aesthetic Writing') || 
                titleText.includes('X Growth System') ||
                titleText === 'Aesthetic Writing' || 
                titleText === 'The X Growth System') {
                card.style.display = 'none';
                card.remove();
                removed++;
            }
        }
    });
    
    // Also check by description text as backup
    if (removed === 0) {
        productCards.forEach(card => {
            const description = card.querySelector('p');
            if (description) {
                const descText = description.textContent.trim();
                if (descText.includes('70M organic impressions') || 
                    descText.includes('18,100 followers') ||
                    descText.includes('44K followers') ||
                    descText.includes('6-figure business in 18 months')) {
                    card.style.display = 'none';
                    card.remove();
                }
            }
        });
    }
}

// Run product card removal on all pages
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', function() {
        removeUnwantedProductCards();
        // Run again after a delay to catch dynamically loaded content
        setTimeout(removeUnwantedProductCards, 100);
        setTimeout(removeUnwantedProductCards, 500);
    });
} else {
    removeUnwantedProductCards();
    setTimeout(removeUnwantedProductCards, 100);
    setTimeout(removeUnwantedProductCards, 500);
}

// The 0 to 1K X System — product card always opens sales landing
document.addEventListener('DOMContentLoaded', function initProductAccess() {
    function getLandingUrl() {
        if (location.protocol === 'file:') {
            return 'file:///D:/Website/0-to-1K-X-System/LANDING.html';
        }
        return (location.origin || '') + '/0-to-1K-X-System/LANDING.html';
    }

    const card = document.getElementById('x-growth-access-card');
    if (!card) return;

    card.addEventListener('click', function(e) {
        e.preventDefault();
        window.location.href = getLandingUrl();
    });
});
