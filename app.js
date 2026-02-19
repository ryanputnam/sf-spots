// SF Guide — checklist + user-added spots
(function () {
  var VISITED_KEY = 'sf-guide-visited';
  var SPOTS_KEY   = 'sf-guide-user-spots';

  /* ── persistence helpers ── */
  function getVisited() {
    try { return JSON.parse(localStorage.getItem(VISITED_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveVisited(v) {
    try { localStorage.setItem(VISITED_KEY, JSON.stringify(v)); } catch (e) {}
  }
  function getUserSpots() {
    try { return JSON.parse(localStorage.getItem(SPOTS_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveUserSpots(s) {
    try { localStorage.setItem(SPOTS_KEY, JSON.stringify(s)); } catch (e) {}
  }

  /* ── build a spot card ── */
  function makeCard(spot) {
    var id = 'user-' + spot.id;
    var div = document.createElement('div');
    div.className = 'item user-item';
    div.setAttribute('data-place', id);

    var metaHTML = '';
    if (spot.address) metaHTML += '<span>' + esc(spot.address) + '</span>';
    if (spot.notes)   metaHTML += '<span>' + esc(spot.notes)   + '</span>';

    div.innerHTML =
      '<div class="item-row">' +
        '<button class="item-check" aria-label="Mark as visited">' +
          '<svg class="check-svg" viewBox="-2 -6 22 22" fill="none" overflow="visible">' +
            '<path d="M1 8 L5.5 13 L18 -4" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round"/>' +
          '</svg>' +
        '</button>' +
        '<h3 class="item-name">' + esc(spot.name) + '</h3>' +
        '<button class="user-item-delete" aria-label="Remove spot" data-id="' + spot.id + '">' +
          '<svg viewBox="0 0 16 16" fill="none"><path d="M4 4L12 12M12 4L4 12" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>' +
        '</button>' +
      '</div>' +
      (metaHTML ? '<div class="item-body"><div class="item-meta">' + metaHTML + '</div></div>' : '');

    return div;
  }

  function esc(str) {
    return String(str)
      .replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;');
  }

  /* ── render all user spots into their section ── */
  function renderUserSpots() {
    var list = document.getElementById('user-spots-list');
    if (!list) return;
    list.innerHTML = '';
    var spots = getUserSpots();
    spots.forEach(function (spot) {
      list.appendChild(makeCard(spot));
    });
    syncVisited();
  }

  /* ── apply visited state to all items ── */
  function syncVisited() {
    var visited = getVisited();
    document.querySelectorAll('.item[data-place]').forEach(function (el) {
      var id = el.getAttribute('data-place');
      el.classList.toggle('is-visited', !!visited[id]);
    });
  }

  /* ── toggle form visibility ── */
  function initForm() {
    var trigger = document.getElementById('add-spot-trigger');
    var form    = document.getElementById('add-spot-form');
    var cancel  = document.getElementById('add-spot-cancel');
    if (!trigger || !form) return;

    trigger.addEventListener('click', function () {
      form.classList.add('is-open');
      trigger.style.display = 'none';
    });

    if (cancel) {
      cancel.addEventListener('click', function () {
        form.classList.remove('is-open');
        form.reset();
        trigger.style.display = '';
      });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name    = form.querySelector('[name="spot-name"]').value.trim();
      var address = form.querySelector('[name="spot-address"]').value.trim();
      var notes   = form.querySelector('[name="spot-notes"]').value.trim();
      if (!name) return;

      var spots = getUserSpots();
      spots.push({ id: Date.now(), name: name, address: address, notes: notes });
      saveUserSpots(spots);

      form.reset();
      form.classList.remove('is-open');
      trigger.style.display = '';
      renderUserSpots();
    });
  }

  /* ── delete a user spot ── */
  document.addEventListener('click', function (e) {
    var del = e.target.closest('.user-item-delete');
    if (del) {
      var id = parseInt(del.getAttribute('data-id'), 10);
      var spots = getUserSpots().filter(function (s) { return s.id !== id; });
      saveUserSpots(spots);
      // also clear visited
      var visited = getVisited();
      delete visited['user-' + id];
      saveVisited(visited);
      renderUserSpots();
      return;
    }

    /* ── toggle visited ── */
    var btn = e.target.closest('.item-check');
    if (!btn) return;
    var item = btn.closest('.item[data-place]');
    if (!item) return;
    var placeId = item.getAttribute('data-place');
    var visited = getVisited();
    if (item.classList.contains('is-visited')) {
      item.classList.remove('is-visited');
      delete visited[placeId];
    } else {
      item.classList.add('is-visited');
      visited[placeId] = true;
    }
    saveVisited(visited);
  });

  /* ── init ── */
  syncVisited();
  renderUserSpots();
  initForm();
})();
