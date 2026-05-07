// ============================================
// ORATOR — Practice Rooms Page
// ============================================

export function renderRooms(container) {
  const rooms = [
    { id: 1, name: 'English Pronunciation Lab', lang: '🇺🇸 English', level: 'All Levels', participants: 4, max: 8, tags: ['pronunciation', 'general'], active: true, avatars: ['A', 'M', 'S', 'K'] },
    { id: 2, name: 'Business English Workshop', lang: '🇬🇧 English', level: 'Advanced', participants: 3, max: 6, tags: ['business', 'formal'], active: true, avatars: ['R', 'J', 'L'] },
    { id: 3, name: 'French Conversation Circle', lang: '🇫🇷 French', level: 'Intermediate', participants: 5, max: 8, tags: ['casual', 'conversation'], active: true, avatars: ['P', 'C', 'D', 'E', 'N'] },
    { id: 4, name: 'Spanish Tonal Practice', lang: '🇪🇸 Spanish', level: 'Beginner', participants: 2, max: 6, tags: ['pronunciation', 'tonal'], active: true, avatars: ['G', 'V'] },
    { id: 5, name: 'Mandarin Tone Drills', lang: '🇨🇳 Chinese', level: 'Intermediate', participants: 6, max: 8, tags: ['tonal', 'drills'], active: true, avatars: ['W', 'X', 'Y', 'Z', 'Q', 'H'] },
    { id: 6, name: 'German Academic Speaking', lang: '🇩🇪 German', level: 'Advanced', participants: 2, max: 4, tags: ['academic', 'formal'], active: false, avatars: ['F', 'B'] },
    { id: 7, name: 'Interview Prep Room', lang: '🇺🇸 English', level: 'All Levels', participants: 4, max: 6, tags: ['interview', 'professional'], active: true, avatars: ['T', 'I', 'O', 'U'] },
    { id: 8, name: 'Public Speaking Arena', lang: '🇬🇧 English', level: 'Advanced', participants: 3, max: 10, tags: ['speech', 'presentation'], active: true, avatars: ['A', 'E', 'M'] },
  ];

  container.innerHTML = `
    <div class="page-container">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:32px">
        <div>
          <h1 class="heading-2">Practice Rooms</h1>
          <p class="text-secondary" style="font-size:var(--text-sm);margin-top:4px">Join live sessions with peers. Get AI metrics + human feedback.</p>
        </div>
        <button class="btn btn-primary" id="create-room-btn">➕ Create Room</button>
      </div>

      <!-- Filters -->
      <div style="display:flex;gap:8px;margin-bottom:24px;flex-wrap:wrap">
        <button class="btn btn-secondary btn-sm filter-btn active" data-filter="all">All Rooms</button>
        <button class="btn btn-ghost btn-sm filter-btn" data-filter="pronunciation">Pronunciation</button>
        <button class="btn btn-ghost btn-sm filter-btn" data-filter="business">Business</button>
        <button class="btn btn-ghost btn-sm filter-btn" data-filter="casual">Casual</button>
        <button class="btn btn-ghost btn-sm filter-btn" data-filter="interview">Interview</button>
        <button class="btn btn-ghost btn-sm filter-btn" data-filter="speech">Speech</button>
      </div>

      <!-- Rooms Grid -->
      <div class="grid-auto stagger-children" id="rooms-grid">
        ${rooms.map(room => `
          <div class="glass-card room-card" data-tags="${room.tags.join(',')}">
            <div class="room-card__header">
              <div>
                <div class="room-card__title">${room.name}</div>
                <div class="room-card__lang">${room.lang} · ${room.level}</div>
              </div>
              <span class="badge ${room.active ? 'badge-success' : 'badge-warning'}">${room.active ? '● Live' : '● Idle'}</span>
            </div>
            <div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:12px">
              ${room.tags.map(t => `<span class="badge badge-accent">${t}</span>`).join('')}
            </div>
            <div class="room-card__participants">
              <div class="room-card__avatar-stack">
                ${room.avatars.slice(0, 4).map((a, i) => `<div style="background:hsl(${i*60+200},60%,50%)">${a}</div>`).join('')}
                ${room.avatars.length > 4 ? `<div style="background:var(--glass-bg-active);font-size:9px">+${room.avatars.length - 4}</div>` : ''}
              </div>
              <span class="room-card__count">${room.participants}/${room.max} participants</span>
            </div>
            <button class="btn btn-primary btn-sm w-full" style="margin-top:16px">Join Room</button>
          </div>
        `).join('')}
      </div>

      <!-- Create Room Modal (shown inline for simplicity) -->
      <div id="create-room-modal" class="modal-overlay" style="display:none">
        <div class="modal">
          <div class="modal__header">
            <span class="modal__title">Create Practice Room</span>
            <button class="btn btn-ghost btn-icon btn-sm" id="close-modal">✕</button>
          </div>
          <div class="modal__body">
            <div style="margin-bottom:16px">
              <label class="label" style="display:block;margin-bottom:6px">Room Name</label>
              <input class="input-field" placeholder="e.g., English Pronunciation Lab" />
            </div>
            <div style="margin-bottom:16px">
              <label class="label" style="display:block;margin-bottom:6px">Language</label>
              <select class="input-field" style="padding:10px 12px"><option>English (US)</option><option>French</option><option>Spanish</option><option>German</option><option>Mandarin</option></select>
            </div>
            <div style="margin-bottom:16px">
              <label class="label" style="display:block;margin-bottom:6px">Level</label>
              <select class="input-field" style="padding:10px 12px"><option>All Levels</option><option>Beginner</option><option>Intermediate</option><option>Advanced</option></select>
            </div>
            <div>
              <label class="label" style="display:block;margin-bottom:6px">Max Participants</label>
              <input class="input-field" type="number" value="6" min="2" max="10" />
            </div>
          </div>
          <div class="modal__footer">
            <button class="btn btn-secondary" id="cancel-modal">Cancel</button>
            <button class="btn btn-primary" id="confirm-create">Create Room</button>
          </div>
        </div>
      </div>
    </div>
  `;

  // Filter buttons
  document.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.filter-btn').forEach(b => { b.classList.remove('active'); b.className = b.className.replace('btn-secondary', 'btn-ghost'); });
      btn.classList.add('active');
      btn.className = btn.className.replace('btn-ghost', 'btn-secondary');
      const filter = btn.dataset.filter;
      document.querySelectorAll('.room-card').forEach(card => {
        card.style.display = filter === 'all' || card.dataset.tags.includes(filter) ? '' : 'none';
      });
    });
  });

  // Modal
  document.getElementById('create-room-btn')?.addEventListener('click', () => {
    document.getElementById('create-room-modal').style.display = 'flex';
  });
  ['close-modal', 'cancel-modal'].forEach(id => {
    document.getElementById(id)?.addEventListener('click', () => {
      document.getElementById('create-room-modal').style.display = 'none';
    });
  });
  document.getElementById('confirm-create')?.addEventListener('click', () => {
    document.getElementById('create-room-modal').style.display = 'none';
  });

  // Join room buttons
  document.querySelectorAll('.room-card .btn-primary').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      btn.textContent = '✓ Joined';
      btn.disabled = true;
      btn.style.opacity = '0.6';
    });
  });
}
