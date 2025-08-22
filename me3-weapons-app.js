// Application state
let weaponsData = [];
let weaponsIMGs = [];
let selectedWeapons = [];
let selectedProperties = [
    'Weight I',
    'Base Projectile Damage I',
    'Magazine',
    'Rate of Fire (Rounds per Minute)',
    'Reload Duration (seconds)',
    'Shield Damage Modifier',
    'Barrier Damage Modifier',
    'Armour Damage Modifier'
];

// Get weapon icon based on category
function getWeaponIcon(category) {
    const icons = {
        'Sub Machine Gun': '🔫',
        'Heavy Pistol': '🔫',
        'Assault Rifle': '🔫',
        'Shotgun': '💥',
        'Sniper Rifle': '🎯'
    };
    return icons[category] || '🔫';
}

weaponsIMGs = ME3_Weapons_Image_DB;
weaponsData = ME3_Weapons_Data_DB.weapons;
for (const item of weaponsData) {
    for (const key in weaponsIMGs) {
        if (key.includes(item.name)) { item.image = weaponsIMGs[key]; break; }
    }
}
initializeApp();

// Initialize the application
function initializeApp() {
    populateCategoryFilter();
    renderWeaponsList();
    setupEventListeners();
}

// Populate category filter
function populateCategoryFilter() {
    const categories = [...new Set(weaponsData.map(w => w.category))];
    const select = document.getElementById('categoryFilter');
    select.innerHTML = '<option value="">All Categories</option>';
    categories.forEach(cat => {
        const option = document.createElement('option');
        option.value = cat;
        option.textContent = cat;
        select.appendChild(option);
    });
}

// Filter weapons
function getFilteredWeapons() {
    let filtered = [...weaponsData];
    
    const category = document.getElementById('categoryFilter').value;
    if (category) {
        filtered = filtered.filter(w => w.category === category);
    }
    
    const search = document.getElementById('searchFilter').value.toLowerCase();
    if (search) {
        filtered = filtered.filter(w => 
            w.name.toLowerCase().includes(search) ||
            w.category.toLowerCase().includes(search)
        );
    }
    
    const sortBy = document.getElementById('sortBy').value;
    filtered.sort((a, b) => {
        switch(sortBy) {
            case 'name':
                return a.name.localeCompare(b.name);
            case 'damage':
                return (b.properties['Base Projectile Damage I'] || 0) - 
                        (a.properties['Base Projectile Damage I'] || 0);
            case 'weight':
                return (a.properties['Weight I'] || 0) - 
                        (b.properties['Weight I'] || 0);
            case 'magazine':
                return (b.properties['Magazine'] || 0) - 
                        (a.properties['Magazine'] || 0);
            case 'rof':
                return (b.properties['Rate of Fire (Rounds per Minute)'] || 0) - 
                        (a.properties['Rate of Fire (Rounds per Minute)'] || 0);
            default:
                return 0;
        }
    });
    
    return filtered;
}

// Render weapons list
function renderWeaponsList() {
    const container = document.getElementById('weaponsList');
    const weapons = getFilteredWeapons();
    
    if (weapons.length === 0) {
        container.innerHTML = '<div class="no-selection">No weapons found</div>';
        return;
    }
    
    container.innerHTML = '';
    weapons.forEach(weapon => {
        const div = document.createElement('div');
        div.className = 'weapon-item';
        if (selectedWeapons.some(w => w.name === weapon.name)) {
            div.classList.add('selected');
        }
        
        div.innerHTML = `
            <div class="weapon-image">
                ${weapon.image 
                    ? `<img src="${weapon.image}" alt="${weapon.name}">` 
                    : `<span class="weapon-icon">${getWeaponIcon(weapon.category)}</span>`}
            </div>
            <div class="weapon-info">
                <div class="weapon-name">${weapon.name}</div>
                <div class="weapon-category">${weapon.category}</div>
                <div class="weapon-stats">
                    DMG: ${weapon.properties['Base Projectile Damage I'] || 'N/A'} | 
                    MAG: ${weapon.properties['Magazine'] || 'N/A'} | 
                    ROF: ${weapon.properties['Rate of Fire (Rounds per Minute)'] || 'N/A'}
                </div>
            </div>
        `;
        
        div.addEventListener('click', () => selectWeapon(weapon));
        container.appendChild(div);
    });
}

// Select weapon
function selectWeapon(weapon) {
    const index = selectedWeapons.findIndex(w => w.name === weapon.name);
    
    if (index > -1) {
        selectedWeapons.splice(index, 1);
    } else if (selectedWeapons.length < 2) {
        selectedWeapons.push(weapon);
    }
    
    updateCompareButton();
    renderWeaponsList();
    
    if (selectedWeapons.length === 2) {
        showComparison();
    }
}

// Update compare button
function updateCompareButton() {
    const btn = document.getElementById('compareBtn');
    btn.textContent = `Compare Selected (${selectedWeapons.length}/2)`;
    btn.disabled = selectedWeapons.length !== 2;
}

// Show comparison
function showComparison() {
    const panel = document.getElementById('comparisonPanel');
    
    if (selectedWeapons.length !== 2) {
        panel.innerHTML = '<div class="no-selection">Select two weapons to compare their stats</div>';
        return;
    }
    
    const [weapon1, weapon2] = selectedWeapons;
    
    let html = `
        <div class="comparison-header">
            <div class="weapon-header">
                <h3>${weapon1.name}</h3>
                <div class="weapon-category">${weapon1.category}</div>
                <div class="weapon-header-image">
                    ${weapon1.image 
                        ? `<img src="${weapon1.image}" alt="${weapon1.name}">` 
                        : `<span class="weapon-icon" style="font-size: 36px;">${getWeaponIcon(weapon1.category)}</span>`}
                </div>
            </div>
            <div class="weapon-header">
                <h3>${weapon2.name}</h3>
                <div class="weapon-category">${weapon2.category}</div>
                <div class="weapon-header-image">
                    ${weapon2.image 
                        ? `<img src="${weapon2.image}" alt="${weapon2.name}">` 
                        : `<span class="weapon-icon" style="font-size: 36px;">${getWeaponIcon(weapon2.category)}</span>`}
                </div>
            </div>
        </div>
        
        <div class="comparison-properties">
            <div class="property-row" style="font-weight: bold; background: rgba(0, 212, 255, 0.1);">
                <div class="property-name">Property</div>
                <div class="property-value">${weapon1.name}</div>
                <div class="property-value">${weapon2.name}</div>
            </div>
    `;
    
    selectedProperties.forEach(prop => {
        const val1 = weapon1.properties[prop];
        const val2 = weapon2.properties[prop];
        
        let class1 = 'property-value';
        let class2 = 'property-value';
        
        if (typeof val1 === 'number' && typeof val2 === 'number') {
            const lowerIsBetter = prop.toLowerCase().includes('weight') || 
                                prop.toLowerCase().includes('reload');
            
            if (val1 === val2) {
                class1 += ' value-equal';
                class2 += ' value-equal';
            } else if (lowerIsBetter) {
                class1 += val1 < val2 ? ' value-better' : ' value-worse';
                class2 += val2 < val1 ? ' value-better' : ' value-worse';
            } else {
                class1 += val1 > val2 ? ' value-better' : ' value-worse';
                class2 += val2 > val1 ? ' value-better' : ' value-worse';
            }
        }
        
        html += `
            <div class="property-row">
                <div class="property-name">${prop}</div>
                <div class="${class1}">${val1 !== undefined ? val1 : 'N/A'}</div>
                <div class="${class2}">${val2 !== undefined ? val2 : 'N/A'}</div>
            </div>
        `;
    });
    
    html += '</div>';
    panel.innerHTML = html;
}

// Setup event listeners
function setupEventListeners() {
    document.getElementById('categoryFilter').addEventListener('change', renderWeaponsList);
    document.getElementById('searchFilter').addEventListener('input', renderWeaponsList);
    document.getElementById('sortBy').addEventListener('change', renderWeaponsList);
    
    document.getElementById('clearSelection').addEventListener('click', () => {
        selectedWeapons = [];
        updateCompareButton();
        renderWeaponsList();
        showComparison();
    });
    
    document.getElementById('compareBtn').addEventListener('click', showComparison);
}

let rustTheme = {
    /* Theme Swap Colors */
    "--theme-swap-base": "#00d4ff",
    "--theme-swap-dark": "#0099cc",


    /* Primary Brand Colors */
    "--primary-brand": "#c5531a",
    "--primary-brand-dark": "#a0421a",

    /* Background Colors */
    "--bg-gradient-start": "#140504",
    "--bg-gradient-end": "#350101",
    "--bg-overlay-light": "rgba(129, 21, 0, 0.1)",
    "--bg-overlay-dark": "rgba(20, 5, 4, 0.3)",
    "--bg-overlay-darker": "rgba(85, 11, 0, 0.5)",
    "--bg-warning": "rgba(197, 83, 26, 0.15)",

    /* Text Colors */
    "--text-primary": "#e0c0a0",
    "--text-secondary": "#b08060",
    "--text-tertiary": "#906550",
    "--text-white": "#ffffff",

    /* Status Colors */
    "--status-success": "#4a8a3a",
    "--status-error": "#cc4444",
    "--status-warning": "#d49940",

    /* Interactive States */
    "--disabled": "#553322",
    "--hover-overlay": "rgba(197, 83, 26, 0.15)",
    "--selected-overlay": "rgba(197, 83, 26, 0.25)",
    "--focus-overlay": "rgba(197, 83, 26, 0.08)",

    /* Border Colors */
    "--border-primary": "rgba(197, 83, 26, 0.4)",
    "--border-secondary": "rgba(197, 83, 26, 0.25)",
    "--border-light": "rgba(255, 200, 150, 0.15)",
    "--border-warning": "rgba(212, 153, 64, 0.4)",

    /* Shadow/Glow Colors */
    "--glow-primary": "rgba(197, 83, 26, 0.6)",
    "--glow-secondary": "rgba(197, 83, 26, 0.4)",

    /* Scrollbar Colors */
    "--scrollbar-track": "rgba(53, 1, 1, 0.5)",
    "--scrollbar-thumb": "rgba(197, 83, 26, 0.4)",
    "--scrollbar-thumb-hover": "rgba(197, 83, 26, 0.6)",
};

let cyanTheme = {
    /* Theme Swap Colors */
    "--theme-swap-base": "#c5531a",
    "--theme-swap-dark": "#a0421a",

    /* Primary Brand Colors */
    "--primary-brand": "#00d4ff",
    "--primary-brand-dark": "#0099cc",
    
    /* Background Colors */
    "--bg-gradient-start": "#0a0e27",
    "--bg-gradient-end": "#1a1f3a",
    "--bg-overlay-light": "rgba(0, 212, 255, 0.075)",
    "--bg-overlay-dark": "rgba(0, 23, 30, 0.3)",
    "--bg-overlay-darker": "rgba(0, 114, 153, 0.3)",
    "--bg-warning": "rgba(255, 255, 0, 0.1)",
    
    /* Text Colors */
    "--text-primary": "#e0e0e0",
    "--text-secondary": "#888888",
    "--text-tertiary": "#aaaaaa",
    "--text-white": "#ffffff",
    
    /* Status Colors */
    "--status-success": "#00ff00",
    "--status-error": "#ff6666",
    "--status-warning": "#ffff99",
    
    /* Interactive States */
    "--disabled": "#556267",
    "--hover-overlay": "rgba(0, 212, 255, 0.1)",
    "--selected-overlay": "rgba(0, 212, 255, 0.2)",
    "--focus-overlay": "rgba(0, 212, 255, 0.05)",
    
    /* Border Colors */
    "--border-primary": "rgba(0, 212, 255, 0.3)",
    "--border-secondary": "rgba(0, 212, 255, 0.2)",
    "--border-light": "rgba(255, 255, 255, 0.1)",
    "--border-warning": "rgba(255, 255, 0, 0.3)",
    
    /* Shadow/Glow Colors */
    "--glow-primary": "rgba(0, 212, 255, 0.5)",
    "--glow-secondary": "rgba(0, 212, 255, 0.3)",
    
    /* Scrollbar Colors */
    "--scrollbar-track": "rgba(0, 0, 0, 0.3)",
    "--scrollbar-thumb": "rgba(0, 212, 255, 0.3)",
    "--scrollbar-thumb-hover": "rgba(0, 212, 255, 0.5)"
}

let pageThemes = {
    rust: rustTheme,
    cyan: cyanTheme
}

function swapTheme() {
    const root = document.documentElement;
    const currentTheme = root.getAttribute('data-theme') || 'rust';
    const newTheme = currentTheme === 'rust' ? 'cyan' : 'rust';
    const colors = pageThemes[newTheme];

    Object.entries(colors).forEach(([property, value]) => {
        root.style.setProperty(property, value);
    });

    root.setAttribute('data-theme', newTheme);
}