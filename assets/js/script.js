// Global variables
let servicesData = [];
let galleryData = [];
let contactsData = {};
let currentFilter = 'all';
let itemsPerPage = 8;
let currentPage = 1;

// Initialize AOS
AOS.init({
    duration: 1000,
    once: true,
    offset: 100
});

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    // Load data from JSON files
    loadData();
    
    // Initialize components
    initThemeToggle();
    initMobileMenu();
    initModals();
    initSmoothScrolling();
    initForms();
});

// Load data from JSON files
async function loadData() {
    try {
        // Load services data
        const servicesResponse = await fetch('assets/data/services.json');
        servicesData = await servicesResponse.json();
        renderServices();
        
        // Load gallery data
        const galleryResponse = await fetch('assets/data/gallery.json');
        galleryData = await galleryResponse.json();
        renderGalleryFilters();
        renderGallery();
        
        // Load contacts data
        const contactsResponse = await fetch('assets/data/contacts.json');
        contactsData = await contactsResponse.json();
        renderContacts();
        
        // Populate service options in forms
        populateServiceOptions();
        
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Render services
function renderServices() {
    const servicesGrid = document.getElementById('services-grid');
    if (!servicesGrid) return;
    
    servicesGrid.innerHTML = '';
    
    servicesData.forEach((service, index) => {
        const serviceCard = document.createElement('div');
        serviceCard.className = 'service-card';
        serviceCard.setAttribute('data-aos', 'flip-left');
        serviceCard.setAttribute('data-aos-delay', (index + 1) * 100);
        
        serviceCard.innerHTML = `
            <div class="service-icon">
                <img src="${service.icon}" alt="${service.title}">
            </div>
            <h3>${service.title}</h3>
            <p>${service.description}</p>
            <ul>
                ${service.features.map(feature => `<li>${feature}</li>`).join('')}
            </ul>
        `;
        
        servicesGrid.appendChild(serviceCard);
    });
}

// Render gallery filters
function renderGalleryFilters() {
    const galleryFilter = document.getElementById('gallery-filter');
    if (!galleryFilter) return;
    
    // Get unique categories
    const categories = ['all', ...new Set(galleryData.map(item => item.category))];
    
    galleryFilter.innerHTML = '';
    
    categories.forEach(category => {
        const filterBtn = document.createElement('button');
        filterBtn.className = `filter-btn ${category === 'all' ? 'active' : ''}`;
        filterBtn.setAttribute('data-filter', category);
        
        // Get category name from first item or use default names
        let categoryName;
        if (category === 'all') {
            categoryName = 'Все категории';
        } else {
            const categoryItem = galleryData.find(item => item.category === category);
            categoryName = categoryItem ? categoryItem.categoryName : category;
        }
        
        filterBtn.textContent = categoryName;
        filterBtn.addEventListener('click', () => filterGallery(category));
        
        galleryFilter.appendChild(filterBtn);
    });
}

// Filter gallery
function filterGallery(filter) {
    currentFilter = filter;
    currentPage = 1;
    
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    document.querySelector(`[data-filter="${filter}"]`).classList.add('active');
    
    renderGallery();
}

// Render gallery
function renderGallery() {
    const galleryGrid = document.getElementById('gallery-grid');
    if (!galleryGrid) return;
    
    // Filter items
    let filteredItems = currentFilter === 'all' 
        ? galleryData 
        : galleryData.filter(item => item.category === currentFilter);
    
    // Paginate items
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    const itemsToShow = filteredItems.slice(0, endIndex);
    
    galleryGrid.innerHTML = '';
    
    itemsToShow.forEach((item, index) => {
        const galleryItem = document.createElement('div');
        galleryItem.className = 'gallery-item';
        galleryItem.setAttribute('data-category', item.category);
        galleryItem.setAttribute('data-aos', 'zoom-in');
        galleryItem.setAttribute('data-aos-delay', (index % itemsPerPage + 1) * 100);
        
        galleryItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}">
            <div class="gallery-overlay">
                <h4>${item.title}</h4>
                <p>${item.description}</p>
                <button class="btn btn-small" onclick="openModal('order')">Заказать</button>
            </div>
        `;
        
        galleryGrid.appendChild(galleryItem);
    });
    
    // Update load more button
    const loadMoreBtn = document.getElementById('load-more-btn');
    if (loadMoreBtn) {
        if (endIndex >= filteredItems.length) {
            loadMoreBtn.style.display = 'none';
        } else {
            loadMoreBtn.style.display = 'block';
            loadMoreBtn.onclick = loadMoreItems;
        }
    }
}

// Load more items
function loadMoreItems() {
    currentPage++;
    renderGallery();
}

// Render contacts
function renderContacts() {
    const contactInfo = document.getElementById('contact-info');
    if (!contactInfo || !contactsData.contacts) return;
    
    contactInfo.innerHTML = '';
    
    contactsData.contacts.forEach(contact => {
        const contactItem = document.createElement('div');
        contactItem.className = 'contact-item';
        
        contactItem.innerHTML = `
            <div class="contact-icon">
                <i class="${contact.icon}"></i>
            </div>
            <div class="contact-details">
                <h4>${contact.title}</h4>
                ${contact.link ? 
                    `<a href="${contact.link}">${contact.value}</a>` : 
                    `<p>${contact.value}</p>`
                }
            </div>
        `;
        
        contactInfo.appendChild(contactItem);
    });
}

// Populate service options in forms
function populateServiceOptions() {
    const serviceSelects = document.querySelectorAll('#service, select[name="service"]');
    
    serviceSelects.forEach(select => {
        // Keep the first option (placeholder)
        const firstOption = select.querySelector('option[value=""]');
        select.innerHTML = '';
        if (firstOption) {
            select.appendChild(firstOption);
        }
        
        // Add service options
        servicesData.forEach(service => {
            const option = document.createElement('option');
            option.value = service.id;
            option.textContent = service.title;
            select.appendChild(option);
        });
    });
}

// Theme toggle
function initThemeToggle() {
    const themeSwitcher = document.getElementById('theme-switcher');
    const themeIcon = document.getElementById('theme-icon');
    
    if (!themeSwitcher) return;
    
    // Check for saved theme preference or default to dark
    const currentTheme = localStorage.getItem('theme') || 'dark';
    const isLight = currentTheme === 'light';
    
    document.body.classList.toggle('light-theme', isLight);
    themeSwitcher.checked = isLight;
    
    // Update icon
    if (themeIcon) {
        themeIcon.className = isLight ? 'fas fa-moon theme-icon' : 'fas fa-sun theme-icon';
    }
    
    // Listen to checkbox change instead of container click
    themeSwitcher.addEventListener('change', function() {
        const isLightTheme = this.checked;
        document.body.classList.toggle('light-theme', isLightTheme);
        
        // Update icon
        if (themeIcon) {
            themeIcon.className = isLightTheme ? 'fas fa-moon theme-icon' : 'fas fa-sun theme-icon';
        }
        
        // Save theme preference
        const theme = isLightTheme ? 'light' : 'dark';
        localStorage.setItem('theme', theme);
    });
}

// Mobile menu
function initMobileMenu() {
    const burger = document.getElementById('burger'); // Изменено с 'mobile-menu-btn'
    const navMenu = document.querySelector('.nav-menu');
    
    if (!burger || !navMenu) return;
    
    burger.addEventListener('click', function() {
        navMenu.classList.toggle('active');
        burger.classList.toggle('active');
    });
    
    // Close menu when clicking on links
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            burger.classList.remove('active');
        });
    });
}

// Modals
function initModals() {
    // Close modal when clicking on close button or outside
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('close') || e.target.classList.contains('modal')) {
            closeModal();
        }
    });
    
    // Close modal with Escape key
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
}

// Open modal
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

// Close modal
function closeModal() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
    document.body.style.overflow = 'auto';
}

// Smooth scrolling
function initSmoothScrolling() {
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offsetTop = target.offsetTop - 80; // Account for fixed navbar
                window.scrollTo({
                    top: offsetTop,
                    behavior: 'smooth'
                });
            }
        });
    });
}

// Forms
function initForms() {
    // Contact form
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', handleFormSubmit);
    }
    
    // Modal forms
    document.querySelectorAll('.modal-form').forEach(form => {
        form.addEventListener('submit', handleFormSubmit);
    });
}

// Handle form submission
function handleFormSubmit(e) {
    e.preventDefault();
    
    // Get form data
    const formData = new FormData(e.target);
    const data = Object.fromEntries(formData);
    
    // Here you would typically send the data to your server
    console.log('Form submitted:', data);
    
    // Show success message
    alert('Спасибо! Ваша заявка отправлена. Мы свяжемся с вами в ближайшее время.');
    
    // Reset form
    e.target.reset();
    
    // Close modal if it's a modal form
    if (e.target.classList.contains('modal-form')) {
        closeModal();
    }
}

// Navbar scroll effect
window.addEventListener('scroll', function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.style.background = 'rgba(10, 10, 10, 0.98)';
    } else {
        navbar.style.background = 'rgba(10, 10, 10, 0.95)';
    }
});

// Hero slider (if needed)
function initHeroSlider() {
    // Add hero slider functionality here if needed
    // This would depend on your specific slider implementation
}