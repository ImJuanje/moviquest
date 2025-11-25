// --- VARIABLES ---
const form = document.getElementById("add-student-form");
const studentsContainer = document.getElementById("students-container");
let students = JSON.parse(localStorage.getItem("students")) || [];

// --- FUNCIONES ---

function saveToLocalStorage() {
  localStorage.setItem("students", JSON.stringify(students));
}

// Convertir imagen a Base64 para almacenar en localStorage
function imageToBase64(file, callback) {
  const reader = new FileReader();
  reader.onload = function(e) {
    callback(e.target.result);
  };
  reader.readAsDataURL(file);
}

function renderStudents() {
  studentsContainer.innerHTML = "";
  students.forEach((student, index) => {
    const card = document.createElement("div");
    card.className = "student-card";
    card.style.animationDelay = `${index * 0.1}s`;
    card.innerHTML = `
      <img src="${student.photo || "https://via.placeholder.com/100?text=🌍"}" alt="${student.name}" class="student-photo" />
      <h3>${student.name}</h3>
      <p><strong>Pasos:</strong> <span class="steps-count">${student.steps}</span></p>
      <div class="manual-steps-input" style="display: none;">
        <input type="number" class="steps-input" placeholder="Ej: 76" min="0">
        <button class="confirm-steps" data-index="${index}">✓</button>
        <button class="cancel-steps">✗</button>
      </div>
      <div class="photo-upload-container" style="display: none;">
        <input type="file" class="photo-input" accept="image/*" data-index="${index}">
        <button class="confirm-photo" data-index="${index}">✓ Subir</button>
        <button class="cancel-photo">✗ Cancelar</button>
      </div>
      <div class="buttons">
        <button class="add-step" data-index="${index}">+100</button>
        <button class="remove-step" data-index="${index}">-100</button>
        <button class="manual-step" data-index="${index}">✏️ Manual</button>
        <button class="change-photo" data-index="${index}">📷 Foto</button>
        <button class="delete-student" data-index="${index}">🗑️</button>
      </div>
    `;
    studentsContainer.appendChild(card);
  });
}

function addStudent(name, photo) {
  students.push({ name, photo, steps: 0 });
  saveToLocalStorage();
  renderStudents();
}

function updateSteps(index, amount) {
  students[index].steps = Math.max(0, students[index].steps + amount);
  saveToLocalStorage();
  renderStudents();
  
  // Animación de actualización
  const cards = document.querySelectorAll('.student-card');
  if (cards[index]) {
    cards[index].classList.add('paso-actualizado');
    setTimeout(() => {
      cards[index].classList.remove('paso-actualizado');
    }, 800);
  }
}

function setManualSteps(index, steps) {
  students[index].steps = Math.max(0, parseInt(steps) || 0);
  saveToLocalStorage();
  renderStudents();
  
  // Animación de actualización
  const cards = document.querySelectorAll('.student-card');
  if (cards[index]) {
    cards[index].classList.add('paso-actualizado');
    setTimeout(() => {
      cards[index].classList.remove('paso-actualizado');
    }, 800);
  }
}

function updateStudentPhoto(index, photoData) {
  students[index].photo = photoData;
  saveToLocalStorage();
  renderStudents();
  
  // Animación de actualización de foto
  const cards = document.querySelectorAll('.student-card');
  if (cards[index]) {
    cards[index].classList.add('paso-actualizado');
    setTimeout(() => {
      cards[index].classList.remove('paso-actualizado');
    }, 800);
  }
}

function deleteStudent(index) {
  students.splice(index, 1);
  saveToLocalStorage();
  renderStudents();
}

function toggleManualInput(button) {
  const card = button.closest('.student-card');
  const manualInput = card.querySelector('.manual-steps-input');
  const photoInput = card.querySelector('.photo-upload-container');
  const buttons = card.querySelector('.buttons');
  
  manualInput.style.display = 'block';
  photoInput.style.display = 'none';
  buttons.style.display = 'none';
}

function togglePhotoInput(button) {
  const card = button.closest('.student-card');
  const manualInput = card.querySelector('.manual-steps-input');
  const photoInput = card.querySelector('.photo-upload-container');
  const buttons = card.querySelector('.buttons');
  
  manualInput.style.display = 'none';
  photoInput.style.display = 'block';
  buttons.style.display = 'none';
}

function cancelInput(button) {
  const card = button.closest('.student-card');
  const manualInput = card.querySelector('.manual-steps-input');
  const photoInput = card.querySelector('.photo-upload-container');
  const buttons = card.querySelector('.buttons');
  
  manualInput.style.display = 'none';
  photoInput.style.display = 'none';
  buttons.style.display = 'flex';
  
  // Limpiar inputs
  const stepsInput = card.querySelector('.steps-input');
  const photoFileInput = card.querySelector('.photo-input');
  if (stepsInput) stepsInput.value = '';
  if (photoFileInput) photoFileInput.value = '';
}

// --- EVENTOS ---
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const name = document.getElementById("student-name").value.trim();
  const photo = document.getElementById("student-photo").value.trim();
  if (name) {
    addStudent(name, photo);
    form.reset();
  }
});

studentsContainer.addEventListener("click", (e) => {
  const index = e.target.dataset.index;
  
  if (e.target.classList.contains("add-step")) {
    updateSteps(index, 100);
  } else if (e.target.classList.contains("remove-step")) {
    updateSteps(index, -100);
  } else if (e.target.classList.contains("manual-step")) {
    toggleManualInput(e.target);
  } else if (e.target.classList.contains("change-photo")) {
    togglePhotoInput(e.target);
  } else if (e.target.classList.contains("delete-student")) {
    deleteStudent(index);
  } else if (e.target.classList.contains("confirm-steps")) {
    const card = e.target.closest('.student-card');
    const stepsInput = card.querySelector('.steps-input');
    const stepsValue = stepsInput.value.trim();
    
    if (stepsValue !== '' && !isNaN(stepsValue)) {
      setManualSteps(index, stepsValue);
    } else {
      alert('Por favor, ingresa un número válido de pasos');
    }
  } else if (e.target.classList.contains("confirm-photo")) {
    const card = e.target.closest('.student-card');
    const photoInput = card.querySelector('.photo-input');
    
    if (photoInput.files.length > 0) {
      const file = photoInput.files[0];
      
      // Verificar que sea una imagen
      if (!file.type.match('image.*')) {
        alert('Por favor, selecciona un archivo de imagen válido');
        return;
      }
      
      // Verificar tamaño máximo (2MB)
      if (file.size > 2 * 1024 * 1024) {
        alert('La imagen es demasiado grande. Máximo 2MB permitido.');
        return;
      }
      
      // Convertir a Base64 y guardar
      imageToBase64(file, function(base64Image) {
        updateStudentPhoto(index, base64Image);
      });
    } else {
      alert('Por favor, selecciona una foto');
    }
  } else if (e.target.classList.contains("cancel-steps") || 
             e.target.classList.contains("cancel-photo")) {
    cancelInput(e.target);
  }
});

// Evento para permitir Enter en el input manual
studentsContainer.addEventListener("keypress", (e) => {
  if (e.target.classList.contains("steps-input") && e.key === "Enter") {
    const card = e.target.closest('.student-card');
    const index = card.querySelector('.confirm-steps').dataset.index;
    const stepsValue = e.target.value.trim();
    
    if (stepsValue !== '' && !isNaN(stepsValue)) {
      setManualSteps(index, stepsValue);
    } else {
      alert('Por favor, ingresa un número válido de pasos');
    }
  }
});

// Evento para previsualizar la imagen seleccionada
studentsContainer.addEventListener("change", (e) => {
  if (e.target.classList.contains("photo-input")) {
    const file = e.target.files[0];
    if (file) {
      // Previsualización opcional (puedes implementarla si quieres)
      console.log('Imagen seleccionada:', file.name);
    }
  }
});

// --- INICIALIZAR ---
renderStudents();

// --- INICIALIZAR ---
renderStudents();


// UNIDADES DIDACTICAS
// ===========================
// SISTEMA DE PESTAÑAS UNIDADES DIDÁCTICAS
// ===========================
const units = [
  { 
    title: "Unidad 0: Bienvenidos a Kinetia", 
    info: `¡Hola, pequeños Guardianes del Movimiento! Soy MOVI, una esfera luminosa con vida propia y con un propósito muy especial: ayudar a que el Planeta Movimiento recupere su energía y vuelva a girar.

Hace mucho tiempo, este planeta era brillante y lleno de vida: los ríos corrían, los árboles bailaban con el viento y cada criatura se movía con alegría y ritmo.

Pero un día algo extraño sucedió: la actividad de los niños y niñas de todo el mundo comenzó a disminuir, los pasos escaseaban y la energía del planeta comenzó a agotarse. Mi luz, que siempre brillaba intensa, empezó a apagarse.

Fue entonces cuando recibí un mensaje urgente: había un grupo especial que podía ayudarme. Ese grupo eran ustedes, los alumnos y alumnas. ¡Su energía, sus pasos y su alegría serían la clave para salvar nuestro mundo!

Al llegar al colegio, les entregué unas pulseras muy especiales: las Pulseras de Energía. Cada una registraba los pasos que daban durante el día y los convertía en energía luminosa.

Cuantos más pasos acumulaban, más brillaba mi luz y más fuerza recuperaba el Planeta Movimiento. Los retos semanales, tanto individuales como grupales, se convirtieron en auténticas aventuras por conseguir que el planeta volviera a girar.`,
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 1: Valle de los Pasos Perdidos", 
    info: "El primer territorio fue el Valle de los Pasos Perdidos. Allí descubrimos que el movimiento era esencial para generar energía. Cada paso que daban los niños hacía que pequeñas luces brotaran del suelo y comenzara a moverse de nuevo un riachuelo seco",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 2: Montaña del Equilibrio", 
    info: "Luego, subimos a la Montaña del Equilibrio, donde aprendieron a mantener la estabilidad y coordinación, esquivando ramas y rocas mágicas que se movían con ritmo propio.",
    image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 3: Bosque de los Movimientos Ocultos", 
    info: "En el Bosque de los Movimientos Ocultos practicaron habilidades motrices básicas: correr, saltar, girar y agacharse. Cada gesto generaba destellos que se acumulaban en mi energía.",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 4: Isla del Ritmo", 
    info: "En la Isla del Ritmo todo se transformó en música y movimiento; los niños bailaban y seguían patrones que hacían vibrar los árboles al compás.",
    image: "https://images.unsplash.com/photo-1536922246289-88c42f957773?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 5: Desierto de los Retos Cooperativos", 
    info: "Atravesamos juntos el Desierto de los Retos Cooperativos, donde el trabajo en equipo y la resolución de conflictos era la clave para avanzar entre dunas que cambiaban de lugar.",
    image: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 6: Ciudad del Juego Limpio", 
    info: "En la Ciudad del Juego Limpio, descubrieron que respetar normas y practicar deportes con honestidad generaba una energía dorada que fortalecía mi luz y la del planeta.",
    image: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 7: Valle de los Sabores", 
    info: "En el Valle de los Sabores aprendimos la importancia de alimentarse bien. Cada estación del recorrido representaba un alimento saludable",
    image: "https://images.unsplash.com/photo-1511988617509-a57c8a288659?w=400&h=300&fit=crop"
  },
  { 
    title: "Unidad 8: La Arena de la Innovación", 
    info: "Después llegamos a La Arena de la Innovación, un lugar mágico donde el suelo cambiaba de forma según la imaginación de los alumnos, para trabajar los deportes alternativos.",
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
  },
  { 
    title: "Unidad 9: Islas del Mundo", 
    info: "En las Islas del Mundo exploraron juegos de diferentes culturas, aprendiendo respeto y diversidad.",
    image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=400&h=300&fit=crop"
  },
  { 
    title: "Unidad 10: Puerto del Deporte", 
    info: "En el Puerto del Deporte practicaron habilidades deportivas y alternativas",
    image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?w=400&h=300&fit=crop"
  },
  { 
    title: "Unidad 11: Colina del Coraje", 
    info: "La Colina del Coraje enfrentaron miedos y reforzaron su confianza.",
    image: "https://images.unsplash.com/photo-1552664730-d307ca884978?w=400&h=300&fit=crop" 
  },
  { 
    title: "Unidad 12: Centro de Kinetia", 
    info: "Finalmente, llegamos al Centro de Kinetia, donde todo el planeta comenzó a recuperar su energía gracias a los millones de pasos registrados en las pulseras.",
    image: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=400&h=300&fit=crop" 
  }
];

// ========== SISTEMA DE AUDIO ==========
let audioSystem = null;

class SimpleAudioSystem {
    constructor() {
        this.isPlaying = false;
        this.currentUnit = null;
        this.synth = window.speechSynthesis;
        this.voices = [];
        this.voiceReady = false;
        
        console.log("🎵 Inicializando sistema de audio mejorado...");
        this.loadVoices();
    }

    loadVoices() {
        // Cargar voces disponibles
        const loadAvailableVoices = () => {
            this.voices = this.synth.getVoices();
            console.log("🗣️ Voces disponibles:", this.voices.length);
            
            if (this.voices.length > 0) {
                this.voiceReady = true;
                this.logAvailableVoices();
            }
        };

        // Intentar cargar voces inmediatamente
        loadAvailableVoices();

        // Y también cuando cambien las voces
        this.synth.onvoiceschanged = loadAvailableVoices;

        // Último intento después de un tiempo
        setTimeout(loadAvailableVoices, 1000);
    }

    logAvailableVoices() {
        const spanishVoices = this.voices.filter(voice => 
            voice.lang.includes('es') || voice.lang.includes('ES')
        );
        
        console.log("🇪🇸 Voces en español encontradas:", spanishVoices.length);
        spanishVoices.forEach(voice => {
            console.log(`   - ${voice.name} (${voice.lang})`);
        });
    }

    findBestVoice() {
        // Priorizar voces que suenen más naturales
        const preferredVoices = this.voices.filter(voice => {
            const lang = voice.lang.toLowerCase();
            const name = voice.name.toLowerCase();
            
            return (lang.includes('es') || lang.includes('es-')) &&
                   (name.includes('google') || 
                    name.includes('microsoft') ||
                    name.includes('natural') ||
                    name.includes('premium') ||
                    name.includes('online') ||
                    name.includes('español') ||
                    name.includes('spanish'));
        });

        // Si no encontramos voces preferidas, usar cualquier voz en español
        if (preferredVoices.length > 0) {
            console.log("✅ Usando voz preferida:", preferredVoices[0].name);
            return preferredVoices[0];
        }

        const anySpanishVoice = this.voices.find(voice => 
            voice.lang.includes('es') || voice.lang.includes('ES')
        );

        if (anySpanishVoice) {
            console.log("⚠️ Usando voz alternativa:", anySpanishVoice.name);
            return anySpanishVoice;
        }

        console.log("❌ No se encontraron voces en español, usando voz por defecto");
        return null;
    }

    playText(text, unitIndex) {
        // Detener cualquier audio previo
        this.stop();
        
        this.currentUnit = unitIndex;
        this.isPlaying = true;
        
        const utterance = new SpeechSynthesisUtterance();
        
        // CONFIGURACIÓN MEJORADA PARA VOZ MÁS NATURAL E INFANTIL
        utterance.text = this.prepareTextForSpeech(text);
        utterance.lang = 'es-ES';
        utterance.rate = 0.82;      // Un poco más lento para claridad
        utterance.pitch = 1.4;      // Tono más agudo (como voz infantil)
        utterance.volume = 1;
        
        // Intentar usar la mejor voz disponible
        const bestVoice = this.findBestVoice();
        if (bestVoice) {
            utterance.voice = bestVoice;
        }
        
        console.log("🎵 Configuración de audio:", {
            rate: utterance.rate,
            pitch: utterance.pitch,
            voice: bestVoice ? bestVoice.name : 'Por defecto'
        });

        utterance.onstart = () => {
            console.log("▶️ Iniciando reproducción de audio");
            this.updateButton(unitIndex, true);
        };
        
        utterance.onend = () => {
            console.log("⏹️ Audio terminado");
            this.isPlaying = false;
            this.updateButton(unitIndex, false);
        };
        
        utterance.onerror = (error) => {
            console.error("❌ Error de audio:", error);
            this.isPlaying = false;
            this.updateButton(unitIndex, false);
            
            // Mostrar mensaje amigable
            if (error.error === 'not-allowed') {
                alert("🔊 Para escuchar el audio, permite el uso del micrófono/audio en tu navegador");
            }
        };
        
        // Pequeño delay para asegurar que todo esté listo
        setTimeout(() => {
            this.synth.speak(utterance);
        }, 100);
    }

    prepareTextForSpeech(text) {
        console.log("📝 Preparando texto para voz...");
        
        let preparedText = text
            // Limpiar texto
            .replace(/\n/g, '. ')
            .replace(/\s+/g, ' ')
            .trim()
            
            // Añadir pausas naturales
            .replace(/\. /g, '. ... ')    // Pausa larga después de punto
            .replace(/, /g, ', .. ')      // Pausa media después de coma
            .replace(/\? /g, '? ... ')    // Pausa después de pregunta
            .replace(/! /g, '! ... ')     // Pausa después de exclamación
            .replace(/; /g, '; .. ')      // Pausa después de punto y coma
            
            // Añadir énfasis en palabras importantes
            .replace(/¡Hola,/g, '¡Hola,')
            .replace(/Soy MOVI/g, 'Soy MOVI')
            .replace(/Guardianes del Movimiento/g, 'Guardianes  del  Movimiento')
            .replace(/Planeta Movimiento/g, 'Planeta  Movimiento');
        
        console.log("✅ Texto preparado para voz");
        return preparedText;
    }
    
    stop() {
        if (this.synth.speaking) {
            this.synth.cancel();
            console.log("⏹️ Audio detenido manualmente");
        }
        this.isPlaying = false;
        this.currentUnit = null;
        
        // Actualizar todos los botones
        document.querySelectorAll('.audio-btn').forEach(btn => {
            btn.innerHTML = '🔊 Escuchar Unidad';
            btn.classList.remove('playing');
        });
    }
    
    updateButton(unitIndex, playing) {
        const button = document.querySelector(`.audio-btn[data-unit="${unitIndex}"]`);
        if (button) {
            if (playing) {
                button.innerHTML = '⏸️ Pausar Audio';
                button.classList.add('playing');
            } else {
                button.innerHTML = '🔊 Escuchar Unidad';
                button.classList.remove('playing');
            }
        }
    }

    // Método para probar diferentes configuraciones
    testVoiceSettings() {
        const testText = "Hola niños, soy MOVI. Vamos a divertirnos aprendiendo juntos.";
        
        const settings = [
            { rate: 0.8, pitch: 1.5, name: "Infantil alegre" },
            { rate: 0.85, pitch: 1.4, name: "Infantil normal" },
            { rate: 0.9, pitch: 1.3, name: "Infantil rápido" }
        ];
        
        settings.forEach((setting, index) => {
            setTimeout(() => {
                console.log(`🔊 Probando configuración: ${setting.name}`);
                const utterance = new SpeechSynthesisUtterance(testText);
                utterance.rate = setting.rate;
                utterance.pitch = setting.pitch;
                utterance.lang = 'es-ES';
                
                const bestVoice = this.findBestVoice();
                if (bestVoice) utterance.voice = bestVoice;
                
                this.synth.speak(utterance);
            }, index * 3000);
        });
    }
}

// ========== TABS CON AUDIO ==========
function initializeTabs() {
    const tabButtons = document.getElementById("tab-buttons");
    const tabContent = document.getElementById("tab-content");
    
    if (!tabButtons || !tabContent) {
        console.error("No se encontraron los elementos tab-buttons o tab-content");
        return;
    }
    
    // Limpiar contenido existente
    tabButtons.innerHTML = '';
    tabContent.innerHTML = '';
    
    console.log("Inicializando tabs con", units.length, "unidades");

    // Generar pestañas y contenido CON AUDIO
    units.forEach((unit, index) => {
        // Botón de pestaña
        const button = document.createElement("button");
        button.textContent = `Unidad ${index}`;
        button.className = "tab-button";
        button.dataset.index = index;
        if (index === 0) button.classList.add("active");
        tabButtons.appendChild(button);

        // Contenido CON BOTÓN DE AUDIO
        const content = document.createElement('div');
        content.className = "tab-panel";
        content.dataset.index = index;
        content.innerHTML = `
            <div class="unit-header">
                <h3>${unit.title}</h3>
                ${unit.image ? `
                <div class="unit-image-container">
                    <img src="${unit.image}" alt="${unit.title}" class="unit-image clickable-image">
                    <div class="image-overlay">🔍 Click para ampliar</div>
                </div>
                ` : ''}
            </div>
            
            <!-- BOTÓN DE AUDIO AÑADIDO AQUÍ -->
            <div class="audio-controls">
                <button class="audio-btn" data-unit="${index}">
                    🔊 Escuchar Unidad
                </button>
            </div>
            
            <div class="unit-content">
                <p>${unit.info}</p>
            </div>
        `;
        
        if (index !== 0) content.style.display = "none";
        tabContent.appendChild(content);
    });

    // Lógica de cambio de pestaña
    tabButtons.addEventListener("click", function(e) {
        if (e.target.classList.contains("tab-button")) {
            const index = e.target.dataset.index;
            
            // Detener audio al cambiar de pestaña
            if (audioSystem) {
                audioSystem.stop();
            }
            
            // Actualizar botones activos
            document.querySelectorAll(".tab-button").forEach(btn => btn.classList.remove("active"));
            e.target.classList.add("active");
            
            // Mostrar/ocultar contenido
            document.querySelectorAll(".tab-panel").forEach((panel, i) => {
                panel.style.display = i == index ? "block" : "none";
            });
        }
    });
    
    // Configurar eventos de audio
    setupAudioEvents();
    
    console.log("✅ Tabs con audio inicializados");
}

// Configurar eventos de audio
function setupAudioEvents() {
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('audio-btn')) {
            const unitIndex = parseInt(e.target.dataset.unit);
            const unit = units[unitIndex];
            
            if (!unit || !audioSystem) {
                console.error("No se pudo encontrar la unidad o el sistema de audio");
                return;
            }
            
            console.log("🎵 Click en botón de audio para unidad", unitIndex);
            
            if (audioSystem.isPlaying && audioSystem.currentUnit === unitIndex) {
                // Pausar audio actual
                audioSystem.stop();
            } else {
                // Detener cualquier audio previo
                audioSystem.stop();
                
                // Preparar texto para audio (limpiar saltos de línea)
                const audioText = unit.info.replace(/\n/g, '. ').replace(/\s+/g, ' ');
                
                console.log("🎵 Reproduciendo audio para unidad", unitIndex);
                
                // Reproducir audio
                audioSystem.playText(audioText, unitIndex);
            }
        }
    });
}

// ========== SISTEMA DE MODAL (tu código existente) ==========
function initializeImageModal() {
    console.log("Inicializando modal de imágenes...");
    
    if (!document.getElementById('image-modal')) {
        document.body.insertAdjacentHTML('beforeend', `
            <div id="image-modal" class="modal">
                <span class="close-image-modal">&times;</span>
                <div class="modal-image-content">
                    <img id="modal-image" src="" alt="Imagen ampliada">
                    <div class="modal-caption" id="modal-caption"></div>
                </div>
            </div>
        `);
    }
    
    const modal = document.getElementById('image-modal');
    const closeBtn = document.querySelector('.close-image-modal');
    
    if (!modal || !closeBtn) {
        console.error("No se pudo crear el modal");
        return;
    }
    
    closeBtn.addEventListener('click', closeImageModal);
    
    modal.addEventListener('click', function(e) {
        if (e.target === modal) {
            closeImageModal();
        }
    });
    
    document.addEventListener('keydown', function(e) {
        if (e.key === 'Escape') {
            closeImageModal();
        }
    });
    
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('unit-image') && e.target.classList.contains('clickable-image')) {
            openImageModal(e.target.src, e.target.alt);
        }
    });
    
    console.log("✅ Modal de imágenes inicializado");
}

function openImageModal(imageSrc, caption) {
    const modal = document.getElementById('image-modal');
    const modalImage = document.getElementById('modal-image');
    const modalCaption = document.getElementById('modal-caption');
    
    if (modal && modalImage && modalCaption) {
        modalImage.src = imageSrc;
        modalCaption.textContent = caption;
        modal.style.display = 'block';
        document.body.style.overflow = 'hidden';
    }
}

function closeImageModal() {
    const modal = document.getElementById('image-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
    }
}

// ========== INICIALIZACIÓN ==========
document.addEventListener('DOMContentLoaded', function() {
    console.log("🚀 DOM cargado - inicializando aplicación");
    
    setTimeout(() => {
        // 1. Inicializar sistema de audio PRIMERO
        audioSystem = new SimpleAudioSystem();
        
        // 2. Inicializar tabs (que ahora incluyen audio)
        initializeTabs();
        
        // 3. Inicializar modal
        initializeImageModal();
        
        console.log("🎉 Aplicación completamente inicializada con AUDIO");
        
        // Verificar que los botones de audio se crearon
        const audioButtons = document.querySelectorAll('.audio-btn');
        console.log(`✅ Se crearon ${audioButtons.length} botones de audio`);
    }, 100);
});

// Función para debug
function debugAudio() {
    console.log("=== DEBUG AUDIO ===");
    console.log("Sistema de audio:", audioSystem);
    console.log("Botones de audio:", document.querySelectorAll('.audio-btn').length);
    console.log("Unidades:", units.length);
}
// --- RETO DIARIO ---
const planetButton = document.getElementById('planet-button');
const dailyChallenge = document.getElementById('daily-challenge');
const challengeText = document.getElementById('challenge-text');
const closeChallenge = document.getElementById('close-challenge');

// Retos diarios predefinidos
const dailyChallenges = [
  "¡Camina 500 pasos extra hoy! Tu planeta te lo agradecerá 🌱",
  "Invita a un compañero a caminar contigo. ¡Juntos es más divertido! 👫",
  "Descubre un nuevo camino o ruta para tus pasos de hoy 🗺️",
  "Haz 10 saltos después de caminar. ¡Añade diversión a tu ejercicio! 🦘",
  "Camina hacia atrás durante 30 pasos. ¡Cambia la perspectiva! 🔄",
  "Toma una foto de algo bonito durante tu caminata de hoy 📸",
  "Camina descalzo en un lugar seguro por 2 minutos. ¡Siente la tierra! 🌿",
  "Haz 3 respiraciones profundas antes de empezar a caminar 🫁",
  "Camina en zig-zag como si esquivaras obstáculos imaginarios ⚡",
  "Canta una canción alegre mientras caminas hoy 🎵"
];

// Obtener o generar reto del día
function getDailyChallenge() {
  const today = new Date().toDateString(); // "Thu Nov 06 2025"
  const savedData = JSON.parse(localStorage.getItem('dailyChallengeData'));

  // Si existe y es de hoy → devolver el mismo reto
  if (savedData && savedData.date === today) {
    return savedData.challenge;
  }

  // Si no existe o es otro día → generar uno nuevo y guardar
  const newChallenge = getRandomChallenge();
  const newData = { date: today, challenge: newChallenge };
  localStorage.setItem('dailyChallengeData', JSON.stringify(newData));
  return newChallenge;
}

// Obtener reto aleatorio
function getRandomChallenge() {
  const randomIndex = Math.floor(Math.random() * dailyChallenges.length);
  return dailyChallenges[randomIndex];
}

// Mostrar reto diario
planetButton.addEventListener('click', function() {
  const todayChallenge = getDailyChallenge();
  challengeText.textContent = todayChallenge;

  dailyChallenge.classList.remove('hidden');
  dailyChallenge.style.animation = 'aparecerReto 0.5s cubic-bezier(0.175, 0.885, 0.32, 1.275)';
  
  planetButton.classList.remove('nuevo-reto');
});

// Cerrar reto diario
closeChallenge.addEventListener('click', function() {
  dailyChallenge.style.animation = 'desaparecerReto 0.3s ease-out forwards';
  setTimeout(() => {
    dailyChallenge.classList.add('hidden');
    dailyChallenge.style.animation = '';
  }, 300);
});

// Cerrar al hacer clic fuera del cuadro
document.addEventListener('click', function(e) {
  if (!dailyChallenge.classList.contains('hidden') &&
      !planetButton.contains(e.target) &&
      !dailyChallenge.contains(e.target)) {
    closeChallenge.click();
  }
});

// Indicar visualmente que hay un reto nuevo cada día
function checkNewDay() {
  const today = new Date().toDateString();
  const savedData = JSON.parse(localStorage.getItem('dailyChallengeData'));

  if (!savedData || savedData.date !== today) {
    planetButton.classList.add('nuevo-reto');
  } else {
    planetButton.classList.remove('nuevo-reto');
  }
}

// Comprobar al cargar la página
checkNewDay();



// --- SISTEMA DE ACORDEÓN CORREGIDO ---
document.addEventListener('DOMContentLoaded', function() {
    // Configurar secciones colapsables
    const sections = document.querySelectorAll('.collapsible-section');
    
    sections.forEach(section => {
        const header = section.querySelector('.section-header');
        const content = section.querySelector('.section-content');
        const toggleIcon = section.querySelector('.toggle-icon');
        
        header.addEventListener('click', function() {
            const isCollapsed = content.classList.contains('collapsed');
            
            // Remover todas las clases de animación primero
            content.classList.remove('animating-desplegar', 'animating-colapsar');
            
            if (isCollapsed) {
                // EXPANDIR
                content.style.display = 'block';
                // Forzar reflow para que la animación funcione
                content.offsetHeight;
                
                content.classList.remove('collapsed');
                content.classList.add('animating-desplegar');
                toggleIcon.classList.add('rotated');
                
                setTimeout(() => {
                    content.classList.remove('animating-desplegar');
                }, 400);
                
            } else {
                // COLAPSAR
                content.classList.add('animating-colapsar');
                toggleIcon.classList.remove('rotated');
                
                setTimeout(() => {
                    content.classList.add('collapsed');
                    content.classList.remove('animating-colapsar');
                    content.style.display = 'none';
                }, 400);
            }
            
            // Guardar estado en localStorage
            saveSectionState(section.id, !isCollapsed);
        });
        
        // Cargar estado guardado - POR DEFECTO TODAS COLAPSADAS
        loadSectionState(section.id, content, toggleIcon);
    });
});

// Guardar estado de las secciones
function saveSectionState(sectionId, isExpanded) {
    const states = JSON.parse(localStorage.getItem('sectionStates')) || {};
    states[sectionId] = isExpanded;
    localStorage.setItem('sectionStates', JSON.stringify(states));
}

// Cargar estado de las secciones - MODIFICADO PARA QUE POR DEFECTO ESTÉN COLAPSADAS
function loadSectionState(sectionId, content, toggleIcon) {
    const states = JSON.parse(localStorage.getItem('sectionStates')) || {};
    // Por defecto todas colapsadas (false = colapsado)
    const isExpanded = states[sectionId] !== undefined ? states[sectionId] : false;
    
    if (!isExpanded) {
        content.classList.add('collapsed');
        content.style.display = 'none';
        toggleIcon.classList.remove('rotated');
    } else {
        content.classList.remove('collapsed');
        content.style.display = 'block';
        toggleIcon.classList.add('rotated');
    }
}

// Función para expandir/colapsar todas las secciones
function toggleAllSections(expand) {
    const sections = document.querySelectorAll('.collapsible-section');
    
    sections.forEach(section => {
        const content = section.querySelector('.section-content');
        const toggleIcon = section.querySelector('.toggle-icon');
        const isCurrentlyCollapsed = content.classList.contains('collapsed');
        
        if ((expand && isCurrentlyCollapsed) || (!expand && !isCurrentlyCollapsed)) {
            section.querySelector('.section-header').click();
        }
    });
}

// Opcional: función para agregar botones de control global
function addGlobalToggleButtons() {
    // Solo agregar si no existen ya
    if (document.querySelector('.global-controls')) return;
    
    const globalControls = document.createElement('div');
    globalControls.className = 'global-controls';
    globalControls.style.cssText = `
        display: flex;
        gap: 10px;
        margin-bottom: 20px;
        justify-content: center;
        flex-wrap: wrap;
    `;
    
    globalControls.innerHTML = `
        <button id="expand-all" style="padding: 10px 15px; background: var(--verde-bosque); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">
            📖 Expandir Todo
        </button>
        <button id="collapse-all" style="padding: 10px 15px; background: var(--azul-oceano); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: bold;">
            📕 Colapsar Todo
        </button>
    `;
    
    // Insertar al principio del main
    const main = document.querySelector('main');
    main.insertBefore(globalControls, main.firstChild);
    
    // Agregar event listeners
    document.getElementById('expand-all').addEventListener('click', () => toggleAllSections(true));
    document.getElementById('collapse-all').addEventListener('click', () => toggleAllSections(false));
}

// Si quieres los botones de control global, descomenta esta línea:
// addGlobalToggleButtons();


// --- SISTEMA DE ESTADÍSTICAS Y REINICIO SEMANAL ---

// Variables globales para el sistema semanal
let currentWeek = getCurrentWeek();
let lastResetWeek = localStorage.getItem('lastResetWeek') || currentWeek;

// Inicializar sistema semanal
function initializeWeeklySystem() {
    // Verificar si es una nueva semana
    if (currentWeek !== lastResetWeek) {
        resetAllSteps();
        lastResetWeek = currentWeek;
        localStorage.setItem('lastResetWeek', currentWeek);
    }
    
    // Actualizar estadísticas
    updateStats();
    updateWeekProgress();
}

// Obtener semana actual del año
function getCurrentWeek() {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDaysOfYear = (now - startOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}

// Obtener rango de fechas de la semana actual
function getWeekRange() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1)); // Lunes
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    const formatDate = (date) => date.toLocaleDateString('es-ES', { day: 'numeric', month: 'short' });
    
    return `${formatDate(startOfWeek)} - ${formatDate(endOfWeek)}`;
}

// Calcular progreso de la semana (0-100%)
function getWeekProgress() {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay() + (now.getDay() === 0 ? -6 : 1));
    startOfWeek.setHours(0, 0, 0, 0);
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);
    
    const totalWeek = endOfWeek - startOfWeek;
    const elapsed = now - startOfWeek;
    
    return Math.min(100, Math.max(0, (elapsed / totalWeek) * 100));
}

// Reiniciar todos los pasos
function resetAllSteps() {
    if (students.length > 0) {
        students.forEach(student => {
            student.steps = 0;
        });
        saveToLocalStorage();
        renderStudents();
        showResetNotification();
    }
}

// Mostrar notificación de reinicio
function showResetNotification() {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(135deg, var(--verde-bosque), var(--azul-oceano));
        color: white;
        padding: 15px 20px;
        border-radius: 10px;
        box-shadow: var(--sombra-fuerte);
        z-index: 10000;
        animation: aparecerNotificacion 0.5s ease-out;
    `;
    notification.innerHTML = `
        <strong>¡Nueva semana comenzada!</strong>
        <p>Los contadores de pasos han sido reiniciados.</p>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'desaparecerNotificacion 0.5s ease-out forwards';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 500);
    }, 3000);
}

// Actualizar estadísticas
function updateStats() {
    const totalSteps = students.reduce((sum, student) => sum + student.steps, 0);
    document.getElementById('total-steps').textContent = totalSteps.toLocaleString();
    
    // Actualizar top 5
    updateTopStudents();
    
    // Actualizar rango de semana
    document.getElementById('week-range').textContent = getWeekRange();
}

// Actualizar top 5 estudiantes
function updateTopStudents() {
    const topStudentsContainer = document.getElementById('top-students');
    const sortedStudents = [...students].sort((a, b) => b.steps - a.steps).slice(0, 5);
    
    if (sortedStudents.length === 0) {
        topStudentsContainer.innerHTML = '<div class="empty-state">¡Añade alumnos para ver el ranking!</div>';
        return;
    }
    
    topStudentsContainer.innerHTML = sortedStudents.map((student, index) => `
        <div class="top-item">
            <div class="rank rank-${index + 1}">${index + 1}</div>
            <div class="student-info">
                <div class="student-name">${student.name}</div>
                <div class="student-steps">${student.steps.toLocaleString()} pasos</div>
            </div>
        </div>
    `).join('');
}

// Actualizar progreso de la semana
function updateWeekProgress() {
    const progress = getWeekProgress();
    const progressFill = document.getElementById('week-progress');
    const progressText = document.getElementById('progress-text');
    
    progressFill.style.width = `${progress}%`;
    progressText.textContent = `${Math.round(progress)}% de la semana`;
}

// Event Listeners para el panel de estadísticas
document.addEventListener('DOMContentLoaded', function() {
    // Inicializar sistema semanal
    initializeWeeklySystem();
    
    // Botón de reinicio manual
    document.getElementById('reset-stats').addEventListener('click', function() {
        if (confirm('¿Estás seguro de que quieres reiniciar todos los contadores de pasos? Esto no se puede deshacer.')) {
            resetAllSteps();
        }
    });
    
    // Actualizar estadísticas cuando cambien los pasos
    const originalUpdateSteps = updateSteps;
    updateSteps = function(index, amount) {
        originalUpdateSteps(index, amount);
        updateStats();
    };
    
    const originalSetManualSteps = setManualSteps;
    setManualSteps = function(index, steps) {
        originalSetManualSteps(index, steps);
        updateStats();
    };
    
    // Actualizar progreso cada hora
    setInterval(updateWeekProgress, 3600000);
});

// Añadir estas animaciones al CSS
const statsStyle = document.createElement('style');
statsStyle.textContent = `
    @keyframes aparecerNotificacion {
        0% { opacity: 0; transform: translateY(-20px) scale(0.9); }
        100% { opacity: 1; transform: translateY(0) scale(1); }
    }
    
    @keyframes desaparecerNotificacion {
        0% { opacity: 1; transform: translateY(0) scale(1); }
        100% { opacity: 0; transform: translateY(-20px) scale(0.9); }
    }
`;
document.head.appendChild(statsStyle);
// --- SISTEMA DE RETOS CON MODAL - COMPLETO Y FUNCIONAL ---

// Estructura de retos semanales
let weeklyChallenges = {
    group: {
        target: 50000,
        current: 0,
        completed: false,
        reward: 1000
    },
    individual: [
        {
            id: 1,
            type: "daily_steps",
            target: 5000,
            current: 0,
            completed: false,
            reward: 200,
            description: "Camina 5,000 pasos en un día"
        },
        {
            id: 2,
            type: "personal_record",
            target: 1,
            current: 0,
            completed: false,
            reward: 300,
            description: "Supera tu récord personal"
        },
        {
            id: 3,
            type: "consecutive_days",
            target: 3,
            current: 0,
            completed: false,
            reward: 500,
            description: "Completa 3 días consecutivos caminando"
        }
    ]
};

// Variables globales
let currentModalChallenge = null;

// Inicializar sistema de retos
function initializeChallengesSystem() {
    console.log("Inicializando sistema de retos dinámicos...");
    
    // Cargar retos dinámicos primero
    loadDynamicChallenges();
    
    // Luego actualizar progreso y display
    updateChallengesProgress();
    updateChallengesDisplay();
    
    // Configurar event listeners
    setupChallengeEventListeners();
    setupModalEventListeners();
    
    console.log("Sistema de retos dinámicos inicializado");
}

// Cargar progreso de retos desde localStorage
function loadChallengesProgress() {
    const saved = localStorage.getItem('weeklyChallenges');
    if (saved) {
        const parsed = JSON.parse(saved);
        // Solo cargar si es la misma semana
        if (parsed.week === getCurrentWeek()) {
            weeklyChallenges = parsed.data;
        }
    }
    console.log("Retos cargados:", weeklyChallenges);
}

// Guardar progreso de retos
function saveChallengesProgress() {
    const data = {
        week: getCurrentWeek(),
        data: weeklyChallenges
    };
    localStorage.setItem('weeklyChallenges', JSON.stringify(data));
}

// Obtener semana actual del año
function getCurrentWeek() {
    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const pastDaysOfYear = (now - startOfYear) / 86400000;
    return Math.ceil((pastDaysOfYear + startOfYear.getDay() + 1) / 7);
}

// Configurar event listeners para los retos
function setupChallengeEventListeners() {
    console.log("Configurando event listeners de retos...");
    
    // Reto grupal - hacer click en toda la tarjeta
    const groupChallenge = document.querySelector('.group-challenge');
    if (groupChallenge) {
        groupChallenge.addEventListener('click', (e) => {
            console.log("Clic en reto grupal");
            openRewardsModal('group');
        });
    }

    // Retos individuales - hacer click en cada tarjeta
    const individualChallenges = document.querySelectorAll('.individual-challenge.clickable');
    individualChallenges.forEach(challenge => {
        challenge.addEventListener('click', (e) => {
            const challengeId = parseInt(challenge.dataset.challenge);
            console.log("Clic en reto individual:", challengeId);
            openRewardsModal(challengeId);
        });
    });

    // Botón específico del reto grupal
    const viewGroupBtn = document.querySelector('.view-rewards-btn');
    if (viewGroupBtn) {
        viewGroupBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Evitar que se dispare el evento del contenedor
            console.log("Clic en botón ver recompensas grupal");
            openRewardsModal('group');
        });
    }
}

// Configurar event listeners del modal
function setupModalEventListeners() {
    console.log("Configurando event listeners del modal...");
    
    const modal = document.getElementById('rewards-modal');
    const closeBtn = document.querySelector('.close-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const claimAllBtn = document.getElementById('claim-all-rewards');
    
    if (!modal || !closeBtn || !closeModalBtn || !claimAllBtn) {
        console.error("Elementos del modal no encontrados");
        return;
    }
    
    // Cerrar modal
    closeBtn.addEventListener('click', closeRewardsModal);
    closeModalBtn.addEventListener('click', closeRewardsModal);
    
    // Cerrar al hacer clic fuera
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeRewardsModal();
        }
    });
    
    // Reclamar todas las recompensas
    claimAllBtn.addEventListener('click', claimAllRewards);
}

// Abrir modal de recompensas
function openRewardsModal(challengeId) {
    console.log("Abriendo modal para reto:", challengeId);
    
    currentModalChallenge = challengeId;
    const modal = document.getElementById('rewards-modal');
    const isGroup = challengeId === 'group';
    
    if (!modal) {
        console.error("Modal no encontrado");
        return;
    }
    
    // Obtener la información ACTUALIZADA del reto (no la estática)
    const challenge = isGroup ? weeklyChallenges.group : 
                     weeklyChallenges.individual.find(c => c.id === challengeId);
    
    if (!challenge) {
        console.error("Reto no encontrado:", challengeId);
        return;
    }
    
    // ACTUALIZAR: Usar datos dinámicos en lugar de texto estático
    document.getElementById('modal-title').textContent = 
        isGroup ? (challenge.title || 'Recompensas del Reto Grupal') : 
                 (challenge.title || `Recompensas del Reto ${challengeId}`);
    
    document.getElementById('modal-description').textContent = 
        challenge.description || (isGroup ? '¡Entre todos conseguimos 50,000 pasos esta semana!' : 'Reto individual');
    
    document.getElementById('modal-reward').textContent = `+${challenge.reward} pasos`;
    
    // Cargar lista de alumnos que completaron el reto (siempre con datos actuales)
    loadCompletedStudents(challengeId);
    
    // Mostrar modal
    modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
    
    console.log("Modal abierto con datos dinámicos:", challenge);
}

function refreshChallengesFromProfe() {
    console.log("Actualizando retos desde profe.js...");
    
    // Recargar los retos dinámicos
    loadDynamicChallenges();
    
    // Actualizar el progreso
    updateChallengesProgress();
    
    // Actualizar la visualización
    updateChallengesDisplay();
    
    console.log("Retos actualizados desde profe.js");
}

// Cerrar modal
function closeRewardsModal() {
    const modal = document.getElementById('rewards-modal');
    if (modal) {
        modal.style.display = 'none';
        document.body.style.overflow = 'auto';
        currentModalChallenge = null;
        console.log("Modal cerrado");
    }
}

function mapChallengeType(type) {
    const typeMap = {
        'steps': 'daily_steps',
        'record': 'personal_record', 
        'consecutive': 'consecutive_days',
        'custom': 'custom_challenge'
    };
    return typeMap[type] || 'custom_challenge';
}

// Cargar alumnos que completaron el reto
function loadCompletedStudents(challengeId) {
    const studentsList = document.getElementById('completed-students-list');
    const isGroup = challengeId === 'group';
    
    if (!studentsList) return;
    
    let completedStudents = isGroup ? getGroupChallengeStudents() : getStudentsForChallenge(challengeId);
    
    console.log(`Estudiantes que pueden reclamar reto ${challengeId}:`, completedStudents);
    
    if (completedStudents.length === 0) {
        studentsList.innerHTML = `
            <div class="empty-state">
                <p>📝 Ningún alumno puede reclamar este reto todavía</p>
                <p class="empty-subtitle">¡Completa el reto primero!</p>
            </div>
        `;
        document.getElementById('claim-all-rewards').disabled = true;
    } else {
        studentsList.innerHTML = completedStudents.map(student => `
            <div class="student-reward-item ${student.claimed ? 'claimed' : ''}">
                <div class="student-info-reward">
                    <img src="${student.photo || 'https://via.placeholder.com/100?text=🌍'}" 
                         alt="${student.name}" class="student-avatar">
                    <div class="student-details">
                        <div class="student-name-reward">${student.name}</div>
                        <div class="student-achievement">${student.achievement}</div>
                    </div>
                </div>
                <button class="claim-single-btn" 
                        data-student-id="${student.id}" 
                        ${student.claimed ? 'disabled' : ''}>
                    ${student.claimed ? '✅ Reclamado' : '🎁 Reclamar'}
                </button>
            </div>
        `).join('');
        
        // Configurar event listeners para los botones individuales
        studentsList.querySelectorAll('.claim-single-btn:not(:disabled)').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const studentId = parseInt(e.target.dataset.studentId);
                claimSingleReward(challengeId, studentId);
            });
        });
        
        // Habilitar/deshabilitar botón "Reclamar Todas"
        const allClaimed = completedStudents.every(s => s.claimed);
        document.getElementById('claim-all-rewards').disabled = allClaimed;
    }
}

// Obtener estudiantes que completaron un reto individual
function getStudentsForChallenge(challengeId) {
    const challenge = weeklyChallenges.individual.find(c => c.id === challengeId);
    
    if (!challenge) return [];

    console.log(`Buscando estudiantes para reto ${challengeId}: ${challenge.description}`);

    // Para retos individuales, consideramos que TODOS los estudiantes con pasos > 0 pueden reclamar
    // (esto es una simplificación - puedes ajustar la lógica según cada reto)
    return students.filter((student, index) => {
        let completed = false;
        
        switch(challenge.type) {
            case "daily_steps":
                // Si el estudiante tiene más pasos que el target diario
                completed = student.steps >= challenge.target;
                break;
            case "personal_record":
                // Si el estudiante superó su récord personal
                if (!student.personalRecord) student.personalRecord = 0;
                completed = student.steps > student.personalRecord;
                break;
            case "consecutive_days":
                // Si el estudiante tiene suficientes días consecutivos
                if (!student.consecutiveDays) student.consecutiveDays = 1;
                completed = student.consecutiveDays >= challenge.target;
                break;
            default:
                // Para cualquier otro reto, si tiene pasos puede reclamar
                completed = student.steps > 0;
        }
        
        return completed;
    }).map((student, index) => ({
        id: index,
        name: student.name,
        photo: student.photo,
        steps: student.steps,
        achievement: `${student.steps.toLocaleString()} pasos`,
        claimed: student.claimedRewards && student.claimedRewards[challengeId]
    }));
}

function getGroupChallengeStudents() {
    // Si el reto grupal está completado, TODOS los estudiantes pueden reclamar
    if (weeklyChallenges.group.completed) {
        return students.map((student, index) => ({
            id: index,
            name: student.name,
            photo: student.photo, 
            steps: student.steps,
            achievement: `${student.steps.toLocaleString()} pasos contribuidos`,
            claimed: student.claimedRewards && student.claimedRewards['group']
        }));
    }
    return [];
}

// Reclamar recompensa individual
function claimSingleReward(challengeId, studentId) {
    console.log("Reclamando recompensa individual:", challengeId, studentId);
    
    const student = students[studentId];
    const isGroup = challengeId === 'group';
    const challenge = isGroup ? weeklyChallenges.group : 
                     weeklyChallenges.individual.find(c => c.id === challengeId);
    
    if (student && challenge) {
        const alreadyClaimed = student.claimedRewards && student.claimedRewards[challengeId];
        
        if (!alreadyClaimed) {
            // Aplicar recompensa
            student.steps += challenge.reward;
            
            // Marcar como reclamado
            if (!student.claimedRewards) student.claimedRewards = {};
            student.claimedRewards[challengeId] = true;
            
            saveToLocalStorage();
            renderStudents();
            updateStats();
            
            // Mostrar animación
            showRewardAnimation(challenge.reward, student.name);
            
            // Actualizar lista en modal
            loadCompletedStudents(challengeId);
            
            console.log(`Recompensa de ${challenge.reward} pasos aplicada a ${student.name}`);
        }
    }
}

// Reclamar todas las recompensas
function claimAllRewards() {
    console.log("Reclamando todas las recompensas para reto:", currentModalChallenge);
    
    const isGroup = currentModalChallenge === 'group';
    const challenge = isGroup ? weeklyChallenges.group : 
                     weeklyChallenges.individual.find(c => c.id === currentModalChallenge);
    
    const studentsList = document.getElementById('completed-students-list');
    const unclaimedStudents = studentsList.querySelectorAll('.claim-single-btn:not(:disabled)');
    
    if (unclaimedStudents.length === 0) {
        console.log("No hay recompensas por reclamar");
        return;
    }
    
    let totalRewarded = 0;
    let studentsRewarded = 0;
    
    unclaimedStudents.forEach(btn => {
        const studentId = parseInt(btn.dataset.studentId);
        const student = students[studentId];
        
        if (student && challenge) {
            const alreadyClaimed = student.claimedRewards && student.claimedRewards[currentModalChallenge];
            
            if (!alreadyClaimed) {
                student.steps += challenge.reward;
                totalRewarded += challenge.reward;
                studentsRewarded++;
                
                if (!student.claimedRewards) student.claimedRewards = {};
                student.claimedRewards[currentModalChallenge] = true;
            }
        }
    });
    
    if (studentsRewarded > 0) {
        saveToLocalStorage();
        renderStudents();
        updateStats();
        
        // Mostrar animación
        showRewardAnimation(totalRewarded, `${studentsRewarded} alumnos`);
        
        // Actualizar lista
        loadCompletedStudents(currentModalChallenge);
        
        console.log(`Recompensas aplicadas: ${totalRewarded} pasos a ${studentsRewarded} alumnos`);
    }
}

// Actualizar progreso de retos
function updateChallengesProgress() {
    updateGroupChallengeProgress();
    updateIndividualChallengesProgress();
    updateChallengesDisplay();
    saveChallengesProgress();
}

// Progreso del reto grupal
function updateGroupChallengeProgress() {
    const totalSteps = students.reduce((sum, student) => sum + student.steps, 0);
    weeklyChallenges.group.current = totalSteps;
    weeklyChallenges.group.completed = totalSteps >= weeklyChallenges.group.target;
}

// Progreso de retos individuales
function updateIndividualChallengesProgress() {
    if (!weeklyChallenges.individual) return;

    weeklyChallenges.individual.forEach(challenge => {
        const completedStudents = getStudentsForChallenge(challenge.id);
        challenge.completed = completedStudents.length > 0;
        
        console.log(`Reto ${challenge.id}: ${completedStudents.length} estudiantes pueden reclamar`);
    });
}

function forceCompleteChallenges() {
    console.log("Forzando completado de retos...");
    
    // Marcar reto grupal como completado
    weeklyChallenges.group.completed = true;
    
    // Marcar todos los retos individuales como completados
    weeklyChallenges.individual.forEach(challenge => {
        challenge.completed = true;
    });
    
    // Actualizar la visualización
    updateChallengesDisplay();
    
    console.log("Todos los retos marcados como completados");
}

// Actualizar display de retos en el panel
function updateChallengesDisplay() {
    // Reto grupal
    const groupProgress = (weeklyChallenges.group.current / weeklyChallenges.group.target) * 100;
    const groupProgressElement = document.getElementById('group-progress');
    const groupProgressText = document.getElementById('group-progress-text');
    const groupCompletion = document.getElementById('group-completion');
    
    if (groupProgressElement) {
        groupProgressElement.style.width = `${Math.min(100, groupProgress)}%`;
    }
    if (groupProgressText) {
        groupProgressText.textContent = 
            `${weeklyChallenges.group.current.toLocaleString()}/${weeklyChallenges.group.target.toLocaleString()} pasos`;
    }
    if (groupCompletion) {
        const completedCount = weeklyChallenges.group.completed ? students.length : 0;
        groupCompletion.textContent = `${completedCount} alumnos`;
    }

    // Retos individuales
    weeklyChallenges.individual.forEach(challenge => {
        const completedStudents = getStudentsForChallenge(challenge.id);
        const completionBadge = document.getElementById(`completion-${challenge.id}`);
        
        if (completionBadge) {
            const countElement = completionBadge.querySelector('.completed-count');
            if (countElement) {
                countElement.textContent = completedStudents.length;
            }
        }
    });
}

// Mostrar animación de recompensa
function showRewardAnimation(amount, recipient) {
    console.log(`Mostrando animación: ${amount} pasos para ${recipient}`);
    
    // Crear notificación
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        background: linear-gradient(135deg, var(--verde-bosque), var(--azul-oceano));
        color: white;
        padding: 20px 30px;
        border-radius: 15px;
        box-shadow: var(--sombra-fuerte);
        z-index: 10000;
        text-align: center;
        animation: aparecerNotificacion 0.5s ease-out;
    `;
    notification.innerHTML = `
        <div style="font-size: 2rem; margin-bottom: 10px;">🎉</div>
        <div style="font-weight: bold; font-size: 1.2rem;">¡Recompensa Obtenida!</div>
        <div>+${amount} pasos para ${recipient}</div>
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'desaparecerNotificacion 0.5s ease-out forwards';
        setTimeout(() => {
            if (document.body.contains(notification)) {
                document.body.removeChild(notification);
            }
        }, 500);
    }, 2000);
}

// Añadir estas animaciones al CSS si no existen
function addRewardAnimations() {
    if (!document.querySelector('#reward-animations')) {
        const style = document.createElement('style');
        style.id = 'reward-animations';
        style.textContent = `
            @keyframes aparecerNotificacion {
                0% { opacity: 0; transform: translate(-50%, -40%); }
                100% { opacity: 1; transform: translate(-50%, -50%); }
            }
            
            @keyframes desaparecerNotificacion {
                0% { opacity: 1; transform: translate(-50%, -50%); }
                100% { opacity: 0; transform: translate(-50%, -60%); }
            }
        `;
        document.head.appendChild(style);
    }
}

// Inicializar cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', function() {
    console.log("DOM cargado - Inicializando sistemas...");
    addRewardAnimations();
    
    // Inicializar sistema de retos
    setTimeout(() => {
        initializeChallengesSystem();
    }, 100);
    
    // Sobrescribir funciones para actualizar retos automáticamente
    const originalUpdateSteps = updateSteps;
    if (originalUpdateSteps) {
        updateSteps = function(index, amount) {
            originalUpdateSteps(index, amount);
            updateChallengesProgress();
        };
    }
    
    const originalSetManualSteps = setManualSteps;
    if (originalSetManualSteps) {
        setManualSteps = function(index, steps) {
            originalSetManualSteps(index, steps);
            updateChallengesProgress();
        };
    }
});

// Función para forzar la actualización de retos (útil para debugging)
function forceUpdateChallenges() {
    updateChallengesProgress();
    console.log("Retos actualizados forzosamente");
}


// Añade esto a tu JavaScript existente
function initializePanelToggles() {
    const leftToggle = document.querySelector('.panel-toggle.left');
    const rightToggle = document.querySelector('.panel-toggle.right');
    const statsPanel = document.getElementById('stats-panel');
    const challengesPanel = document.getElementById('challenges-panel');
    
    if (leftToggle && statsPanel) {
        leftToggle.addEventListener('click', () => {
            statsPanel.classList.toggle('show');
        });
    }
    
    if (rightToggle && challengesPanel) {
        rightToggle.addEventListener('click', () => {
            challengesPanel.classList.toggle('show');
        });
    }
    
    // Cerrar paneles al hacer click fuera
    document.addEventListener('click', (e) => {
        if (!statsPanel.contains(e.target) && !leftToggle.contains(e.target)) {
            statsPanel.classList.remove('show');
        }
        if (!challengesPanel.contains(e.target) && !rightToggle.contains(e.target)) {
            challengesPanel.classList.remove('show');
        }
    });
}

// Inicializar en DOMContentLoaded
document.addEventListener('DOMContentLoaded', function() {
    initializePanelToggles();
});

// index.js - FUNCIONES DE RENDERIZADO DINÁMICO

// Función para renderizar retos individuales dinámicamente
// Actualizar la función renderIndividualChallenges
function renderIndividualChallenges() {
    const challengesList = document.querySelector('.challenges-list');
    
    if (!challengesList) {
        console.error('No se encontró el contenedor de retos individuales');
        return;
    }

    // Limpiar retos existentes
    challengesList.innerHTML = '';

    // Verificar si hay retos individuales
    if (!weeklyChallenges.individual || weeklyChallenges.individual.length === 0) {
        challengesList.innerHTML = `
            <div class="empty-challenges">
                <p>📝 No hay retos individuales esta semana</p>
                <p>El profesor creará nuevos retos pronto.</p>
            </div>
        `;
        return;
    }

    // Generar HTML para cada reto individual CON DATOS DINÁMICOS
    challengesList.innerHTML = weeklyChallenges.individual.map(challenge => `
        <div class="individual-challenge clickable" data-challenge="${challenge.id}">
            <div class="challenge-info">
                <div class="challenge-icon">${getChallengeIcon(challenge.originalType)}</div>
                <div class="challenge-details">
                    <h4 class="challenge-title">${challenge.title || `Reto ${challenge.id}`}</h4>
                    <p class="challenge-text">${challenge.description}</p>
                    <div class="challenge-meta">
                        <span class="target">Meta: ${challenge.target.toLocaleString()} ${getTargetUnit(challenge.type)}</span>
                        <span class="reward-small">+${challenge.reward} pasos</span>
                    </div>
                </div>
            </div>
            <div class="challenge-status">
                <div class="completion-badge" id="completion-${challenge.id}">
                    <span class="completed-count">0</span>
                    <span class="completed-text">completado</span>
                </div>
                <div class="status-icon">🔍</div>
            </div>
        </div>
    `).join('');

    // Re-configurar event listeners después de renderizar
    setupIndividualChallengeEventListeners();
}

// Función auxiliar para obtener la unidad de la meta
function getTargetUnit(challengeType) {
    const units = {
        'daily_steps': 'pasos',
        'personal_record': 'récord', 
        'consecutive_days': 'días',
        'custom_challenge': ''
    };
    return units[challengeType] || '';
}
// Función para actualizar el reto grupal
function updateGroupChallengeDisplay() {
    const groupProgress = (weeklyChallenges.group.current / weeklyChallenges.group.target) * 100;
    const groupProgressElement = document.getElementById('group-progress');
    const groupProgressText = document.getElementById('group-progress-text');
    const groupCompletion = document.getElementById('group-completion');
    const groupRewardBadge = document.querySelector('.group-challenge .reward-badge');
    const groupDescription = document.querySelector('.group-challenge p');

    // Actualizar progreso
    if (groupProgressElement) {
        groupProgressElement.style.width = `${Math.min(100, groupProgress)}%`;
    }
    
    if (groupProgressText) {
        groupProgressText.textContent = 
            `${weeklyChallenges.group.current.toLocaleString()}/${weeklyChallenges.group.target.toLocaleString()} pasos`;
    }
    
    if (groupCompletion) {
        const completedCount = weeklyChallenges.group.completed ? students.length : 0;
        groupCompletion.textContent = `${completedCount} alumnos`;
    }

    // Actualizar recompensa y descripción si existen
    if (groupRewardBadge) {
        groupRewardBadge.textContent = `🏆 +${weeklyChallenges.group.reward} pasos`;
    }
    
    if (groupDescription) {
        groupDescription.textContent = weeklyChallenges.group.description || 
                                     `¡Entre todos conseguimos ${weeklyChallenges.group.target.toLocaleString()} pasos esta semana!`;
    }
}

// Función para obtener iconos según el tipo de reto
function getChallengeIcon(challengeType) {
    const icons = {
        'steps': '🚶‍♂️',
        'record': '🏃‍♀️',
        'consecutive': '🌈',
        'custom': '⭐'
    };
    return icons[challengeType] || '🎯';
}

// Configurar event listeners para retos individuales dinámicos
function setupIndividualChallengeEventListeners() {
    const individualChallenges = document.querySelectorAll('.individual-challenge.clickable');
    
    individualChallenges.forEach(challenge => {
        // Remover event listeners existentes para evitar duplicados
        challenge.replaceWith(challenge.cloneNode(true));
    });

    // Agregar nuevos event listeners
    const freshChallenges = document.querySelectorAll('.individual-challenge.clickable');
    
    freshChallenges.forEach(challenge => {
        challenge.addEventListener('click', (e) => {
            const challengeId = parseInt(challenge.dataset.challenge);
            console.log("Clic en reto individual:", challengeId);
            openRewardsModal(challengeId);
        });
    });
}

// Función para actualizar contadores de completados
function updateCompletionCounters() {
    if (!weeklyChallenges.individual) return;
    
    weeklyChallenges.individual.forEach(challenge => {
        const completedStudents = getStudentsForChallenge(challenge.id);
        const completionBadge = document.getElementById(`completion-${challenge.id}`);
        
        if (completionBadge) {
            const countElement = completionBadge.querySelector('.completed-count');
            if (countElement) {
                countElement.textContent = completedStudents.length;
                
                // Opcional: cambiar estilo si está completado
                if (challenge.completed) {
                    completionBadge.classList.add('completed');
                } else {
                    completionBadge.classList.remove('completed');
                }
            }
        }
    });
}

// Función principal para actualizar todo el display de retos
function updateChallengesDisplay() {
    updateGroupChallengeDisplay();
    updateCompletionCounters();
    
    // Solo renderizar individuales si no existen o hay cambios
    const existingChallenges = document.querySelectorAll('.individual-challenge').length;
    if (existingChallenges !== weeklyChallenges.individual.length) {
        renderIndividualChallenges();
    }
}

// Modificar loadDynamicChallenges para mejor manejo de datos
function loadDynamicChallenges() {
    console.log("Cargando retos dinámicos...");
    
    // Cargar retos del profesor
    const teacherChallenges = localStorage.getItem('teacherChallenges');
    
    if (teacherChallenges) {
        try {
            const challengesData = JSON.parse(teacherChallenges);
            console.log("Retos del profesor encontrados:", challengesData);
            
            // Cargar reto grupal (semanal)
            if (challengesData.weekly && challengesData.weekly.length > 0) {
                const weeklyChallenge = challengesData.weekly[0];
                weeklyChallenges.group = {
                    target: weeklyChallenge.target || 50000,
                    current: weeklyChallenges.group?.current || 0, // Mantener el progreso actual
                    completed: weeklyChallenges.group?.completed || false,
                    reward: weeklyChallenge.reward || 1000,
                    description: weeklyChallenge.description || "¡Reto grupal semanal!",
                    title: weeklyChallenge.title || "Reto Grupal Semanal"
                };
                console.log("Reto grupal actualizado:", weeklyChallenges.group);
            }
            
            // Cargar retos individuales (diarios)
            if (challengesData.daily && challengesData.daily.length > 0) {
                weeklyChallenges.individual = challengesData.daily.map((challenge, index) => {
                    // Buscar si ya existe este reto para mantener el progreso
                    const existingChallenge = weeklyChallenges.individual?.find(c => c.id === index + 1);
                    
                    return {
                        id: index + 1,
                        type: mapChallengeType(challenge.type),
                        target: challenge.target || 5000,
                        current: existingChallenge?.current || 0, // Mantener progreso
                        completed: existingChallenge?.completed || false,
                        reward: challenge.reward || 200,
                        description: challenge.description || "Reto individual",
                        title: challenge.title || `Reto ${index + 1}`,
                        originalType: challenge.type || 'custom'
                    };
                });
                console.log("Retos individuales actualizados:", weeklyChallenges.individual);
            }
            
        } catch (error) {
            console.error("Error cargando retos del profesor:", error);
            loadDefaultChallenges();
        }
    } else {
        console.log("No hay retos del profesor, cargando por defecto");
        loadDefaultChallenges();
    }
    
    // Guardar el progreso actualizado
    saveChallengesProgress();
}


// Función para forzar recarga completa
function reloadChallenges() {
    loadDynamicChallenges();
    updateChallengesProgress(); // Actualizar progreso con datos actuales
    updateChallengesDisplay();
    console.log("Retos completamente recargados");
}

// Modificar initializeChallengesSystem para usar el nuevo sistema
function initializeChallengesSystem() {
    console.log("Inicializando sistema de retos dinámicos...");
    loadDynamicChallenges();
    updateChallengesProgress();
    setupChallengeEventListeners(); // Esto configurará el reto grupal
    setupModalEventListeners();
    updateChallengesDisplay();
}

function loadDefaultChallenges() {
    weeklyChallenges.group = {
        target: 50000,
        current: weeklyChallenges.group?.current || 0,
        completed: weeklyChallenges.group?.completed || false,
        reward: 1000,
        description: "¡Entre todos conseguimos 50,000 pasos esta semana!",
        title: "Reto Grupal"
    };
    
    weeklyChallenges.individual = [
        {
            id: 1,
            type: "daily_steps",
            target: 5000,
            current: weeklyChallenges.individual?.[0]?.current || 0,
            completed: weeklyChallenges.individual?.[0]?.completed || false,
            reward: 200,
            description: "Camina 5,000 pasos en un día",
            title: "Meta Diaria",
            originalType: "steps"
        },
        {
            id: 2,
            type: "personal_record", 
            target: 1,
            current: weeklyChallenges.individual?.[1]?.current || 0,
            completed: weeklyChallenges.individual?.[1]?.completed || false,
            reward: 300,
            description: "Supera tu récord personal",
            title: "Nuevo Récord", 
            originalType: "record"
        },
        {
            id: 3,
            type: "consecutive_days",
            target: 3, 
            current: weeklyChallenges.individual?.[2]?.current || 0,
            completed: weeklyChallenges.individual?.[2]?.completed || false,
            reward: 500,
            description: "Completa 3 días consecutivos caminando",
            title: "Racha Consecutiva",
            originalType: "consecutive"
        }
    ];
}

// Añadir esta función para forzar actualización cuando se crean nuevos retos
function forceChallengesUpdate() {
    console.log("Forzando actualización completa de retos...");
    loadDynamicChallenges();
    updateChallengesProgress();
    updateChallengesDisplay();
    
    // Re-configurar event listeners por si hay nuevos retos
    setupChallengeEventListeners();
    
    console.log("Retos completamente actualizados");
}

// 6. INICIALIZAR PROPIEDADES FALTANTES EN ESTUDIANTES
function initializeStudentProperties() {
    students.forEach(student => {
        if (!student.claimedRewards) student.claimedRewards = {};
        if (!student.personalRecord) student.personalRecord = 0;
        if (!student.consecutiveDays) student.consecutiveDays = 1;
    });
    saveToLocalStorage();
}

document.getElementById('profesor-btn').addEventListener('click', function() {
    window.location.href = 'profe.html';
});