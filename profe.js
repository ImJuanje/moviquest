// --- SISTEMA DE GESTIÓN DE RETOS PARA EL PROFESOR ---
class ChallengeManager {
    constructor() {
        this.weeklyChallenges = [];
        this.dailyChallenges = [];
        this.maxWeekly = 1;
        this.maxDaily = 3;

        this.loadChallenges();
        this.initializeForms();
        this.renderChallenges();
        this.updateCounters();
    }

    loadChallenges() {
        const saved = localStorage.getItem('teacherChallenges');
        if (saved) {
            const data = JSON.parse(saved);
            this.weeklyChallenges = data.weekly || [];
            this.dailyChallenges = data.daily || [];
        }
    }

    saveChallenges() {
        const data = {
            weekly: this.weeklyChallenges,
            daily: this.dailyChallenges
        };
        localStorage.setItem('teacherChallenges', JSON.stringify(data));
    }

    initializeForms() {
        document.getElementById('weekly-challenge-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createWeeklyChallenge();
        });

        document.getElementById('daily-challenge-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createDailyChallenge();
        });

        this.setupFormValidation();
    }

    setupFormValidation() {
        const weeklyForm = document.getElementById('weekly-challenge-form');
        const dailyForm = document.getElementById('daily-challenge-form');

        weeklyForm.addEventListener('input', () => this.validateWeeklyForm());
        dailyForm.addEventListener('input', () => this.validateDailyForm());
    }

    validateWeeklyForm() {
        const canCreate = this.weeklyChallenges.length < this.maxWeekly;
        const btn = document.getElementById('create-weekly-btn');

        if (!canCreate) {
            btn.disabled = true;
            btn.textContent = "❌ Límite alcanzado (1/semana)";
        } else {
            btn.disabled = false;
            btn.textContent = "✨ Crear Reto Semanal";
        }
        return canCreate;
    }

    validateDailyForm() {
        const canCreate = this.dailyChallenges.length < this.maxDaily;
        const btn = document.getElementById('create-daily-btn');

        if (!canCreate) {
            btn.disabled = true;
            btn.textContent = "❌ Límite alcanzado (3/día)";
        } else {
            btn.disabled = false;
            btn.textContent = "⭐ Crear Reto Diario";
        }
        return canCreate;
    }

    createWeeklyChallenge() {
        if (!this.validateWeeklyForm()) {
            alert("Ya has creado el reto semanal.");
            return;
        }

        const challenge = {
            id: this.generateId(),
            title: document.getElementById('weekly-title').value,
            description: document.getElementById('weekly-description').value,
            target: parseInt(document.getElementById('weekly-target').value),
            reward: parseInt(document.getElementById('weekly-reward').value),
            createdAt: new Date().toISOString(),
            active: true
        };

        this.weeklyChallenges = [challenge]; // Siempre 1
        this.saveChallenges();
        this.renderChallenges();
        this.updateCounters();
        this.resetWeeklyForm();
        alert("✅ Reto semanal creado");
    }

    createDailyChallenge() {
        if (!this.validateDailyForm()) {
            alert("Ya has alcanzado el límite máximo de retos diarios.");
            return;
        }

        const challenge = {
            id: this.generateId(),
            title: document.getElementById('daily-title').value,
            description: document.getElementById('daily-description').value,
            type: document.getElementById('daily-type').value,
            target: parseInt(document.getElementById('daily-target').value),
            reward: parseInt(document.getElementById('daily-reward').value),
            createdAt: new Date().toISOString(),
            active: true
        };

        this.dailyChallenges.push(challenge);
        this.saveChallenges();
        this.renderChallenges();
        this.updateCounters();
        this.resetDailyForm();
        alert("✅ Reto diario creado");
    }

    resetWeeklyForm() {
        document.getElementById('weekly-challenge-form').reset();
    }

    resetDailyForm() {
        document.getElementById('daily-challenge-form').reset();
    }

    deleteChallenge(challengeId, type) {
        if (!confirm("¿Eliminar este reto?")) return;

        if (type === 'weekly') {
            this.weeklyChallenges = [];
        } else {
            this.dailyChallenges = this.dailyChallenges.filter(c => c.id !== challengeId);
        }

        this.saveChallenges();
        this.renderChallenges();
        this.updateCounters();
    }

    renderChallenges() {
        this.renderWeeklyChallenges();
        this.renderDailyChallenges();
    }

    renderWeeklyChallenges() {
        const container = document.getElementById('weekly-challenges-list');

        if (this.weeklyChallenges.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>📝 No hay retos semanales activos</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.weeklyChallenges.map(challenge => `
            <div class="challenge-item weekly">
                <div class="challenge-header">
                    <h4 class="challenge-title">${challenge.title}</h4>
                    <span class="challenge-type">SEMANAL</span>
                </div>

                <p class="challenge-description">${challenge.description}</p>

                <div class="challenge-details">
                    <div class="challenge-detail">
                        <span class="detail-label">Meta:</span>
                        <span class="detail-value">${challenge.target.toLocaleString()} pasos</span>
                    </div>
                    <div class="challenge-detail">
                        <span class="detail-label">Recompensa:</span>
                        <span class="detail-value">+${challenge.reward} pasos</span>
                    </div>
                </div>

                <div class="challenge-actions">
                    <button class="action-btn delete-btn"
                        onclick="challengeManager.deleteChallenge('${challenge.id}', 'weekly')">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    renderDailyChallenges() {
        const container = document.getElementById('daily-challenges-list');

        if (this.dailyChallenges.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <p>📝 No hay retos diarios activos</p>
                </div>
            `;
            return;
        }

        container.innerHTML = this.dailyChallenges.map(challenge => `
            <div class="challenge-item daily">
                <div class="challenge-header">
                    <h4 class="challenge-title">${challenge.title}</h4>
                    <span class="challenge-type">DIARIO</span>
                </div>

                <p class="challenge-description">${challenge.description}</p>

                <div class="challenge-details">
                    <div class="challenge-detail">
                        <span class="detail-label">Tipo:</span>
                        <span class="detail-value">${this.getTypeLabel(challenge.type)}</span>
                    </div>

                    <div class="challenge-detail">
                        <span class="detail-label">Meta:</span>
                        <span class="detail-value">${challenge.target.toLocaleString()} ${this.getTypeUnit(challenge.type)}</span>
                    </div>

                    <div class="challenge-detail">
                        <span class="detail-label">Recompensa:</span>
                        <span class="detail-value">+${challenge.reward} pasos</span>
                    </div>
                </div>

                <div class="challenge-actions">
                    <button class="action-btn delete-btn"
                        onclick="challengeManager.deleteChallenge('${challenge.id}', 'daily')">
                        🗑️ Eliminar
                    </button>
                </div>
            </div>
        `).join('');
    }

    getTypeLabel(type) {
        return {
            steps: "Pasos diarios",
            record: "Récord personal",
            consecutive: "Días consecutivos",
            custom: "Personalizado"
        }[type] || type;
    }

    getTypeUnit(type) {
        return {
            steps: "pasos",
            record: "pasos",
            consecutive: "días",
            custom: ""
        }[type] || "";
    }

    updateCounters() {
        document.getElementById('weekly-count').textContent = `${this.weeklyChallenges.length}/${this.maxWeekly}`;
        document.getElementById('daily-count').textContent = `${this.dailyChallenges.length}/${this.maxDaily}`;

        this.validateWeeklyForm();
        this.validateDailyForm();
    }

    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).slice(2);
    }
}

let challengeManager;
document.addEventListener('DOMContentLoaded', () => {
    challengeManager = new ChallengeManager();
});


// Event listener para el botón volver
document.getElementById('volver-btn').addEventListener('click', function() {
    window.location.href = 'index.html';
});