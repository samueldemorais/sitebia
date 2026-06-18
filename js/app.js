/**
 * O Encontro das Marés — App Principal
 * Lógica de interação do álbum de figurinhas
 */

// ─── Data das Figurinhas ───
const STICKERS = [
  {
    id: 1,
    title: 'No Musical',
    caption: '05/04 — Nossa primeira foto e você nem sabia',
    image: 'assets/stickers/1.jpeg',
    special: false,
  },
  {
    id: 2,
    title: 'Primeira Mensagem',
    caption: '06/04 — Nossa primeira conversa, aqui você estava com ranço de mim',
    image: 'assets/stickers/2.png',
    special: false,
  },
  {
    id: 3,
    title: 'Primeira Saída',
    caption: '23/05 — Depois de quase 50 dias, resolvi te chamar pra sair (demorei né?)',
    image: 'assets/stickers/3.jpeg',
    special: false,
  },
  {
    id: 4,
    title: 'Segunda Saída',
    caption: '03/06 — Você me fez ir a uma aula de pilates, fui só pra te ver (odeio pilates)',
    image: 'assets/stickers/4.jpeg',
    special: false,
  },
  {
    id: 5,
    title: 'Terceira Saída',
    caption: '11/06 — O dia que admirei você ser tão linda mesmo depois de um dia intenso de trabalho',
    image: 'assets/stickers/5.jpeg',
    special: false,
  },
  {
    id: 6,
    title: 'Com os Amigos',
    caption: '12/06 — Primeira saída com os amigos, descobri seu bom gosto para forró',
    image: 'assets/stickers/6.jpeg',
    special: false,
  },
  {
    id: 7,
    title: 'Nossa Foto',
    caption: '12/06 — Nossa primeira foto juninos, esse mês vai ter mais algumas assim haha',
    image: 'assets/stickers/7.jpeg',
    special: false,
  },
  {
    id: 8,
    title: '💌 Figurinha Premiada',
    caption: '💌',
    image: 'assets/stickers/8.svg',
    special: true,
  },
];

// ─── Estado do App ───
let state = {
  openedPacks: [],      // IDs dos pacotes abertos
  collectedStickers: [], // IDs no inventário
  placedStickers: [],    // IDs colados no álbum
  selectedSticker: null, // ID selecionado atualmente
  currentScreen: 'cover',
  specialUnlocked: false,
  accepted: false,
};

// ─── Sistemas Visuais ───
let particles = null;
let confetti = null;

// ─── Init ───
document.addEventListener('DOMContentLoaded', () => {
  loadState();
  particles = new ParticleSystem('particles-canvas');
  confetti = new ConfettiSystem('confetti-canvas');
  bindEvents();
  restoreProgress();
});

// ─── LocalStorage ───
function saveState() {
  try {
    localStorage.setItem('mares_state', JSON.stringify(state));
  } catch (e) {
    // silently fail
  }
}

function loadState() {
  try {
    const saved = localStorage.getItem('mares_state');
    if (saved) {
      const parsed = JSON.parse(saved);
      state = { ...state, ...parsed };
    }
  } catch (e) {
    // silently fail
  }
}

// ─── Restaurar Progresso ───
function restoreProgress() {
  if (state.accepted) {
    showScreen('finale');
    showAccepted();
    return;
  }

  if (state.currentScreen === 'album' || state.openedPacks.length > 0) {
    showScreen('album');

    // Restore opened packs
    state.openedPacks.forEach((id) => {
      const pack = document.querySelector(`.pack[data-pack="${id}"]`);
      if (pack) pack.classList.add('opened');
    });

    // Restore collected stickers to inventory
    state.collectedStickers.forEach((id) => {
      addToInventory(id, false);
    });

    // Restore placed stickers
    state.placedStickers.forEach((id) => {
      placeSticker(id, false);
    });

    // Check special unlock
    if (state.specialUnlocked && !state.placedStickers.includes(8)) {
      // Special was unlocked but not placed yet — add to inventory
      if (state.collectedStickers.includes(8)) {
        addToInventory(8, false);
      }
    }

    return;
  }

  showScreen('cover');
}

// ─── Screen Navigation ───
function showScreen(name) {
  document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
  const target = name === 'cover' ? 'cover' : name === 'album' ? 'album-screen' : 'finale';
  const el = document.getElementById(target);
  if (el) el.classList.add('active');
  state.currentScreen = name;
  saveState();
}

// ─── Bind Events ───
function bindEvents() {
  // Cover → Album
  document.getElementById('btn-open-album').addEventListener('click', () => {
    showScreen('album');
  });

  // Pack clicks
  document.querySelectorAll('.pack').forEach((pack) => {
    pack.addEventListener('click', () => {
      const id = parseInt(pack.dataset.pack);
      if (!state.openedPacks.includes(id)) {
        openPack(id);
      }
    });
  });

  // Slot clicks
  document.querySelectorAll('.sticker-slot').forEach((slot) => {
    slot.addEventListener('click', () => {
      const slotId = parseInt(slot.dataset.slot);
      if (state.selectedSticker !== null && !state.placedStickers.includes(slotId)) {
        if (state.selectedSticker === slotId) {
          animateFlyToSlot(slotId);
        } else {
          // Wrong slot — shake
          slot.classList.add('shake');
          setTimeout(() => slot.classList.remove('shake'), 500);
        }
      }
    });
  });

  // Pack overlay — flip card
  document.getElementById('pack-card').addEventListener('click', () => {
    const card = document.getElementById('pack-card');
    if (!card.classList.contains('flipped')) {
      card.classList.add('flipped');
      document.getElementById('reveal-instruction').textContent = '';
      setTimeout(() => {
        document.getElementById('btn-collect').classList.remove('hidden');
      }, 600);
    }
  });

  // Collect button
  document.getElementById('btn-collect').addEventListener('click', () => {
    const id = parseInt(document.getElementById('pack-seal-num').textContent);
    collectSticker(id);
  });

  // Special pack card — flip
  document.getElementById('special-pack-card').addEventListener('click', () => {
    const card = document.getElementById('special-pack-card');
    if (!card.classList.contains('flipped')) {
      card.classList.add('flipped');
      document.getElementById('special-instruction').textContent = '';
      setTimeout(() => {
        document.getElementById('btn-collect-special').classList.remove('hidden');
      }, 600);
    }
  });

  // Collect special sticker
  document.getElementById('btn-collect-special').addEventListener('click', () => {
    collectSpecialSticker();
  });

  // Finale buttons
  document.getElementById('btn-sim').addEventListener('click', handleAccepted);
  document.getElementById('btn-sim-certeza').addEventListener('click', handleAccepted);

  // "Não" button — FOGE do cursor!
  const btnNao = document.getElementById('btn-nao');
  btnNao.addEventListener('mouseenter', fleeButton);
  btnNao.addEventListener('touchstart', (e) => {
    e.preventDefault();
    fleeButton();
  });

  // Botão discreto de reiniciar
  const btnReset = document.getElementById('btn-reset-discreet');
  if (btnReset) {
    btnReset.addEventListener('click', () => {
      if (confirm('Deseja mesmo reiniciar o progresso do álbum?')) {
        reiniciar();
      }
    });
  }

  // Done reading button
  const btnDoneReading = document.getElementById('btn-done-reading');
  if (btnDoneReading) {
    btnDoneReading.addEventListener('click', () => {
      document.getElementById('letter-container').classList.add('hidden');
      document.getElementById('read-action-container').classList.add('hidden');
      document.getElementById('proposal-container').classList.remove('hidden');
      document.getElementById('finale-buttons').classList.remove('hidden');
      confetti.launch({ count: 50, hearts: true, origin: 'center' });
    });
  }
}

// ─── Abrir Pacote ───
function openPack(id) {
  state.openedPacks.push(id);
  saveState();

  // Hide the pack in tray
  const pack = document.querySelector(`.pack[data-pack="${id}"]`);
  if (pack) pack.classList.add('opened');

  // Show the overlay
  const sticker = STICKERS.find((s) => s.id === id);
  if (!sticker) return;

  const overlay = document.getElementById('pack-overlay');
  const card = document.getElementById('pack-card');
  const sealNum = document.getElementById('pack-seal-num');
  const revealImage = document.getElementById('reveal-image');
  const revealTitle = document.getElementById('reveal-title');
  const revealInstruction = document.getElementById('reveal-instruction');
  const btnCollect = document.getElementById('btn-collect');

  // Reset card state
  card.classList.remove('flipped');
  btnCollect.classList.add('hidden');
  revealInstruction.textContent = 'Toque para abrir';

  // Set content
  sealNum.textContent = id;
  revealImage.src = sticker.image;
  revealImage.alt = sticker.title;
  revealTitle.textContent = sticker.title;

  // Show overlay
  overlay.classList.remove('hidden');
  requestAnimationFrame(() => overlay.classList.add('visible'));
}

// ─── Guardar Figurinha ───
function collectSticker(id) {
  if (!state.collectedStickers.includes(id)) {
    state.collectedStickers.push(id);
    saveState();
  }

  // Close overlay
  const overlay = document.getElementById('pack-overlay');
  overlay.classList.remove('visible');
  setTimeout(() => overlay.classList.add('hidden'), 500);

  // Add to inventory
  addToInventory(id, true);
}

// ─── Adicionar ao Inventário ───
function addToInventory(id, animate) {
  const inventory = document.getElementById('inventory');
  const sticker = STICKERS.find((s) => s.id === id);
  if (!sticker) return;

  // Check if already in inventory DOM
  if (document.querySelector(`.inv-sticker[data-id="${id}"]`)) {
    // Update placed state if needed
    if (state.placedStickers.includes(id)) {
      document.querySelector(`.inv-sticker[data-id="${id}"]`).classList.add('placed');
    }
    return;
  }

  const el = document.createElement('div');
  el.className = 'inv-sticker';
  if (state.placedStickers.includes(id)) el.classList.add('placed');
  el.dataset.id = id;
  if (animate) el.style.animation = 'fadeSlideUp 0.4s ease-out';

  el.innerHTML = `
    <img src="${sticker.image}" alt="${sticker.title}" />
    <span class="inv-num">#${id}</span>
  `;

  el.addEventListener('click', () => {
    if (state.placedStickers.includes(id)) return;
    selectSticker(id);
  });

  inventory.appendChild(el);

  // Show inventory section
  document.getElementById('inventory-section').style.display = '';
}

// ─── Selecionar Figurinha ───
function selectSticker(id) {
  // Deselect previous
  document.querySelectorAll('.inv-sticker.selected').forEach((el) => el.classList.remove('selected'));
  document.querySelectorAll('.sticker-slot.selected-target').forEach((el) => el.classList.remove('selected-target'));

  if (state.selectedSticker === id) {
    state.selectedSticker = null;
    return;
  }

  state.selectedSticker = id;

  // Highlight in inventory
  const invEl = document.querySelector(`.inv-sticker[data-id="${id}"]`);
  if (invEl) invEl.classList.add('selected');

  // Highlight target slot
  const slot = document.querySelector(`.sticker-slot[data-slot="${id}"]`);
  if (slot && !state.placedStickers.includes(id)) {
    slot.classList.add('selected-target');

    // Scroll slot into view
    slot.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
}

// ─── Animar Figurinha Voando para o Slot ───
function animateFlyToSlot(id) {
  const sticker = STICKERS.find((s) => s.id === id);
  if (!sticker) return;

  const invEl = document.querySelector(`.inv-sticker[data-id="${id}"]`);
  const slot = document.querySelector(`.sticker-slot[data-slot="${id}"]`);
  if (!invEl || !slot) return;

  const flyEl = document.getElementById('flying-sticker');
  const flyImg = document.getElementById('flying-sticker-img');

  // Get positions
  const fromRect = invEl.getBoundingClientRect();
  const toRect = slot.getBoundingClientRect();

  // Setup flying sticker
  flyImg.src = sticker.image;
  flyEl.style.left = fromRect.left + 'px';
  flyEl.style.top = fromRect.top + 'px';
  flyEl.style.width = fromRect.width + 'px';
  flyEl.style.height = fromRect.height + 'px';
  flyEl.classList.remove('hidden');

  // Animate to target
  requestAnimationFrame(() => {
    flyEl.style.left = toRect.left + 'px';
    flyEl.style.top = toRect.top + 'px';
    flyEl.style.width = toRect.width + 'px';
    flyEl.style.height = toRect.height + 'px';
  });

  // After animation, place the sticker
  setTimeout(() => {
    flyEl.classList.add('hidden');
    placeSticker(id, true);
    state.selectedSticker = null;

    // Clean up selections
    document.querySelectorAll('.inv-sticker.selected').forEach((el) => el.classList.remove('selected'));
    document.querySelectorAll('.sticker-slot.selected-target').forEach((el) => el.classList.remove('selected-target'));

    // Check if all 7 normal stickers are placed
    checkAllNormalPlaced();
  }, 650);
}

// ─── Colar Figurinha no Slot ───
function placeSticker(id, animate) {
  if (!state.placedStickers.includes(id)) {
    state.placedStickers.push(id);
    saveState();
  }

  const sticker = STICKERS.find((s) => s.id === id);
  const slot = document.querySelector(`.sticker-slot[data-slot="${id}"]`);
  if (!slot || !sticker) return;

  // Update slot UI
  const emptyEl = slot.querySelector('.slot-empty');
  const filledEl = slot.querySelector('.slot-filled');

  if (emptyEl) emptyEl.classList.add('hidden');
  if (filledEl) {
    filledEl.classList.remove('hidden');
    const img = filledEl.querySelector('.slot-image');
    if (img) img.src = sticker.image;
    const caption = filledEl.querySelector('.slot-caption');
    if (caption) caption.textContent = sticker.caption;
  }

  slot.classList.add('filled');

  if (animate) {
    slot.classList.add('just-placed');
    setTimeout(() => slot.classList.remove('just-placed'), 700);
  }

  // Mark as placed in inventory
  const invEl = document.querySelector(`.inv-sticker[data-id="${id}"]`);
  if (invEl) invEl.classList.add('placed');

  // If sticker 8 was placed, trigger finale
  if (id === 8) {
    setTimeout(() => triggerFinale(), 800);
  }
}

// ─── Checar se Todas as 7 Normais Foram Coladas ───
function checkAllNormalPlaced() {
  const normalIds = STICKERS.filter((s) => !s.special).map((s) => s.id);
  const allPlaced = normalIds.every((id) => state.placedStickers.includes(id));

  if (allPlaced && !state.specialUnlocked) {
    state.specialUnlocked = true;
    saveState();
    setTimeout(() => showSpecialUnlock(), 600);
  }
}

// ─── Mostrar Desbloqueio Especial ───
function showSpecialUnlock() {
  const overlay = document.getElementById('special-unlock');
  const card = document.getElementById('special-pack-card');
  const instruction = document.getElementById('special-instruction');
  const btnCollect = document.getElementById('btn-collect-special');

  // Reset
  card.classList.remove('flipped');
  btnCollect.classList.add('hidden');
  instruction.textContent = 'Toque para abrir';

  overlay.classList.remove('hidden');
  requestAnimationFrame(() => overlay.classList.add('visible'));

  // Small confetti celebration
  confetti.launch({ count: 60, hearts: false, origin: 'top' });
}

// ─── Guardar Figurinha Especial ───
function collectSpecialSticker() {
  if (!state.collectedStickers.includes(8)) {
    state.collectedStickers.push(8);
    saveState();
  }

  // Unlock the slot 8
  const slot8 = document.getElementById('slot-8');
  if (slot8) {
    slot8.classList.add('unlocked');
    const lockIcon = slot8.querySelector('.slot-lock');
    if (lockIcon) lockIcon.textContent = '⭐';
  }

  // Close overlay
  const overlay = document.getElementById('special-unlock');
  overlay.classList.remove('visible');
  setTimeout(() => overlay.classList.add('hidden'), 500);

  // Add to inventory
  addToInventory(8, true);
}

// ─── Trigger Grande Finale ───
function triggerFinale() {
  showScreen('finale');

  // Open envelope after delay
  setTimeout(() => {
    const envelope = document.getElementById('envelope');
    envelope.classList.add('open');

    // Show 'Terminei de ler' button after letter is revealed
    setTimeout(() => {
      document.getElementById('read-action-container').classList.remove('hidden');
    }, 1500);
  }, 800);

  // Confetti
  confetti.launch({ count: 100, hearts: true, origin: 'top' });
  setTimeout(() => confetti.launch({ count: 80, hearts: true, origin: 'top' }), 1500);
}

// ─── Aceito! ───
function handleAccepted() {
  state.accepted = true;
  saveState();

  // MEGA confetti explosion
  confetti.launch({ count: 200, hearts: true, origin: 'center' });
  setTimeout(() => confetti.launch({ count: 150, hearts: true, origin: 'top' }), 500);
  setTimeout(() => confetti.launch({ count: 100, hearts: true, origin: 'bottom' }), 1000);

  setTimeout(() => showAccepted(), 600);
}

function showAccepted() {
  document.getElementById('finale-content').classList.add('hidden');
  const screen = document.getElementById('accepted-screen');
  screen.classList.remove('hidden');

  // Continuous subtle confetti
  if (!state._confettiInterval) {
    let count = 0;
    state._confettiInterval = setInterval(() => {
      confetti.launch({ count: 30, hearts: true, origin: 'top' });
      count++;
      if (count > 8) {
        clearInterval(state._confettiInterval);
        state._confettiInterval = null;
      }
    }, 2000);
  }
}

// ─── Botão "Não" que Foge ───
function fleeButton() {
  const btn = document.getElementById('btn-nao');
  btn.classList.add('fleeing');

  const padding = 80;
  const maxX = window.innerWidth - btn.offsetWidth - padding;
  const maxY = window.innerHeight - btn.offsetHeight - padding;

  const newX = Math.random() * maxX + padding / 2;
  const newY = Math.random() * maxY + padding / 2;

  btn.style.left = newX + 'px';
  btn.style.top = newY + 'px';
}

// ─── Reset State Helper (para desenvolvimento/testes) ───
window.reiniciar = function() {
  localStorage.removeItem('mares_state');
  location.reload();
};
window.resetState = window.reiniciar; // Alias em inglês

