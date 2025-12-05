// Sistema de Progreso y Metas
class ProgressTracker {
    constructor() {
        this.milestones = [
            { id: 1, target: 1000, label: '1 TB', reward: 10, reached: false },
            { id: 2, target: 10000, label: '10 TB', reward: 50, reached: false },
            { id: 3, target: 100000, label: '100 TB', reward: 200, reached: false },
            { id: 4, target: 1000000, label: '1 PB', reward: 1000, reached: false },
            { id: 5, target: 10000000, label: '10 PB', reward: 5000, reached: false },
            { id: 6, target: 100000000, label: '100 PB', reward: 25000, reached: false },
            { id: 7, target: 500000000, label: '500 PB', reward: 100000, reached: false }
        ];

        this.globalStats = {
            totalBandwidth: 0,
            totalFiles: 0,
            totalUsers: 0
        };

        this.loadProgress();
        this.renderMilestones();
        this.updateGlobalProgress();
    }

    loadProgress() {
        const saved = localStorage.getItem('global_progress');
        if (saved) {
            const data = JSON.parse(saved);
            this.globalStats = data.stats;
            this.milestones = data.milestones || this.milestones;
        }
    }

    saveProgress() {
        localStorage.setItem('global_progress', JSON.stringify({
            stats: this.globalStats,
            milestones: this.milestones
        }));
    }

    addBandwidth(amountInMB) {
        this.globalStats.totalBandwidth += amountInMB;
        this.globalStats.totalFiles++;
        
        this.checkMilestones();
        this.updateGlobalProgress();
        this.saveProgress();
    }

    checkMilestones() {
        const currentGB = this.globalStats.totalBandwidth / 1024;

        this.milestones.forEach(milestone => {
            if (!milestone.reached && currentGB >= milestone.target) {
                milestone.reached = true;
                this.celebrateMilestone(milestone);
            }
        });
    }

    celebrateMilestone(milestone) {
        // Confetti celebration
        this.launchConfetti();

        // Mostrar mensaje de felicitación
        const modal = this.createCelebrationModal(milestone);
        document.body.appendChild(modal);

        // Reproducir sonido de celebración
        this.playSuccessSound();

        // Actualizar vista
        setTimeout(() => {
            this.renderMilestones();
        }, 100);
    }

    launchConfetti() {
        const duration = 5000;
        const animationEnd = Date.now() + duration;
        const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 9999 };

        function randomInRange(min, max) {
            return Math.random() * (max - min) + min;
        }

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            const particleCount = 50 * (timeLeft / duration);

            confetti(Object.assign({}, defaults, {
                particleCount,
                origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
            }));
            confetti(Object.assign({}, defaults, {
                particleCount,
                origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
            }));
        }, 250);
    }

    createCelebrationModal(milestone) {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 animate-fade-in';
        modal.innerHTML = `
            <div class="bg-white rounded-3xl p-12 max-w-2xl mx-4 text-center transform animate-bounce-in">
                <div class="text-8xl mb-6">🎉</div>
                <h2 class="text-5xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600 mb-4">
                    ¡FELICIDADES!
                </h2>
                <p class="text-3xl font-bold text-gray-800 mb-4">
                    Meta Alcanzada: ${milestone.label}
                </p>
                <p class="text-xl text-gray-600 mb-6">
                    Has alcanzado ${milestone.target} GB de ancho de banda generado
                </p>
                <div class="bg-gradient-to-r from-yellow-400 to-orange-500 rounded-2xl p-6 mb-6">
                    <p class="text-white text-2xl font-bold">
                        🎁 Recompensa: ${milestone.reward} DOGE
                    </p>
                </div>
                <button onclick="this.parentElement.parentElement.remove()" 
                        class="px-12 py-4 bg-gradient-to-r from-purple-600 to-pink-600 text-white text-xl font-bold rounded-full hover:from-purple-700 hover:to-pink-700 transition transform hover:scale-105">
                    ¡Genial! 🚀
                </button>
            </div>
        `;

        setTimeout(() => {
            modal.remove();
        }, 10000);

        return modal;
    }

    playSuccessSound() {
        // Crear sonido de éxito usando Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();

        oscillator.connect(gainNode);
        gainNode.connect(audioContext.destination);

        oscillator.frequency.value = 523.25; // C5
        oscillator.type = 'sine';
        gainNode.gain.setValueAtTime(0.3, audioContext.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5);

        oscillator.start(audioContext.currentTime);
        oscillator.stop(audioContext.currentTime + 0.5);
    }

    renderMilestones() {
        const container = document.getElementById('milestones');
        if (!container) return;

        container.innerHTML = this.milestones.map((milestone, index) => {
            const progress = Math.min((this.globalStats.totalBandwidth / 1024 / milestone.target) * 100, 100);
            const isReached = milestone.reached;

            return `
                <div class="mb-6 ${isReached ? 'opacity-75' : ''}">
                    <div class="flex items-center justify-between mb-2">
                        <div class="flex items-center gap-3">
                            <div class="w-12 h-12 rounded-full flex items-center justify-center ${
                                isReached 
                                    ? 'bg-green-500 text-white' 
                                    : 'bg-gray-200 text-gray-600'
                            }">
                                ${isReached ? '✓' : (index + 1)}
                            </div>
                            <div>
                                <h4 class="font-bold text-lg ${isReached ? 'text-green-600' : 'text-gray-800'}">
                                    Meta ${index + 1}: ${milestone.label}
                                </h4>
                                <p class="text-sm text-gray-600">
                                    Recompensa: ${milestone.reward} DOGE
                                </p>
                            </div>
                        </div>
                        <div class="text-right">
                            <p class="text-2xl font-bold ${isReached ? 'text-green-600' : 'text-purple-600'}">
                                ${progress.toFixed(2)}%
                            </p>
                            ${isReached ? '<p class="text-sm text-green-600 font-semibold">¡Completado! 🎉</p>' : ''}
                        </div>
                    </div>
                    <div class="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
                        <div class="h-full rounded-full transition-all duration-1000 ${
                            isReached 
                                ? 'bg-gradient-to-r from-green-400 to-green-600' 
                                : 'bg-gradient-to-r from-purple-600 to-pink-600'
                        }" style="width: ${progress}%"></div>
                    </div>
                    <p class="text-sm text-gray-600 mt-2">
                        ${(this.globalStats.totalBandwidth / 1024).toFixed(2)} GB / ${milestone.target} GB
                    </p>
                </div>
            `;
        }).join('');
    }

    updateGlobalProgress() {
        const maxTarget = this.milestones[this.milestones.length - 1].target;
        const currentGB = this.globalStats.totalBandwidth / 1024;
        const percentage = Math.min((currentGB / maxTarget) * 100, 100);

        const progressBar = document.getElementById('globalProgress');
        const progressPercent = document.getElementById('progressPercent');

        if (progressBar) {
            progressBar.style.width = percentage + '%';
        }

        if (progressPercent) {
            progressPercent.textContent = percentage.toFixed(2) + '%';
        }

        // Si se alcanza la meta final
        if (percentage >= 100 && !this.finalMilestoneReached) {
            this.finalMilestoneReached = true;
            this.celebrateFinalMilestone();
        }
    }

    celebrateFinalMilestone() {
        // Confetti masivo
        const duration = 15000;
        const animationEnd = Date.now() + duration;

        const interval = setInterval(function() {
            const timeLeft = animationEnd - Date.now();

            if (timeLeft <= 0) {
                return clearInterval(interval);
            }

            confetti({
                particleCount: 100,
                spread: 160,
                origin: { y: 0.6 }
            });
        }, 250);

        // Modal épico
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-90 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="text-center">
                <h1 class="text-9xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-red-500 to-pink-500 mb-8 animate-pulse">
                    ¡FELICIDADES!
                </h1>
                <p class="text-white text-4xl font-bold mb-8">
                    Has alcanzado la meta final de 500,000,000 GB
                </p>
                <p class="text-yellow-300 text-6xl font-bold">
                    🎉 🎊 🎁 🏆 🎉
                </p>
            </div>
        `;

        document.body.appendChild(modal);

        setTimeout(() => {
            modal.remove();
        }, 15000);
    }
}

// Inicializar
const progressTracker = new ProgressTracker();

// Exportar para uso global
window.progressTracker = progressTracker;
