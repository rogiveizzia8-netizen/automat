// ==========================================
// 1. GESTION DES DONNEES (LOCALSTORAGE)
// ==========================================

// Récupérer les véhicules enregistrés ou démarrer avec un tableau vide
let vehicles = JSON.parse(localStorage.getItem('automat_vehicles')) || [];

// Éléments du DOM
const vehicleForm = document.getElementById('vehicle-form');
const editIndexInput = document.getElementById('edit-index');
const plaqueInput = document.getElementById('plaque');
const proprietaireInput = document.getElementById('proprietaire');
const telephoneInput = document.getElementById('telephone');
const marqueInput = document.getElementById('marque');
const chassisInput = document.getElementById('chassis');
const dateImmatInput = document.getElementById('date-immat');
const statutSelect = document.getElementById('statut');

const tableBody = document.getElementById('vehicle-table-body');
const searchInput = document.getElementById('search-input');
const filterBtns = document.querySelectorAll('.filter-btn');

// Éléments des Statistiques
const statTotal = document.getElementById('stat-total');
const statRegle = document.getElementById('stat-regle');
const statAttente = document.getElementById('stat-attente');
const statLitige = document.getElementById('stat-litige');

let currentFilter = 'all';

// ==========================================
// 2. INITIALISATION AU CHARGEMENT
// ==========================================
document.addEventListener('DOMContentLoaded', () => {
    // Mettre la date d'aujourd'hui par défaut dans l'input date
    dateImmatInput.valueAsDate = new Date();
    
    renderTable();
    updateStats();
});

// ==========================================
// 3. SOUMISSION DU FORMULAIRE (AJOUT / MODIF)
// ==========================================
vehicleForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const editIndex = parseInt(editIndexInput.value);

    const vehicleData = {
        plaque: plaqueInput.value.trim().toUpperCase(),
        proprietaire: proprietaireInput.value.trim(),
        telephone: telephoneInput.value.trim(),
        marque: marqueInput.value.trim(),
        chassis: chassisInput.value.trim(),
        date: dateImmatInput.value,
        statut: statutSelect.value
    };

    if (editIndex === -1) {
        // Mode Ajout : Vérifier si la plaque existe déjà
        const exists = vehicles.some(v => v.plaque === vehicleData.plaque);
        if (exists) {
            alert(`La plaque ${vehicleData.plaque} existe déjà dans le registre !`);
            return;
        }
        vehicles.push(vehicleData);
    } else {
        // Mode Modification
        vehicles[editIndex] = vehicleData;
        editIndexInput.value = "-1";
        document.getElementById('btn-save').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Enregistrer';
    }

    saveAndRefresh();
    resetForm();
});

// Réinitialisation manuelle du formulaire
document.getElementById('btn-reset').addEventListener('click', () => {
    resetForm();
});

function resetForm() {
    vehicleForm.reset();
    editIndexInput.value = "-1";
    dateImmatInput.valueAsDate = new Date();
    document.getElementById('btn-save').innerHTML = '<i class="fa-solid fa-floppy-disk"></i> Enregistrer';
}

// ==========================================
// 4. SAUVEGARDER ET RAFRAÎCHIR
// ==========================================
function saveAndRefresh() {
    localStorage.setItem('automat_vehicles', JSON.stringify(vehicles));
    renderTable();
    updateStats();
}

// ==========================================
// 5. AFFICHAGE DU TABLEAU DYNAMIQUE
// ==========================================
function renderTable() {
    tableBody.innerHTML = '';

    const query = searchInput.value.toLowerCase();

    // Filtrage combiné (Recherche texte + Filtre bouton)
    const filteredVehicles = vehicles.filter((v, index) => {
        const matchQuery = v.plaque.toLowerCase().includes(query) || 
                           v.proprietaire.toLowerCase().includes(query) ||
                           v.marque.toLowerCase().includes(query);

        let matchFilter = true;
        if (currentFilter === 'En règle') matchFilter = (v.statut === 'En règle');
        else if (currentFilter === 'En attente') matchFilter = (v.statut === 'En attente');
        else if (currentFilter === 'Litige') matchFilter = (v.statut === 'Litige' || v.statut === 'Expiré');

        // Stocker l'index d'origine pour les actions
        v.originalIndex = index;

        return matchQuery && matchFilter;
    });

    if (filteredVehicles.length === 0) {
        tableBody.innerHTML = `
            <tr>
                <td colspan="7" style="text-align: center; color: var(--text-muted); padding: 2rem;">
                    Aucun véhicule trouvé.
                </td>
            </tr>
        `;
        return;
    }

    filteredVehicles.forEach(v => {
        const tr = document.createElement('tr');

        // Classe du badge selon statut
        let badgeClass = 'badge-regle';
        if (v.statut === 'En attente') badgeClass = 'badge-attente';
        if (v.statut === 'Litige' || v.statut === 'Expiré') badgeClass = 'badge-litige';

        tr.innerHTML = `
            <td><strong>${v.plaque}</strong></td>
            <td>${v.proprietaire}</td>
            <td>${v.telephone}</td>
            <td>${v.marque}</td>
            <td>${v.date}</td>
            <td><span class="status-badge ${badgeClass}">${v.statut}</span></td>
            <td>
                <button class="btn-icon" onclick="editVehicle(${v.originalIndex})" title="Modifier">
                    <i class="fa-solid fa-pen-to-square" style="color: var(--primary); cursor:pointer; margin-right:10px;"></i>
                </button>
                <button class="btn-icon" onclick="deleteVehicle(${v.originalIndex})" title="Supprimer">
                    <i class="fa-solid fa-trash" style="color: var(--status-litige); cursor:pointer;"></i>
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
}

// ==========================================
// 6. ACTIONS (MODIFIER & SUPPRIMER)
// ==========================================
window.editVehicle = function(index) {
    const v = vehicles[index];
    editIndexInput.value = index;
    plaqueInput.value = v.plaque;
    proprietaireInput.value = v.proprietaire;
    telephoneInput.value = v.telephone;
    marqueInput.value = v.marque;
    chassisInput.value = v.chassis;
    dateImmatInput.value = v.date;
    statutSelect.value = v.statut;

    document.getElementById('btn-save').innerHTML = '<i class="fa-solid fa-pen-to-square"></i> Mettre à jour';
    window.scrollTo({ top: 0, behavior: 'smooth' });
};

window.deleteVehicle = function(index) {
    const v = vehicles[index];
    if (confirm(`Voulez-vous vraiment supprimer le véhicule ${v.plaque} (${v.proprietaire}) ?`)) {
        vehicles.splice(index, 1);
        saveAndRefresh();
    }
};

// ==========================================
// 7. RECHERCHE & FILTRES
// ==========================================
searchInput.addEventListener('input', () => {
    renderTable();
});

filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        filterBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.getAttribute('data-filter');
        renderTable();
    });
});


function updateStats() {
    const total = vehicles.length;
    const regle = vehicles.filter(v => v.statut === 'En règle').length;
    const attente = vehicles.filter(v => v.statut === 'En attente').length;
    const litige = vehicles.filter(v => v.statut === 'Litige' || v.statut === 'Expiré').length;

    statTotal.textContent = total;
    statRegle.textContent = regle;
    statAttente.textContent = attente;
    statLitige.textContent = litige;
}
