    const GAME_BUILD = "0527979931";
// ==================== STORED 21 LOCKED TERRITORIES & DEITIES ====================

    // ==================== V12 VISUAL FX & RIGHT-PANEL OVERLAYS ====================
    let cardPopoverTimer = null;
    let rightPanelAutoTimer = null;
    let rightPanelCountdownInt = null;

    function showCardDescPopover(anchorEl, title, desc, fromClick = false) {
      const pop = document.getElementById('card-desc-popover');
      const vp = document.getElementById('app-viewport');
      if (!pop || !vp || !anchorEl) return;
      clearTimeout(cardPopoverTimer);
      pop.innerHTML = `<div class="font-classical text-amber-300 font-black text-xs mb-0.5">${escapeHtml(title)}</div><div>${escapeHtml(desc)}</div>`;
      pop.classList.remove('hidden');

      const vpRect = vp.getBoundingClientRect();
      const aRect = anchorEl.getBoundingClientRect();
      const popW = 250;
      const popH = 84;
      // Prefer placing strictly to the left of the right sidebar (outside the card)
      let left = (aRect.left - vpRect.left) - popW - 12;
      if (left < 8) {
        // Fallback: place below the card without overlapping it
        left = Math.max(8, Math.min(vpRect.width - popW - 8, aRect.left - vpRect.left));
        const belowTop = (aRect.bottom - vpRect.top) + 8;
        const aboveTop = (aRect.top - vpRect.top) - popH - 8;
        pop.style.top = (belowTop + popH <= vpRect.height - 8 ? belowTop : Math.max(8, aboveTop)) + 'px';
      } else {
        const top = Math.max(8, Math.min(vpRect.height - popH - 8, aRect.top - vpRect.top));
        pop.style.top = top + 'px';
      }
      pop.style.left = left + 'px';

      cardPopoverTimer = setTimeout(() => {
        hideCardDescPopover();
      }, 4000);
    }

    function hideCardDescPopover() {
      clearTimeout(cardPopoverTimer);
      const pop = document.getElementById('card-desc-popover');
      if (pop) pop.classList.add('hidden');
    }

    function clearMapFxAndOverlays() {
      clearTimeout(rightPanelAutoTimer);
      clearInterval(rightPanelCountdownInt);
      rightPanelAutoTimer = null;
      rightPanelCountdownInt = null;
      const dim = document.getElementById('match-map-dim');
      const fx = document.getElementById('match-fx-layer');
      const tmr = document.getElementById('turn-start-map-timer');
      const ov = document.getElementById('right-panel-overlay');
      if (dim) dim.classList.add('hidden');
      if (fx) { fx.classList.add('hidden'); fx.innerHTML = ''; }
      if (tmr) tmr.classList.add('hidden');
      if (ov) ov.classList.add('hidden');
    }

    function svgCoordsToContainerPct(x, y) {
      return { leftPct: (x / 2464) * 100, topPct: (y / 1663) * 100 };
    }

    function spawnWarSkullDiskOnMap(terrId) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState || !terrId) return;
      const t = matchState.territories[terrId];
      if (!t) return;
      fx.classList.remove('hidden');
      const pos = svgCoordsToContainerPct(t.x, t.y);
      const sk = document.createElement('div');
      sk.className = 'war-skull-5s-disk';
      sk.textContent = '💀';
      const jitterX = (Math.random() - 0.5) * 3.0;
      const jitterY = (Math.random() - 0.5) * 2.4;
      sk.style.left = (pos.leftPct + jitterX) + '%';
      sk.style.top = (pos.topPct + jitterY) + '%';
      fx.appendChild(sk);
      setTimeout(() => {
        if (sk.parentNode) sk.parentNode.removeChild(sk);
        if (fx.children.length === 0) fx.classList.add('hidden');
      }, 5000);
    }

    function triggerMoveDiskAnimation(fromId, toId, colorHex) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState) return;
      const fromT = matchState.territories[fromId];
      const toT = matchState.territories[toId];
      if (!fromT || !toT) return;

      fx.classList.remove('hidden');
      const p0 = svgCoordsToContainerPct(fromT.x, fromT.y);
      const p1 = svgCoordsToContainerPct(toT.x, toT.y);

      const disk = document.createElement('div');
      disk.className = 'moving-disk-fx';
      disk.style.background = colorHex || '#facc15';
      disk.style.left = p0.leftPct + '%';
      disk.style.top = p0.topPct + '%';
      fx.appendChild(disk);

      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          disk.style.left = p1.leftPct + '%';
          disk.style.top = p1.topPct + '%';
        });
      });
      setTimeout(() => {
        if (disk.parentNode) disk.parentNode.removeChild(disk);
        if (fx.children.length === 0) fx.classList.add('hidden');
      }, 560);
    }

    function showTurnStartAddedDisksOnMap(targetPlayerId, addedByTerr, metalByTerr) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState) return;
      const p = matchState.players[targetPlayerId];
      if (!p) return;
      fx.classList.remove('hidden');
      fx.innerHTML = '';

      const terrIds = new Set([
        ...Object.keys(addedByTerr || {}),
        ...Object.keys(metalByTerr || {})
      ]);

      terrIds.forEach(tid => {
        const menCnt = Number((addedByTerr && addedByTerr[tid]) || 0);
        const mtlCnt = Number((metalByTerr && metalByTerr[tid]) || 0);
        if (menCnt <= 0 && mtlCnt <= 0) return;
        const t = matchState.territories[tid];
        if (!t) return;
        const pos = svgCoordsToContainerPct(t.x, t.y);
        const badge = document.createElement('div');
        badge.style.position = 'absolute';
        badge.style.left = pos.leftPct + '%';
        badge.style.top = pos.topPct + '%';
        badge.style.transform = 'translate(-50%, -50%)';
        badge.style.display = 'flex';
        badge.style.flexDirection = 'column';
        badge.style.alignItems = 'center';
        badge.style.gap = '3px';
        badge.style.padding = '4px 7px';
        badge.style.borderRadius = '12px';
        badge.style.background = 'rgba(9, 13, 22, 0.90)';
        badge.style.border = `2px solid ${p.color.hex}`;
        badge.style.boxShadow = `0 0 18px ${p.color.hex}`;

        if (menCnt > 0) {
          const menRow = document.createElement('div');
          menRow.style.display = 'flex';
          menRow.style.flexWrap = 'wrap';
          menRow.style.alignItems = 'center';
          menRow.style.justifyContent = 'center';
          menRow.style.gap = '2px';
          menRow.style.maxWidth = '88px';
          for (let i = 0; i < Math.min(menCnt, 8); i++) {
            const d = document.createElement('span');
            d.style.width = '12px';
            d.style.height = '12px';
            d.style.borderRadius = '9999px';
            d.style.background = p.color.hex;
            d.style.border = '1.5px solid #ffffff';
            menRow.appendChild(d);
          }
          const lbl = document.createElement('span');
          lbl.textContent = `+${menCnt}`;
          lbl.style.fontSize = '11px';
          lbl.style.fontWeight = '900';
          lbl.style.color = '#ffffff';
          lbl.style.marginLeft = '2px';
          menRow.appendChild(lbl);
          badge.appendChild(menRow);
        }

        if (mtlCnt > 0) {
          const mtlRow = document.createElement('div');
          mtlRow.style.display = 'flex';
          mtlRow.style.flexWrap = 'wrap';
          mtlRow.style.alignItems = 'center';
          mtlRow.style.justifyContent = 'center';
          mtlRow.style.gap = '2px';
          mtlRow.style.maxWidth = '88px';
          for (let i = 0; i < Math.min(mtlCnt, 8); i++) {
            const d = document.createElement('span');
            d.style.width = '12px';
            d.style.height = '12px';
            d.style.borderRadius = '9999px';
            d.style.background = '#090d16';
            d.style.border = '1.5px solid #cbd5e1';
            mtlRow.appendChild(d);
          }
          const lbl = document.createElement('span');
          lbl.textContent = `+${mtlCnt}`;
          lbl.style.fontSize = '11px';
          lbl.style.fontWeight = '900';
          lbl.style.color = '#fcd34d';
          lbl.style.marginLeft = '2px';
          mtlRow.appendChild(lbl);
          badge.appendChild(mtlRow);
        }

        fx.appendChild(badge);
      });
    }

    function showDisasterSkullsOnMap(disasterInfo) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState || !disasterInfo) return;
      const t = Object.values(matchState.territories).find(item => item.name === disasterInfo.territoryName);
      if (!t) return;
      fx.classList.remove('hidden');
      fx.innerHTML = '';
      const pos = svgCoordsToContainerPct(t.x, t.y);
      const count = Math.max(1, disasterInfo.losses || 1);
      for (let i = 0; i < count; i++) {
        const sk = document.createElement('div');
        sk.className = 'disaster-skull-fx';
        sk.textContent = '💀';
        const offsetX = (i - (count - 1) / 2) * 3.2;
        sk.style.left = (pos.leftPct + offsetX) + '%';
        sk.style.top = pos.topPct + '%';
        fx.appendChild(sk);
      }
    }

    function adjustPageFontSize(delta) {
      const vp = document.getElementById('app-viewport');
      if (!vp) return;
      playEffect(delta > 0 ? 'select' : 'impossible');
      const cur = parseFloat(vp.dataset.fontScale || '1') || 1;
      const next = Math.max(0.75, Math.min(1.45, Number((cur + delta * 0.08).toFixed(2))));
      vp.dataset.fontScale = String(next);
      document.documentElement.style.fontSize = (next * 16) + 'px';
      showToast(`Text size: ${Math.round(next * 100)}%`);
    }

    function triggerWarTerritoryPulse(terrId) {
      const layer = document.getElementById('match-territories-layer');
      if (!layer || !terrId) return;
      const g = layer.querySelector(`[data-terr-id="${terrId}"]`);
      if (!g) return;
      g.classList.remove('war-terr-pulse');
      void g.offsetWidth;
      g.classList.add('war-terr-pulse');
    }

    function showConversionCartoonOnMap(conversionEvents) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState || !Array.isArray(conversionEvents)) return;
      fx.classList.remove('hidden');
      fx.innerHTML = '';

      conversionEvents.forEach((ev, idx) => {
        const t = Object.values(matchState.territories).find(item => item.name === ev.terrName);
        if (!t) return;
        const pos = svgCoordsToContainerPct(t.x, t.y);
        const fromHex = ev.fromFid === 0 ? '#ffffff' : ((matchState.players[ev.fromFid] && matchState.players[ev.fromFid].color.hex) || '#e2e8f0');
        const toHex = ev.toFid === 0 ? '#ffffff' : ((matchState.players[ev.toFid] && matchState.players[ev.toFid].color.hex) || '#facc15');

        const disk = document.createElement('div');
        disk.className = 'convert-disk-fx';
        disk.style.backgroundColor = fromHex;
        disk.style.setProperty('--conv-color', toHex);
        disk.style.left = (pos.leftPct + (idx % 3 - 1) * 1.8) + '%';
        disk.style.top = pos.topPct + '%';
        fx.appendChild(disk);

        // After 3 pulses (2s), disk turns the new faith color
        setTimeout(() => {
          disk.style.backgroundColor = toHex;
        }, 2000);
      });
    }

    function showOverflowMigrationOnMap(overflowSummary) {
      const fx = document.getElementById('match-fx-layer');
      if (!fx || !matchState || !overflowSummary || !Array.isArray(overflowSummary.events)) return;
      fx.classList.remove('hidden');
      fx.innerHTML = '';

      const terrByName = {};
      Object.values(matchState.territories).forEach(t => { terrByName[t.name] = t; });

      overflowSummary.events.forEach(ev => {
        const fromT = terrByName[ev.from];
        if (!fromT) return;
        const p0 = svgCoordsToContainerPct(fromT.x, fromT.y);
        const disk = document.createElement('div');
        disk.className = 'overflow-disk-fx';
        disk.style.background = ev.colorHex || '#facc15';
        disk.style.left = p0.leftPct + '%';
        disk.style.top = p0.topPct + '%';
        fx.appendChild(disk);

        if (ev.type === 'moved') {
          const toT = terrByName[ev.to];
          if (toT) {
            const p1 = svgCoordsToContainerPct(toT.x, toT.y);
            requestAnimationFrame(() => {
              requestAnimationFrame(() => {
                disk.style.left = p1.leftPct + '%';
                disk.style.top = p1.topPct + '%';
              });
            });
          }
        } else {
          // Cannot migrate: head toward a neighbor, turn into skull mid-way (~1s), then disappear
          const adjIds = ADJACENCY[fromT.id] || [];
          const destT = adjIds.length > 0 ? matchState.territories[adjIds[0]] : null;
          const p1 = destT
            ? svgCoordsToContainerPct((fromT.x + destT.x) / 2, (fromT.y + destT.y) / 2)
            : { leftPct: p0.leftPct + 6, topPct: p0.topPct - 4 };
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              disk.style.left = p1.leftPct + '%';
              disk.style.top = p1.topPct + '%';
            });
          });
          setTimeout(() => {
            disk.style.background = '#450a0a';
            disk.style.borderColor = '#ef4444';
            disk.textContent = '💀';
            disk.classList.add('overflow-skull-fade');
          }, 1000);
        }
      });
    }

    const PORTRAITS_300 = {};
    const SPRITE_COLS = 7;
    const SPRITE_ROWS = 3;
    const SPRITE_TILE_SIZE = 300;

    function applyFallbackSpriteSvgClips(src) {
      DEITIES.forEach((d, idx) => {
        const col = idx % SPRITE_COLS;
        const row = Math.floor(idx / SPRITE_COLS);
        PORTRAITS_300[d.id] = {
          mode: 'clip',
          href: src,
          x: -col * SPRITE_TILE_SIZE,
          y: -row * SPRITE_TILE_SIZE,
          w: SPRITE_COLS * SPRITE_TILE_SIZE,
          h: SPRITE_ROWS * SPRITE_TILE_SIZE
        };
      });
    }

    function buildPortraitImageSvg(portraitEntry, x, y, w, h, clipId) {
      if (!portraitEntry) return '';
      if (typeof portraitEntry === 'string') {
        return `<image href="${portraitUriOrEscape(portraitEntry)}" x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid slice" clip-path="url(#${clipId})" />`;
      }
      const scaleX = w / SPRITE_TILE_SIZE;
      const scaleY = h / SPRITE_TILE_SIZE;
      const tx = x + portraitEntry.x * scaleX;
      const ty = y + portraitEntry.y * scaleY;
      const tw = portraitEntry.w * scaleX;
      const th = portraitEntry.h * scaleY;
      return `<image href="${portraitUriOrEscape(portraitEntry.href)}" x="${tx.toFixed(2)}" y="${ty.toFixed(2)}" width="${tw.toFixed(2)}" height="${th.toFixed(2)}" preserveAspectRatio="none" clip-path="url(#${clipId})" />`;
    }

    function portraitUriOrEscape(val) {
      return String(val || '').replace(/"/g, '&quot;');
    }

    function loadDeitySpriteSheet(src = './deities_spritesheet.jpeg') {
      const isFileProtocol = (typeof window !== 'undefined' && window.location && window.location.protocol === 'file:');
      const sheet = new Image();
      if (!isFileProtocol) {
        sheet.crossOrigin = 'anonymous';
      }
      sheet.onload = () => {
        try {
          if (!sheet.naturalWidth || !sheet.naturalHeight) {
            applyFallbackSpriteSvgClips(src);
            if (typeof renderMapDeities === 'function') renderMapDeities();
            if (typeof renderPlayerSlots === 'function') renderPlayerSlots();
            return;
          }
          const tileW = sheet.naturalWidth / SPRITE_COLS;
          const tileH = sheet.naturalHeight / SPRITE_ROWS;

          const canvas = document.createElement('canvas');
          canvas.width = SPRITE_TILE_SIZE;
          canvas.height = SPRITE_TILE_SIZE;
          const ctx = canvas.getContext('2d');

          DEITIES.forEach((d, idx) => {
            const col = idx % SPRITE_COLS;
            const row = Math.floor(idx / SPRITE_COLS);
            ctx.fillStyle = '#1e293b';
            ctx.fillRect(0, 0, SPRITE_TILE_SIZE, SPRITE_TILE_SIZE);
            ctx.drawImage(
              sheet,
              col * tileW,
              row * tileH,
              tileW,
              tileH,
              0,
              0,
              SPRITE_TILE_SIZE,
              SPRITE_TILE_SIZE
            );
            const dataUrl = canvas.toDataURL('image/jpeg', 0.9);
            PORTRAITS_300[d.id] = (dataUrl && dataUrl.length > 500) ? dataUrl : {
              mode: 'clip',
              href: src,
              x: -col * SPRITE_TILE_SIZE,
              y: -row * SPRITE_TILE_SIZE,
              w: SPRITE_COLS * SPRITE_TILE_SIZE,
              h: SPRITE_ROWS * SPRITE_TILE_SIZE
            };
          });
        } catch (err) {
          // Canvas tainted (e.g., file:// or missing CORS headers): fall back to SVG clip-path tiles
          applyFallbackSpriteSvgClips(src);
        }

        if (typeof renderMapDeities === 'function') renderMapDeities();
        if (typeof renderPlayerSlots === 'function') renderPlayerSlots();
      };
      sheet.onerror = () => {
        if (sheet.crossOrigin) {
          // Retry without crossOrigin in case server/host lacks CORS headers
          const retry = new Image();
          retry.onload = () => {
            applyFallbackSpriteSvgClips(src);
            if (typeof renderMapDeities === 'function') renderMapDeities();
            if (typeof renderPlayerSlots === 'function') renderPlayerSlots();
          };
          retry.onerror = () => {
            applyFallbackSpriteSvgClips(src);
            if (typeof renderMapDeities === 'function') renderMapDeities();
            if (typeof renderPlayerSlots === 'function') renderPlayerSlots();
          };
          retry.src = src;
          return;
        }
        applyFallbackSpriteSvgClips(src);
        if (typeof renderMapDeities === 'function') renderMapDeities();
        if (typeof renderPlayerSlots === 'function') renderPlayerSlots();
      };
      sheet.src = src;
    }

// Sprite sheet is loaded in window.onload after DEITIES is defined
    // Deity seals loaded from external ./seals.svg sprite sheet

    const DEITIES = [
      { id: 'endovelicus', name: 'Endovelicus', territory: 'Iberia', city: 'Madrid', x: 280, y: 960 },
      { id: 'ifri', name: 'Ifri', territory: 'Mauretania', city: 'Zagora', x: 310, y: 1250 },
      { id: 'tanit', name: 'Tanit', territory: 'Carthago', city: 'Tunis', x: 625, y: 1110 },
      { id: 'ra', name: 'Ra', territory: 'Kemet', city: 'Cairo', x: 1160, y: 1345 },
      { id: 'baal', name: 'Baal', territory: 'Canaan', city: 'Jordan', x: 1370, y: 1185 },
      { id: 'marduk', name: 'Marduk', territory: 'Babylon', city: 'Baghdad', x: 1625, y: 1115 },
      { id: 'mithra', name: 'Mithra', territory: 'Media', city: 'Persepolis', x: 1845, y: 1030 },
      { id: 'indra', name: 'Indra', territory: 'Meluhha', city: 'Larkana', x: 2180, y: 1185 },
      { id: 'oxus', name: 'Oxus', territory: 'Tocaria', city: 'Ashgabat', x: 1910, y: 745 },
      { id: 'umai', name: 'Umai', territory: 'Siberia', city: 'Ekaterinburg', x: 2060, y: 420 },
      { id: 'rod', name: 'Rod', territory: 'Rus', city: 'Moscow', x: 1410, y: 490 },
      { id: 'devana', name: 'Devana', territory: 'Slavia', city: 'Warsaw', x: 1045, y: 470 },
      { id: 'teshub', name: 'Teshub', territory: 'Caucasia', city: 'Stavropol', x: 1560, y: 775 },
      { id: 'arinna', name: 'Arinna', territory: 'Anatolia', city: 'Ankara', x: 1295, y: 900 },
      { id: 'zeus', name: 'Zeus', territory: 'Hellas', city: 'Athens', x: 1030, y: 1035 },
      { id: 'bindus', name: 'Bindus', territory: 'Illyria', city: 'Belgrade', x: 965, y: 750 },
      { id: 'jupiter', name: 'Jupiter', territory: 'Latium', city: 'Milano', x: 730, y: 815 },
      { id: 'tiwaz', name: 'Tiwaz', territory: 'Bajuwaria', city: 'Frankfurt', x: 730, y: 540 },
      { id: 'odin', name: 'Odin', territory: 'Nordia', city: 'Oslo', x: 765, y: 270 },
      { id: 'lugus', name: 'Lugus', territory: 'Britannia', city: 'Birmingham', x: 310, y: 500 },
      { id: 'cernunnos', name: 'Cernunnos', territory: 'Gallia', city: 'Limoges', x: 485, y: 735 }
    ];

    // Geographic adjacency / contact graph across the 21 locked territories (including narrow sea straits)
    const ADJACENCY = {
      endovelicus: ['cernunnos', 'ifri', 'tanit'],
      ifri: ['endovelicus', 'tanit'],
      tanit: ['ifri', 'ra', 'jupiter', 'endovelicus'],
      ra: ['tanit', 'baal', 'zeus'],
      baal: ['ra', 'arinna', 'marduk'],
      marduk: ['baal', 'arinna', 'teshub', 'mithra'],
      mithra: ['marduk', 'teshub', 'oxus', 'indra'],
      indra: ['mithra', 'oxus', 'umai'],
      oxus: ['mithra', 'indra', 'umai', 'rod', 'teshub'],
      umai: ['indra', 'oxus', 'rod'],
      rod: ['umai', 'oxus', 'teshub', 'devana', 'odin'],
      devana: ['rod', 'teshub', 'bindus', 'tiwaz', 'odin'],
      teshub: ['rod', 'oxus', 'mithra', 'marduk', 'arinna', 'devana'],
      arinna: ['teshub', 'marduk', 'baal', 'zeus', 'bindus'],
      zeus: ['arinna', 'bindus', 'jupiter', 'ra'],
      bindus: ['zeus', 'arinna', 'devana', 'tiwaz', 'jupiter'],
      jupiter: ['bindus', 'tiwaz', 'cernunnos', 'tanit', 'zeus'],
      tiwaz: ['jupiter', 'bindus', 'devana', 'odin', 'cernunnos', 'lugus'],
      odin: ['tiwaz', 'devana', 'rod', 'lugus'],
      lugus: ['odin', 'cernunnos', 'tiwaz'],
      cernunnos: ['lugus', 'tiwaz', 'jupiter', 'endovelicus']
    };

    // Marine regions for Boat card ('med' = Mediterranean, 'atl' = Atlantic; empty = not adjacent to sea)
    const TERRITORY_SEAS = {
      endovelicus: ['med', 'atl'], // Iberia
      ifri: ['med', 'atl'],        // Mauretania
      tanit: ['med'],              // Carthago
      ra: ['med'],                 // Kemet
      baal: ['med'],               // Canaan
      arinna: ['med'],             // Anatolia
      zeus: ['med'],               // Hellas
      bindus: ['med'],             // Illyria
      jupiter: ['med'],            // Latium
      cernunnos: ['med', 'atl'],   // Gallia
      lugus: ['atl'],              // Britannia
      tiwaz: ['atl'],              // Bajuwaria
      devana: ['atl'],             // Slavia
      odin: ['atl'],               // Nordia
      marduk: [],                  // Babylon
      mithra: [],                  // Media
      indra: [],                   // Meluhha
      oxus: [],                    // Tocaria
      umai: [],                    // Siberia
      rod: [],                     // Rus
      teshub: []                   // Caucasia
    };

    function isSeaTerritory(terrId) {
      return (TERRITORY_SEAS[terrId] || []).length > 0;
    }

    function hasBoatSeaConnection(fromId, toId, playerId) {
      if (!matchState || !playerId || fromId === toId) return false;
      const fromT = matchState.territories[fromId];
      const toT = matchState.territories[toId];
      if (!fromT || !toT) return false;
      const fromSeas = TERRITORY_SEAS[fromId] || [];
      const toSeas = TERRITORY_SEAS[toId] || [];
      if (fromSeas.length === 0 || toSeas.length === 0) return false;
      const sharedSea = fromSeas.some(s => toSeas.includes(s));
      if (!sharedSea) return false;
      const fromHasBoat = (fromT.boats || []).includes(playerId);
      const toHasBoat = (toT.boats || []).includes(playerId);
      return fromHasBoat || toHasBoat;
    }

        function getAdjacentForMove(terrId, playerId) {
      const baseAdj = (ADJACENCY[terrId] || []);
      const seaLinked = Object.keys(matchState.territories).filter(
        candId => candId !== terrId && !baseAdj.includes(candId) && hasBoatSeaConnection(terrId, candId, playerId)
      );
      return [...baseAdj, ...seaLinked];
    }

    function computeTurnStartReachableMap(playerId) {
      const map = {};
      if (!matchState || !playerId) return map;

      // Freeze each territory's adjacency & reachable list using ONLY the turn-start worshippers
      Object.keys(matchState.territories).forEach(originId => {
        const fromT = matchState.territories[originId];
        if (!fromT || (fromT.worshippers[playerId] || 0) <= 0) {
          map[originId] = [];
          return;
        }
        const adjList = getAdjacentForMove(originId, playerId);
        const importantAdj = adjList.filter(adjId => {
          const adjT = matchState.territories[adjId];
          return adjT && (adjT.worshippers[playerId] || 0) > 0;
        });
        const candidateIds = new Set(adjList);
        importantAdj.forEach(impId => {
          getAdjacentForMove(impId, playerId).forEach(secondHopId => {
            candidateIds.add(secondHopId);
          });
        });
        candidateIds.delete(originId);
        map[originId] = [...candidateIds];
      });

      return map;
    }

    function getReachableMoveDestinations(originId, playerId) {
      if (!matchState || !originId || !playerId) return new Set();
      const fromT = matchState.territories[originId];
      if (!fromT) return new Set();

      const curCount = fromT.worshippers[playerId] || 0;
      const undoOrigins = (matchState.moveUndoMap && matchState.moveUndoMap[playerId] && matchState.moveUndoMap[playerId][originId]) || {};
      const hasUndoable = Object.values(undoOrigins).some(c => (c || 0) > 0);
      // Need > 1 worshipper to move forward normally, OR >= 1 if returning a worshipper moved in this turn
      if (curCount <= 0 || (curCount <= 1 && !hasUndoable)) return new Set();

      if (!matchState.reachableSnapshot || !matchState.reachableSnapshot[playerId]) {
        if (!matchState.reachableSnapshot) matchState.reachableSnapshot = {};
        matchState.reachableSnapshot[playerId] = computeTurnStartReachableMap(playerId);
      }

      const reachable = new Set();
      // Normal frozen turn-start destinations (only if > 1 worshipper remains)
      if (curCount > 1) {
        const frozenList = matchState.reachableSnapshot[playerId][originId] || [];
        frozenList.forEach(destId => {
          const destT = matchState.territories[destId];
          if (!destT || getTerritoryTotalWorshippers(destT) >= 16) return;
          reachable.add(destId);
        });
      }
      // Return/undo destinations: territories from which worshippers moved into originId this turn
      Object.entries(undoOrigins).forEach(([backId, cnt]) => {
        if ((cnt || 0) > 0) {
          const destT = matchState.territories[backId];
          if (destT && getTerritoryTotalWorshippers(destT) < 16) {
            reachable.add(backId);
          }
        }
      });

      return reachable;
    }

    function areTerritoriesAdjacentForPlayer(fromId, toId, playerId) {
      if (!fromId || !toId) return false;
      if ((ADJACENCY[fromId] || []).includes(toId)) return true;
      return hasBoatSeaConnection(fromId, toId, playerId);
    }

    const PLAYER_COLORS = [
      { name: 'Crimson', hex: '#c81e1e' },
      { name: 'Emerald', hex: '#15803d' },
      { name: 'Royal Blue', hex: '#1d4ed8' },
      { name: 'Yellow', hex: '#eab308' },
      { name: 'Amethyst', hex: '#7e22ce' },
      { name: 'Tangerine', hex: '#ea580c' }
    ];

    const RANDOM_CARD_DEFS = [
      { id: 'monotheism', name: 'Monotheism', desc: 'Select a territory where you have a temple: converts all normal worshippers there to your faith (Holy Warriors do not convert).', weight: 2 },
      { id: 'holy_place', name: 'Holy Place', desc: 'Select a territory with your temple: no war (cannot attack, defend, or send troops) until your turn after 2 rounds.', weight: 2 },
      { id: 'miracle', name: 'Miracle', desc: 'Select a territory with your worshippers: converts half of other faiths (excluding Holy Warriors) & adds/converts a temple.', weight: 2 }
    ];

    function pickWeightedRandomCard() {
      const totalWeight = RANDOM_CARD_DEFS.reduce((s, c) => s + (c.weight || 1), 0);
      let r = Math.random() * totalWeight;
      for (const c of RANDOM_CARD_DEFS) {
        r -= (c.weight || 1);
        if (r <= 0) return c;
      }
      return RANDOM_CARD_DEFS[RANDOM_CARD_DEFS.length - 1];
    }

    // ==================== LOBBY & NETWORK STATE ====================
    const appState = {
      mode: 'offline', // 'offline' | 'online-host' | 'online-client'
      onlineVariant: 'classic', // 'classic' | 'battle_royal'
      roomCode: '',
      localPlayerId: 1,
      selectedSlotId: 1,
      players: [],
      peer: null,
      connections: [],
      hostConn: null,
      bc: null
    };

    // ==================== MATCH STATE ====================
    let matchState = null;

    // Local per-client UI state for Realtime Battle Royal (each player freely picks their phase/origin/pendingCard)
    const localBrUi = {
      phase: 'move', // 'move' | 'war' | 'buy' | 'play'
      selectedOriginId: null,
      pendingCard: null
    };

    let brClockInterval = null;
    let brAutoDismissTimer = null;

    function isBattleRoyal() {
      return Boolean(matchState && matchState.isBattleRoyal);
    }

    function getControlledPlayerId() {
      if (!matchState) return 1;
      if (isBattleRoyal()) {
        return appState.mode === 'offline' ? 1 : appState.localPlayerId;
      }
      const activeP = getActivePlayer();
      return appState.mode === 'offline' ? (activeP ? activeP.id : 1) : appState.localPlayerId;
    }

    function clearBrTimers() {
      if (brClockInterval) {
        clearInterval(brClockInterval);
        brClockInterval = null;
      }
      if (brAutoDismissTimer) {
        clearTimeout(brAutoDismissTimer);
        brAutoDismissTimer = null;
      }
    }

    function initDefaultSlots(mode) {
      appState.players = Array.from({ length: 6 }, (_, i) => ({
        id: i + 1,
        name: mode === 'offline' ? `Player ${i + 1}` : (i === 0 ? 'Game Master' : ''),
        active: mode === 'offline' ? (i < 2) : (i === 0),
        deityId: null,
        color: PLAYER_COLORS[i]
      }));
      appState.selectedSlotId = 1;
    }

    function showToast(msg) {
      const el = document.getElementById('toast-banner');
      if (!el) return;
      el.textContent = msg;
      el.classList.remove('opacity-0');
      el.classList.add('opacity-100');
      clearTimeout(el._timer);
      el._timer = setTimeout(() => {
        el.classList.remove('opacity-100');
        el.classList.add('opacity-0');
      }, 5000);
    }

    function escapeHtml(str) {
      return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
    }

    function switchScreen(screenId) {
      document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
      const target = document.getElementById(screenId);
      if (target) target.classList.add('active');
      if (screenId !== 'screen-match') {
        clearMapFxAndOverlays();
        hideCardDescPopover();
      }
    }

    function resetJoinButtonState() {
      appState._joining = false;
      if (appState._joinTimer) {
        clearTimeout(appState._joinTimer);
        appState._joinTimer = null;
      }
      const btn = document.getElementById('btn-start-join');
      if (btn) {
        btn.disabled = false;
        btn.textContent = 'Join Sanctuary';
      }
    }

    function disconnectNetwork() {
      resetJoinButtonState();
      if (appState.peer) {
        try { appState.peer.destroy(); } catch (e) {}
        appState.peer = null;
      }
      if (appState.bc) {
        try { appState.bc.close(); } catch (e) {}
        appState.bc = null;
      }
      appState.connections = [];
      appState.hostConn = null;
    }

    function saveSessionIdentity(sessionData) {
      try {
        const serialized = JSON.stringify(sessionData);
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.setItem('totg_session_v1', serialized);
        }
        if (typeof localStorage !== 'undefined' && sessionData && sessionData.roomCode) {
          localStorage.setItem('totg_session_last', serialized);
        }
      } catch (e) {}
    }

    function loadSessionIdentity() {
      try {
        if (typeof sessionStorage !== 'undefined') {
          const raw = sessionStorage.getItem('totg_session_v1');
          if (raw) return JSON.parse(raw);
        }
      } catch (e) {}
      return null;
    }

    function clearSessionIdentity() {
      try {
        if (typeof sessionStorage !== 'undefined') {
          sessionStorage.removeItem('totg_session_v1');
        }
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem('totg_session_last');
        }
      } catch (e) {}
    }

    const GM_MATCH_BACKUP_KEY = 'totg_gm_match_backup_v1';

    function saveGmMatchBackup() {
      if (appState.mode !== 'online-host' || !matchState || matchState.gameOver) return;
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.setItem(GM_MATCH_BACKUP_KEY, JSON.stringify({
            roomCode: appState.roomCode,
            onlineVariant: appState.onlineVariant,
            players: getCleanLobbyPlayers(),
            matchState: JSON.parse(JSON.stringify(matchState))
          }));
        }
      } catch (e) {}
    }

    function loadGmMatchBackup(roomCode) {
      try {
        if (typeof localStorage === 'undefined') return null;
        const raw = localStorage.getItem(GM_MATCH_BACKUP_KEY);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        if (!parsed || !parsed.matchState || parsed.matchState.gameOver) return null;
        if (roomCode && parsed.roomCode && String(parsed.roomCode).toUpperCase() !== String(roomCode).toUpperCase()) {
          return null;
        }
        return parsed;
      } catch (e) {
        return null;
      }
    }

    function clearGmMatchBackup() {
      try {
        if (typeof localStorage !== 'undefined') {
          localStorage.removeItem(GM_MATCH_BACKUP_KEY);
        }
      } catch (e) {}
    }

    function getCleanLobbyPlayers() {
      return appState.players.map(p => ({
        id: p.id, name: p.name, active: p.active, deityId: p.deityId, color: p.color
      }));
    }

    function canUseWebSocket() {
      try {
        return typeof WebSocket !== 'undefined' && window.location.protocol !== 'about:';
      } catch (e) {
        return false;
      }
    }

    function generateRoomCode() {
      const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
      let code = '';
      for (let i = 0; i < 6; i++) code += chars[Math.floor(Math.random() * chars.length)];
      return code;
    }

    function copyRoomCode() {
      if (!appState.roomCode) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(appState.roomCode).catch(() => {});
      }
      const ta = document.createElement('textarea');
      ta.value = appState.roomCode;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      document.body.removeChild(ta);
      showToast(`Room code copied: ${appState.roomCode}`);
    }

    function returnToStart() {
      if (typeof warAnimTimer !== 'undefined' && warAnimTimer) {
        clearTimeout(warAnimTimer);
        warAnimTimer = null;
      }
      clearBrTimers();
      disconnectNetwork();
      matchState = null;
      lastSeenModalSeq = 0;
      clearSessionIdentity();
      clearGmMatchBackup();
      appState.mode = 'offline';
      appState.onlineVariant = 'classic';
      appState.roomCode = '';
      appState.localPlayerId = 1;
      localBrUi.phase = 'move';
      localBrUi.selectedOriginId = null;
      localBrUi.pendingCard = null;
      const clockEl = document.getElementById('br-round-clock');
      if (clockEl) clockEl.classList.add('hidden');
      resetWarModalBoxLayout();
      document.getElementById('war-modal').classList.add('hidden');
      document.getElementById('endgame-modal').classList.add('hidden');
      switchScreen('screen-start');
    }

    // ==================== SELECTION SCREEN LOGIC ====================
    function openOfflineSetup() {
      disconnectNetwork();
      appState.mode = 'offline';
      appState.onlineVariant = 'classic';
      appState.roomCode = '';
      appState.localPlayerId = 1;
      initDefaultSlots('offline');

      document.getElementById('mode-badge').textContent = 'OFFLINE PASS & PLAY';
      document.getElementById('online-code-box').classList.add('hidden');
      document.getElementById('selection-hint').textContent = 'Click a player slot on the right, then click a deity portrait on the map.';
      renderSelectionScreen();
      switchScreen('screen-selection');
    }

    function bindHostChannels(code) {
      if (appState.bc) {
        try { appState.bc.close(); } catch (e) {}
        appState.bc = null;
      }
      if (typeof BroadcastChannel !== 'undefined') {
        appState.bc = new BroadcastChannel('totg_room_' + code);
        appState.bc.onmessage = (ev) => handleHostMessage(ev.data, null);
      }
      if (canUseWebSocket() && typeof Peer !== 'undefined') {
        try {
          if (appState.peer) {
            try { appState.peer.destroy(); } catch (e) {}
          }
          appState.peer = new Peer('totg-gm-' + code.toLowerCase());
          appState.peer.on('connection', (conn) => {
            conn.on('data', (data) => handleHostMessage(data, conn));
            conn.on('close', () => {
              const p = appState.players.find(pl => pl._peerId === conn.peer);
              if (p && p.id !== 1 && !matchState) {
                p.active = false;
                p.name = '';
                p.deityId = null;
                p._peerId = null;
                p._clientKey = null;
                broadcastLobbyState();
                renderSelectionScreen();
              }
            });
            appState.connections.push(conn);
          });
          appState.peer.on('error', (err) => {
            if (err && err.type === 'unavailable-id' && appState.mode === 'online-host' && !matchState) {
              const freshCode = generateRoomCode();
              appState.roomCode = freshCode;
              document.getElementById('display-room-code').textContent = freshCode;
              bindHostChannels(freshCode);
            } else {
              showToast('Online relay notice: local browser tabs can still join via room code.');
            }
          });
        } catch (e) {}
      }
    }

    function getConfiguredBrTurnSeconds() {
      const el = document.getElementById('start-br-seconds');
      const raw = el ? parseInt(el.value, 10) : NaN;
      if (!Number.isFinite(raw) || raw < 10) return 120;
      return Math.min(600, raw);
    }

    function openCreateOnlineSetup(variant = 'classic') {
      disconnectNetwork();
      appState.mode = 'online-host';
      appState.onlineVariant = variant === 'battle_royal' ? 'battle_royal' : 'classic';
      appState.brTurnSeconds = getConfiguredBrTurnSeconds();
      appState.roomCode = generateRoomCode();
      appState.localPlayerId = 1;
      initDefaultSlots('online-host');

      document.getElementById('mode-badge').textContent = appState.onlineVariant === 'battle_royal'
        ? 'BATTLE ROYAL • GAME MASTER'
        : 'ONLINE • GAME MASTER';
      document.getElementById('display-room-code').textContent = appState.roomCode;
      document.getElementById('online-code-box').classList.remove('hidden');
      document.getElementById('selection-hint').textContent = appState.onlineVariant === 'battle_royal'
        ? `Realtime Battle Royal (max 6 players). Share room code; all players act simultaneously in ${appState.brTurnSeconds}s rounds (+10s per war).`
        : 'Share the room code (max 6 players). You may edit your own slot or remove players.';

      saveSessionIdentity({
        role: 'host',
        roomCode: appState.roomCode,
        onlineVariant: appState.onlineVariant,
        brTurnSeconds: appState.brTurnSeconds,
        playerId: 1,
        name: (appState.players[0] && appState.players[0].name) || 'Game Master'
      });
      bindHostChannels(appState.roomCode);

      renderSelectionScreen();
      switchScreen('screen-selection');
    }

    function joinOnlineFromStart() {
      if (appState._joining) return;

      const nameInput = document.getElementById('start-join-name');
      const codeInput = document.getElementById('start-join-code');
      const rawName = (nameInput ? nameInput.value : '').trim();
      const rawCode = (codeInput ? codeInput.value : '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');

      if (!rawName) {
        showToast('Please enter your player name before joining.');
        if (nameInput) nameInput.focus();
        return;
      }
      if (rawCode.length < 4) {
        showToast('Please enter a valid room code.');
        if (codeInput) codeInput.focus();
        return;
      }

      disconnectNetwork();
      appState.mode = 'online-client';
      appState.onlineVariant = 'classic';
      appState.roomCode = rawCode;
      appState.localPlayerId = null;
      appState._joining = true;
      initDefaultSlots('online-client');

      const joinBtn = document.getElementById('btn-start-join');
      if (joinBtn) {
        joinBtn.disabled = true;
        joinBtn.textContent = 'Joining...';
      }

      const clientKey = 'client_' + Math.random().toString(36).slice(2, 10);

      appState._joinTimer = setTimeout(() => {
        if (appState.mode === 'online-client' && !appState.localPlayerId) {
          disconnectNetwork();
          appState.mode = 'offline';
          appState.roomCode = '';
          appState.localPlayerId = 1;
          showToast(`No sanctuary found for room ${rawCode}. Verify the code and try again.`);
        }
      }, 8000);

      if (typeof BroadcastChannel !== 'undefined') {
        appState.bc = new BroadcastChannel('totg_room_' + rawCode);
        appState.bc.onmessage = (ev) => handleClientMessage(ev.data, clientKey);
        appState.bc.postMessage({ type: 'JOIN_REQUEST', name: rawName, clientKey });
      }

      if (canUseWebSocket() && typeof Peer !== 'undefined') {
        try {
          appState.peer = new Peer();
          appState.peer.on('open', () => {
            if (appState.mode !== 'online-client' || appState.localPlayerId) return;
            const conn = appState.peer.connect('totg-gm-' + rawCode.toLowerCase());
            appState.hostConn = conn;
            conn.on('open', () => {
              conn.send({ type: 'JOIN_REQUEST', name: rawName, clientKey });
            });
            conn.on('data', (data) => handleClientMessage(data, clientKey));
            conn.on('error', () => {
              if (!appState.localPlayerId && !appState.bc) {
                disconnectNetwork();
                appState.mode = 'offline';
                appState.roomCode = '';
                appState.localPlayerId = 1;
                showToast(`Unable to connect to room ${rawCode}.`);
              }
            });
          });
          appState.peer.on('error', (err) => {
            if (appState.mode === 'online-client' && !appState.localPlayerId) {
              if (!appState.bc) {
                disconnectNetwork();
                appState.mode = 'offline';
                appState.roomCode = '';
                appState.localPlayerId = 1;
                const msg = (err && err.type === 'peer-unavailable')
                  ? `Room ${rawCode} was not found.`
                  : `Connection error joining room ${rawCode}.`;
                showToast(msg);
              } else {
                try { appState.peer.destroy(); } catch (e) {}
                appState.peer = null;
              }
            }
          });
        } catch (e) {}
      }

      showToast(`Connecting to room ${rawCode} as ${rawName}...`);
    }

    function broadcastNetworkMsg(msg) {
      if (appState.mode === 'online-host') {
        appState.connections.forEach(c => {
          try { if (c.open) c.send(msg); } catch (e) {}
        });
        if (appState.bc) {
          try { appState.bc.postMessage(msg); } catch (e) {}
        }
      } else if (appState.mode === 'online-client') {
        if (appState.hostConn && appState.hostConn.open) {
          appState.hostConn.send(msg);
        } else if (appState.bc) {
          appState.bc.postMessage(msg);
        }
      }
    }

    function broadcastLobbyState() {
      if (appState.mode !== 'online-host') return;
      const cleanPlayers = appState.players.map(p => ({
        id: p.id, name: p.name, active: p.active, deityId: p.deityId, color: p.color
      }));
      broadcastNetworkMsg({
        type: 'SYNC_LOBBY',
        onlineVariant: appState.onlineVariant,
        players: cleanPlayers
      });
    }

    function broadcastMatchState() {
      if (appState.mode !== 'online-host' || !matchState) return;
      if (matchState && matchState.territories) {
        Object.values(matchState.territories).forEach(t => compactAndSyncTerritory(t));
      }
      if (matchState.gameOver) {
        clearGmMatchBackup();
      } else {
        saveGmMatchBackup();
      }
      broadcastNetworkMsg({ type: 'SYNC_MATCH', state: JSON.parse(JSON.stringify(matchState)) });
    }

    function sendClientUpdate(payload) {
      if (appState.mode !== 'online-client' || !appState.localPlayerId) return;
      broadcastNetworkMsg({ type: 'PLAYER_UPDATE', playerId: appState.localPlayerId, ...payload });
    }

    function handleHostMessage(msg, conn) {
      if (!msg || appState.mode !== 'online-host') return;

      if (msg.type === 'JOIN_REQUEST') {
        const reqNameNorm = String(msg.name || '').trim().toLowerCase();
        const existingSlot = (msg.clientKey && appState.players.find(p => p.active && p._clientKey === msg.clientKey))
          || (msg.preferredPlayerId && appState.players.find(p => p.active && p.id === Number(msg.preferredPlayerId) && (!reqNameNorm || !p.name || p.name.trim().toLowerCase() === reqNameNorm)))
          || (reqNameNorm && appState.players.find(p => p.active && p.id > 1 && p.name && p.name.trim().toLowerCase() === reqNameNorm));

        if (existingSlot) {
          queueGmRejoinConfirmation(existingSlot, msg, conn);
          return;
        }

        if (matchState) {
          const deny = { type: 'JOIN_DENIED', clientKey: msg.clientKey, reason: 'Match already in progress.' };
          if (conn && conn.open) conn.send(deny);
          if (appState.bc) appState.bc.postMessage(deny);
          return;
        }
        const openSlot = appState.players.find(p => !p.active && p.id > 1);
        if (!openSlot) {
          const deny = { type: 'JOIN_DENIED', clientKey: msg.clientKey, reason: 'Room is full (maximum 6 players reached).' };
          if (conn && conn.open) conn.send(deny);
          if (appState.bc) appState.bc.postMessage(deny);
          return;
        }
        openSlot.active = true;
        openSlot.name = (msg.name || `Player ${openSlot.id}`).slice(0, 16);
        openSlot.deityId = null;
        openSlot._peerId = conn ? conn.peer : msg.clientKey;
        openSlot._clientKey = msg.clientKey || null;

        const cleanPlayers = appState.players.map(p => ({
          id: p.id, name: p.name, active: p.active, deityId: p.deityId, color: p.color
        }));
        const accept = {
          type: 'JOIN_ACCEPTED',
          clientKey: msg.clientKey,
          assignedId: openSlot.id,
          roomCode: appState.roomCode,
          onlineVariant: appState.onlineVariant,
          players: cleanPlayers
        };
        if (conn && conn.open) conn.send(accept);
        if (appState.bc) appState.bc.postMessage(accept);
        renderSelectionScreen();
        broadcastLobbyState();
      } else if (msg.type === 'PLAYER_UPDATE') {
        const slot = appState.players.find(p => p.id === msg.playerId && p.active);
        if (!slot || slot.id === 1) return;
        if (typeof msg.name === 'string') {
          slot.name = msg.name.trim().slice(0, 16) || `Player ${slot.id}`;
        }
        if (msg.deityId !== undefined) {
          if (msg.deityId === null) {
            slot.deityId = null;
          } else {
            const taken = appState.players.some(p => p.active && p.id !== slot.id && p.deityId === msg.deityId);
            if (!taken) slot.deityId = msg.deityId;
          }
        }
        renderSelectionScreen();
        broadcastLobbyState();
      } else if (msg.type === 'MATCH_ACTION' && matchState) {
        applyRemoteMatchAction(msg.playerId, msg.action);
      } else if (msg.type === 'WAR_COMMIT_PREVIEW' && matchState && matchState.warContext) {
        const wc = matchState.warContext;
        if (wc.step === 'simultaneous' || wc.step === 'select_attackers' || wc.step === 'select_defenders') {
          if (msg.terrId && msg.terrId !== wc.targetId) {
            if (msg.side === 'atk' && Number(msg.playerId) === wc.attackerId && !wc.atkConfirmed) {
              wc.commits[msg.terrId] = Math.max(0, Number(msg.count) || 0);
            } else if (msg.side === 'def' && (wc.pendingDefenders || []).includes(Number(msg.playerId))) {
              const defId = Number(msg.playerId);
              if (!wc.defCommitsByFaith[defId]) wc.defCommitsByFaith[defId] = {};
              wc.defCommitsByFaith[defId][msg.terrId] = Math.max(0, Number(msg.count) || 0);
            }
            broadcastMatchState();
            renderMatchScreen();
          }
        }
      } else if (msg.type === 'WAR_ACK' && matchState && matchState.warContext) {
        acknowledgeWarEnd(msg.playerId);
      }
    }

    // ==================== GM REJOIN CONFIRMATION POPUP ====================
    let pendingRejoinQueue = [];

    function queueGmRejoinConfirmation(slot, msg, conn) {
      // Avoid stacking duplicate requests from the same clientKey
      if (pendingRejoinQueue.some(item => item.msg.clientKey === msg.clientKey && item.slot.id === slot.id)) {
        return;
      }
      pendingRejoinQueue.push({ slot, msg, conn });
      renderGmRejoinModal();
    }

    function renderGmRejoinModal() {
      const modal = document.getElementById('gm-rejoin-modal');
      const box = document.getElementById('gm-rejoin-modal-box');
      if (!modal || !box) return;
      if (pendingRejoinQueue.length === 0) {
        modal.classList.add('hidden');
        return;
      }
      const cur = pendingRejoinQueue[0];
      const { slot, msg } = cur;
      const deity = DEITIES.find(d => d.id === slot.deityId);
      const reqName = String(msg.name || slot.name || `Player ${slot.id}`).trim();
      const isSameKey = Boolean(msg.clientKey && slot._clientKey && msg.clientKey === slot._clientKey);

      modal.classList.remove('hidden');
      box.innerHTML = `
        <div class="text-3xl">🔄</div>
        <h3 class="font-mythic text-lg font-black text-amber-300">REJOIN REQUEST</h3>
        <div class="p-3 rounded-xl bg-slate-900 border border-amber-500/40 text-xs text-slate-200 space-y-1 text-left">
          <div><span class="text-slate-400">Player Name:</span> <b class="text-white">${escapeHtml(reqName)}</b></div>
          <div><span class="text-slate-400">Seat / Slot:</span> <b class="text-amber-300">P${slot.id}</b> (${deity ? escapeHtml(deity.name) : 'No deity'})</div>
          <div><span class="text-slate-400">Room Code:</span> <b class="text-sky-300">${escapeHtml(appState.roomCode)}</b></div>
          <div><span class="text-slate-400">Match Type:</span> <b class="${isSameKey ? 'text-emerald-300' : 'text-amber-300'}">${isSameKey ? 'Same browser session' : 'Name + Code match'}</b></div>
        </div>
        <p class="text-[11px] text-slate-300 leading-snug">
          Allow this player to re-sync and take control of <b>P${slot.id} (${escapeHtml(slot.name)})</b>?
        </p>
        <div class="grid grid-cols-2 gap-2 pt-1">
          <button type="button" onclick="resolveGmRejoin(false)" class="py-2 rounded-xl bg-slate-800 hover:bg-red-900 border border-red-500/50 text-red-200 font-classical font-bold text-xs uppercase tracking-wider cursor-pointer">
            Deny
          </button>
          <button type="button" onclick="resolveGmRejoin(true)" class="py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-emerald-500 hover:brightness-110 text-white font-classical font-black text-xs uppercase tracking-wider cursor-pointer">
            Approve Rejoin
          </button>
        </div>
      `;
    }

    function resolveGmRejoin(approved) {
      if (pendingRejoinQueue.length === 0) return;
      const { slot, msg, conn } = pendingRejoinQueue.shift();

      if (approved) {
        if (conn) slot._peerId = conn.peer;
        if (msg.clientKey) slot._clientKey = msg.clientKey;
        const cleanPlayers = getCleanLobbyPlayers();
        const accept = {
          type: 'JOIN_ACCEPTED',
          clientKey: msg.clientKey,
          assignedId: slot.id,
          roomCode: appState.roomCode,
          onlineVariant: appState.onlineVariant,
          players: cleanPlayers
        };
        if (conn && conn.open) conn.send(accept);
        if (appState.bc) appState.bc.postMessage(accept);

        if (matchState) {
          const startMsg = {
            type: 'GAME_STARTED',
            targetPlayerId: slot.id,
            players: cleanPlayers,
            state: JSON.parse(JSON.stringify(matchState))
          };
          if (conn && conn.open) conn.send(startMsg);
          if (appState.bc) appState.bc.postMessage(startMsg);
        }
        showToast(`Approved rejoin for ${slot.name} (P${slot.id}).`);
      } else {
        const deny = {
          type: 'JOIN_DENIED',
          clientKey: msg.clientKey,
          reason: 'Rejoin request was denied by the Game Master.'
        };
        if (conn && conn.open) conn.send(deny);
        if (appState.bc) appState.bc.postMessage(deny);
        showToast(`Denied rejoin request for ${msg.name || slot.name}.`);
      }

      renderGmRejoinModal();
    }

    function handleClientMessage(msg, myClientKey) {
      if (!msg || appState.mode !== 'online-client') return;

      if (msg.type === 'JOIN_DENIED' && msg.clientKey === myClientKey) {
        disconnectNetwork();
        appState.mode = 'offline';
        showToast(msg.reason || 'Access denied: room is full.');
        return;
      }
      if (msg.type === 'JOIN_ACCEPTED' && msg.clientKey === myClientKey) {
        resetJoinButtonState();
        appState.localPlayerId = msg.assignedId;
        appState.selectedSlotId = msg.assignedId;
        appState.onlineVariant = msg.onlineVariant || 'classic';
        appState.players = msg.players;
        const meSlot = appState.players.find(p => p.id === msg.assignedId);
        saveSessionIdentity({
          role: 'client',
          roomCode: appState.roomCode,
          clientKey: myClientKey,
          playerId: msg.assignedId,
          name: (meSlot && meSlot.name) || ''
        });
        document.getElementById('mode-badge').textContent = appState.onlineVariant === 'battle_royal'
          ? `BATTLE ROYAL • PLAYER ${msg.assignedId}`
          : `ONLINE • PLAYER ${msg.assignedId}`;
        document.getElementById('display-room-code').textContent = appState.roomCode;
        document.getElementById('online-code-box').classList.remove('hidden');
        document.getElementById('selection-hint').textContent = 'Edit your own name and click a deity on the map. Waiting for Game Master to start.';
        renderSelectionScreen();
        switchScreen('screen-selection');
        return;
      }
      if (msg.type === 'SYNC_LOBBY' && appState.localPlayerId) {
        const stillInRoom = msg.players.find(p => p.id === appState.localPlayerId && p.active);
        if (!stillInRoom) {
          showToast('You were removed from the room by the Game Master.');
          returnToStart();
          return;
        }
        if (msg.onlineVariant) appState.onlineVariant = msg.onlineVariant;
        const activeEl = document.activeElement;
        const isEditingLocalName = activeEl && activeEl.dataset && activeEl.dataset.slotNameInput === 'true'
          && Number(activeEl.dataset.slotId) === appState.localPlayerId;
        const localPlayer = appState.players.find(p => p.id === appState.localPlayerId);
        const localDraftName = (isEditingLocalName && localPlayer) ? localPlayer.name : null;

        appState.players = msg.players;
        if (localDraftName !== null) {
          const syncedLocal = appState.players.find(p => p.id === appState.localPlayerId);
          if (syncedLocal) syncedLocal.name = localDraftName;
        }
        renderSelectionScreen();
      }
      if (msg.type === 'GAME_STARTED' && appState.localPlayerId) {
        if (msg.targetPlayerId && Number(msg.targetPlayerId) !== Number(appState.localPlayerId)) return;
        appState.players = msg.players;
        matchState = msg.state;
        if (matchState && matchState.territories) {
          Object.values(matchState.territories).forEach(t => hydrateTerritoryWorshippers(t));
        }
        if (matchState && matchState.isBattleRoyal) {
          appState.onlineVariant = 'battle_royal';
        }
        lastSeenModalSeq = 0;
        localBrUi.phase = 'move';
        localBrUi.selectedOriginId = null;
        localBrUi.pendingCard = null;
        syncMatchBaseMap();
        renderMatchScreen();
        syncActiveModalFromState();
        if (isBattleRoyal()) startLocalBrClockLoop();
        switchScreen('screen-match');
      }
      if (msg.type === 'SYNC_MATCH' && appState.localPlayerId) {
        const hadMatch = Boolean(matchState);
        const prevTurn = matchState ? matchState.turn : 0;
        matchState = msg.state;
        if (matchState && matchState.territories) {
          Object.values(matchState.territories).forEach(t => hydrateTerritoryWorshippers(t));
        }
        if (!hadMatch && matchState) {
          if (matchState.isBattleRoyal) appState.onlineVariant = 'battle_royal';
          syncMatchBaseMap();
          renderMatchScreen();
          syncActiveModalFromState();
          if (isBattleRoyal()) startLocalBrClockLoop();
          switchScreen('screen-match');
          return;
        }
        if (isBattleRoyal() && matchState.turn !== prevTurn) {
          localBrUi.selectedOriginId = null;
          localBrUi.pendingCard = null;
        }
        renderMatchScreen();
        syncActiveModalFromState();
        if (matchState.lastMoveFx && matchState.lastMoveFx.seq && matchState.lastMoveFx.seq !== lastSeenMoveFxSeq) {
          lastSeenMoveFxSeq = matchState.lastMoveFx.seq;
          if (typeof triggerMoveDiskAnimation === 'function') {
            triggerMoveDiskAnimation(matchState.lastMoveFx.fromId, matchState.lastMoveFx.toId, matchState.lastMoveFx.colorHex);
          }
        }
      }
    }

    function renderSelectionScreen() {
      renderMapDeities();
      renderPlayerSlots();
      updateStartButton();
    }

    function renderMapDeities() {
      const layer = document.getElementById('layer-deity-portraits');
      if (!layer) return;

      layer.innerHTML = DEITIES.map(d => {
        const owner = appState.players.find(p => p.active && p.deityId === d.id);
        const portraitUri = PORTRAITS_300[d.id];
        const borderStroke = owner ? owner.color.hex : '#fde047';
        const borderWidth = owner ? '8' : '4';
        const badgeHtml = owner ? `
          <g transform="translate(92, -108)">
            <rect x="-32" y="-18" width="64" height="36" rx="10" fill="${owner.color.hex}" stroke="#ffffff" stroke-width="3"/>
            <text x="0" y="7" text-anchor="middle" fill="#ffffff" font-family="Inter, sans-serif" font-size="20" font-weight="900">P${owner.id}</text>
          </g>
        ` : '';

        return `
          <g class="deity-node" transform="translate(${d.x}, ${d.y})" onclick="handleDeityClick('${d.id}')">
            <defs>
              <clipPath id="clip-${d.id}">
                <rect x="-104" y="-104" width="208" height="208" rx="24" />
              </clipPath>
            </defs>
            <rect x="-108" y="-108" width="216" height="216" rx="26" fill="#090d16" />
            ${buildPortraitImageSvg(portraitUri, -104, -104, 208, 208, `clip-${d.id}`)}
            <rect x="-104" y="54" width="208" height="44" rx="10" fill="rgba(9, 13, 22, 0.88)" />
            <text x="0" y="83" text-anchor="middle" fill="#fef3c7" font-family="Cinzel, Georgia, serif" font-size="24" font-weight="800" letter-spacing="0.5">${d.name}</text>
            <rect class="node-frame" x="-104" y="-104" width="208" height="208" rx="24" fill="${owner ? owner.color.hex + '22' : 'transparent'}" stroke="${borderStroke}" stroke-width="${borderWidth}" />
            ${badgeHtml}
          </g>
        `;
      }).join('');
    }

    function renderPlayerSlots() {
      const container = document.getElementById('slots-container');
      if (!container) return;

      const activeEl = document.activeElement;
      const wasNameInput = activeEl && activeEl.dataset && activeEl.dataset.slotNameInput === 'true';
      const focusedSlotId = wasNameInput ? Number(activeEl.dataset.slotId) : null;
      const selStart = wasNameInput ? activeEl.selectionStart : null;
      const selEnd = wasNameInput ? activeEl.selectionEnd : null;

      container.innerHTML = appState.players.map(p => {
        const isOnline = appState.mode !== 'offline';
        const isHost = appState.mode === 'online-host';

        const isSelected = appState.mode === 'offline'
          ? (appState.selectedSlotId === p.id)
          : (appState.localPlayerId === p.id);

        const canEditThisSlot = appState.mode === 'offline'
          ? true
          : (p.id === appState.localPlayerId && p.active);

        const deity = DEITIES.find(d => d.id === p.deityId);
        const isFilled = p.active && deity;
        const sealMarkup = deity ? `<svg width="32" height="32" viewBox="0 0 64 64" class="shrink-0"><use href="./seals.svg#seal-${deity.id}" /></svg>` : '';

        let rightControl = '';
        if (appState.mode === 'offline') {
          rightControl = `
            <button onclick="event.stopPropagation(); toggleOfflineSlot(${p.id})"
              class="px-2.5 py-1 rounded-lg text-xs font-black uppercase tracking-wider shrink-0 cursor-pointer ${p.active ? 'bg-slate-950/85 text-emerald-300' : 'bg-slate-800 text-slate-400'}">
              ${p.active ? 'ON' : 'OFF'}
            </button>
          `;
        } else if (isHost && p.id > 1 && p.active) {
          rightControl = `
            <button onclick="event.stopPropagation(); kickOnlinePlayer(${p.id})" title="Remove player"
              class="px-2.5 py-1 rounded-lg bg-red-950/90 hover:bg-red-800 border border-red-500/60 text-red-200 text-xs font-bold uppercase shrink-0 cursor-pointer">
              Remove
            </button>
          `;
        } else if (isOnline && p.id === 1) {
          rightControl = `<span class="px-2.5 py-1 rounded bg-amber-500/20 border border-amber-400/50 text-amber-200 text-xs font-bold uppercase shrink-0">GM</span>`;
        } else if (isOnline && !p.active) {
          rightControl = `<span class="text-xs text-slate-500 font-semibold italic shrink-0">Empty</span>`;
        }

        const displayName = p.active
          ? escapeHtml(p.name)
          : (isOnline ? 'Waiting for player...' : escapeHtml(p.name));

        return `
          <div onclick="handleSlotClick(${p.id})"
            style="background:${isFilled ? p.color.hex : 'rgba(10, 18, 32, 0.94)'}; border-color:${isSelected ? '#fde047' : p.color.hex};"
            class="rounded-xl border-2 px-3 py-1.5 flex items-center justify-between gap-2.5 transition ${canEditThisSlot ? 'cursor-pointer' : 'cursor-default'} ${isSelected ? 'ring-2 ring-amber-300/75' : ''} ${!p.active ? 'opacity-55' : ''}">
            <div class="flex items-center gap-2.5 min-w-0 flex-1">
              <span class="w-7 h-7 rounded-md bg-slate-950/85 text-white text-xs font-black flex items-center justify-center shrink-0">P${p.id}</span>
              ${sealMarkup}
              <div class="min-w-0 flex-1">
                <input type="text" maxlength="16" value="${displayName}"
                  data-slot-name-input="true" data-slot-id="${p.id}"
                  ${canEditThisSlot ? '' : 'disabled'}
                  onmousedown="event.stopPropagation(); if (appState.mode === 'offline' && appState.selectedSlotId !== ${p.id}) { appState.selectedSlotId = ${p.id}; }"
                  onclick="event.stopPropagation()"
                  oninput="handleNameLiveInput(${p.id}, this.value)"
                  onchange="handleNameChange(${p.id}, this.value)"
                  class="w-full bg-transparent text-base font-bold leading-tight ${isFilled ? 'text-white' : 'text-slate-100'} focus:outline-none border-b border-transparent focus:border-white/60 truncate" />
                <div class="text-xs font-classical font-bold leading-tight ${isFilled ? 'text-white/95' : 'text-amber-300/85'} truncate">
                  ${deity ? `${deity.name} (${deity.territory})` : (p.active ? 'No deity selected' : 'Inactive slot')}
                </div>
              </div>
            </div>
            ${rightControl}
          </div>
        `;
      }).join('');

      if (focusedSlotId) {
        const restored = container.querySelector(`input[data-slot-name-input="true"][data-slot-id="${focusedSlotId}"]`);
        if (restored && !restored.disabled) {
          restored.focus({ preventScroll: true });
          if (typeof selStart === 'number' && typeof selEnd === 'number') {
            try { restored.setSelectionRange(selStart, selEnd); } catch (e) {}
          }
        }
      }
    }

    function handleSlotClick(slotId) {
      if (appState.mode === 'offline') {
        playEffect('select');
        appState.selectedSlotId = slotId;
        renderPlayerSlots();
      }
    }

    function handleNameLiveInput(slotId, newVal) {
      const slot = appState.players.find(p => p.id === slotId);
      if (!slot) return;
      if (appState.mode === 'online-client' && slotId !== appState.localPlayerId) return;
      if (appState.mode === 'online-host' && slotId !== 1) return;

      slot.name = newVal.slice(0, 16);
      if (appState.mode === 'online-host') broadcastLobbyState();
      if (appState.mode === 'online-client') sendClientUpdate({ name: slot.name.trim() || `Player ${slotId}` });
    }

    function handleNameChange(slotId, newVal) {
      const slot = appState.players.find(p => p.id === slotId);
      if (!slot) return;
      if (appState.mode === 'online-client' && slotId !== appState.localPlayerId) return;
      if (appState.mode === 'online-host' && slotId !== 1) return;

      const clean = newVal.trim().slice(0, 16) || `Player ${slotId}`;
      slot.name = clean;

      if (appState.mode === 'online-host') broadcastLobbyState();
      if (appState.mode === 'online-client') sendClientUpdate({ name: clean });
      renderPlayerSlots();
    }

    function toggleOfflineSlot(slotId) {
      if (appState.mode !== 'offline') return;
      const slot = appState.players.find(p => p.id === slotId);
      if (!slot) return;
      playEffect('select');
      slot.active = !slot.active;
      if (!slot.active) slot.deityId = null;
      appState.selectedSlotId = slotId;
      renderSelectionScreen();
    }

    function kickOnlinePlayer(slotId) {
      if (appState.mode !== 'online-host' || slotId === 1) return;
      const slot = appState.players.find(p => p.id === slotId);
      if (!slot || !slot.active) return;
      const kickedName = slot.name;
      slot.active = false;
      slot.name = '';
      slot.deityId = null;
      slot._peerId = null;
      showToast(`Removed ${kickedName} from the game.`);
      broadcastLobbyState();
      renderSelectionScreen();
    }

    function handleDeityClick(deityId) {
      const targetSlotId = appState.mode === 'offline' ? appState.selectedSlotId : appState.localPlayerId;
      const slot = appState.players.find(p => p.id === targetSlotId);
      if (!slot) return;
      if (appState.mode !== 'offline' && !slot.active) return;

      const takenBy = appState.players.find(p => p.active && p.id !== slot.id && p.deityId === deityId);
      if (takenBy) {
        showToast(`Already claimed by ${takenBy.name}!`);
        return;
      }

      playEffect('click');
      slot.active = true;
      slot.deityId = deityId;

      if (appState.mode === 'online-host') broadcastLobbyState();
      if (appState.mode === 'online-client') sendClientUpdate({ deityId });
      renderSelectionScreen();
    }

    function updateStartButton() {
      const btn = document.getElementById('btn-start-game');
      const roundsInput = document.getElementById('selection-rounds-input');
      const activeCount = appState.players.filter(p => p.active).length;
      const defaultRounds = getMaxTurnsForCount(activeCount);
      if (roundsInput) {
        roundsInput.disabled = appState.mode === 'online-client';
        if (roundsInput.dataset.manualOverride !== 'true') {
          roundsInput.value = String(defaultRounds);
        }
      }
      if (!btn) return;
      if (appState.mode === 'online-client') {
        btn.disabled = true;
        btn.textContent = 'WAITING FOR GAME MASTER...';
        return;
      }
      btn.textContent = appState.onlineVariant === 'battle_royal'
        ? 'START BATTLE ROYAL'
        : 'START GAME';
      btn.disabled = activeCount < 2;
    }

    // ==================== START MATCH & INITIALIZATION ====================
    function handleStartGameClick() {
      if (appState.mode === 'online-client') return;
      const activePlayers = appState.players.filter(p => p.active);
      if (activePlayers.length < 2) {
        showToast('At least 2 active players are required to start.');
        return;
      }

      const usedDeityIds = new Set(activePlayers.map(p => p.deityId).filter(Boolean));
      const availableDeities = DEITIES.filter(d => !usedDeityIds.has(d.id));

      activePlayers.forEach(p => {
        if (!p.deityId && availableDeities.length > 0) {
          const randIdx = Math.floor(Math.random() * availableDeities.length);
          const chosen = availableDeities.splice(randIdx, 1)[0];
          p.deityId = chosen.id;
        }
      });

      initMatchState();
      syncMatchBaseMap();

      if (appState.mode === 'online-host') {
        const cleanPlayers = appState.players.map(p => ({
          id: p.id, name: p.name, active: p.active, deityId: p.deityId, color: p.color
        }));
        broadcastNetworkMsg({
          type: 'GAME_STARTED',
          players: cleanPlayers,
          state: JSON.parse(JSON.stringify(matchState))
        });
      }

      renderMatchScreen();
      if (isBattleRoyal()) startLocalBrClockLoop();
      switchScreen('screen-match');
    }

    function syncMatchBaseMap() {
      // Base map is now loaded directly from ./base_map.svg on both screens.
    }

    function getMaxTurnsForCount(count) {
      if (count >= 5) return 8;
      if (count === 4) return 9;
      if (count === 3) return 10;
      return 11;
    }

    // ==================== WORSHIPPER CLASS & TERRITORY ARRAY ENGINE ====================
    class Worshipper {
      constructor(faith, territory, position = 1, isHolyWarrior = false) {
        this.faith = Number(faith);
        this.territory = String(territory);
        this.position = Number(position) || 1;
        this.isHolyWarrior = Boolean(isHolyWarrior);
      }
    }

    function hydrateTerritoryWorshippers(t) {
      if (!t) return [];
      if (!Array.isArray(t.worshippersList) || t.worshippersList.length === 0) {
        const list = [];
        const hwRem = Object.assign({}, t.holyWarriors || {});
        const s10 = Array.isArray(t.slots10) ? t.slots10 : [];
        const o6 = Array.isArray(t.overflow6) ? t.overflow6 : [];
        s10.forEach((fid, idx) => {
          const nFid = Number(fid);
          const isHw = (hwRem[nFid] || 0) > 0;
          if (isHw) hwRem[nFid] -= 1;
          list.push(new Worshipper(nFid, t.id, idx + 1, isHw));
        });
        o6.forEach((fid, idx) => {
          const nFid = Number(fid);
          const isHw = (hwRem[nFid] || 0) > 0;
          if (isHw) hwRem[nFid] -= 1;
          list.push(new Worshipper(nFid, t.id, 11 + idx, isHw));
        });
        t.worshippersList = list;
      } else {
        t.worshippersList = t.worshippersList.map((w, idx) =>
          w instanceof Worshipper
            ? w
            : new Worshipper(w.faith, w.territory || t.id, w.position || (idx + 1), w.isHolyWarrior)
        );
      }
      return t.worshippersList;
    }

    function getHighestMoverSlotInTerritory(t, playerId) {
      if (!t || !playerId) return null;
      ensureTerritorySlotArrays(t);
      const ov = Array.isArray(t.overflow6) ? t.overflow6 : [];
      for (let i = ov.length - 1; i >= 0; i--) {
        if (Number(ov[i]) === Number(playerId)) {
          return { zone: 'overflow', index: i, faith: Number(ov[i]) };
        }
      }
      const s10 = Array.isArray(t.slots10) ? t.slots10 : [];
      for (let i = s10.length - 1; i >= 0; i--) {
        if (Number(s10[i]) === Number(playerId)) {
          return { zone: 'main', index: i, faith: Number(s10[i]) };
        }
      }
      return null;
    }

    function compactAndSyncTerritory(t) {
      if (!t) return;
      const list = hydrateTerritoryWorshippers(t);
      list.sort((a, b) => (a.position || 999) - (b.position || 999));
      const capped = list.slice(0, 16);
      const usedPositions = new Set();
      const slots10 = [];
      const overflow6 = [];
      const worshippersMap = {};
      const holyMap = {};

      capped.forEach((w) => {
        w.territory = t.id;
        w.faith = Number(w.faith);
        let pos = Number(w.position);
        if (!Number.isFinite(pos) || pos < 1 || pos > 16 || usedPositions.has(pos)) {
          for (let p = 1; p <= 16; p++) {
            if (!usedPositions.has(p)) {
              pos = p;
              break;
            }
          }
        }
        usedPositions.add(pos);
        w.position = pos;
        worshippersMap[w.faith] = (worshippersMap[w.faith] || 0) + 1;
        if (w.isHolyWarrior) {
          holyMap[w.faith] = (holyMap[w.faith] || 0) + 1;
        }
        if (pos <= 10) {
          slots10.push(w.faith);
        } else {
          overflow6.push(w.faith);
        }
      });

      t.worshippersList = capped;
      t.slots10 = slots10;
      t.overflow6 = overflow6;
      t.worshippers = worshippersMap;
      t.holyWarriors = holyMap;
    }

    function rearrangeTerritoryLowestToHighest(t) {
      if (!t) return;
      const list = hydrateTerritoryWorshippers(t).slice(0, 16);
      list.sort((a, b) => (a.position || 999) - (b.position || 999));
      list.forEach((w, idx) => {
        w.position = idx + 1;
        w.territory = t.id;
      });
      t.worshippersList = list;
      compactAndSyncTerritory(t);
    }

    function getLowestAvailablePosition(t) {
      const list = hydrateTerritoryWorshippers(t);
      if (list.length >= 16) return null;
      const used = new Set(list.map(w => w.position));
      for (let pos = 1; pos <= 16; pos++) {
        if (!used.has(pos)) return pos;
      }
      return null;
    }

    // ==================== V1.22 ROUND DISTRIBUTION, MINI-MOVE & MAP WAR COMMIT ====================
    function migrateNewlyBornOverflow(t, fid, extraCount) {
      if (!t || extraCount <= 0) return 0;
      let migrated = 0;
      for (let i = 0; i < extraCount; i++) {
        const adjWithSpace = (ADJACENCY[t.id] || [])
          .map(nid => matchState.territories[nid])
          .filter(nt => nt && getTerritoryTotalWorshippers(nt) < 16);
        if (adjWithSpace.length > 0) {
          const dest = adjWithSpace[Math.floor(Math.random() * adjWithSpace.length)];
          addWorshippersToTerritory(dest, fid, 1);
          migrated++;
        } else {
          addMatchLog(`💀 Newly born ${getFaithDisplayName(fid, t)} in ${t.name} had no space to migrate.`);
        }
      }
      if (migrated > 0) {
        addMatchLog(`↗ ${migrated} newly born ${getFaithDisplayName(fid, t)} migrated from ${t.name}.`);
      }
      return migrated;
    }

    function distributeRoundStartResourcesAllPlayers() {
      if (!matchState) return {};
      enforceZeroWorshipperTempleRemoval();
      const totalCap = 16;
      const gainedByPlayer = {};

      // White generic faith growth + overflow migration
      Object.values(matchState.territories).forEach(t => {
        const whiteCount = t.worshippers[0] || 0;
        const hasDrought = (t.droughtTurns || 0) > 0;
        if (whiteCount > 0 && !hasDrought && whiteCount < 6) {
          const desiredWhite = computeTerritoryYieldForPlayer(t, 0, 'food');
          const spaceInTerr = Math.max(0, totalCap - getTerritoryTotalWorshippers(t));
          const whiteGain = Math.min(desiredWhite, 6 - whiteCount, spaceInTerr);
          if (whiteGain > 0) addWorshippersToTerritory(t, 0, whiteGain);
          const extraWhite = Math.max(0, Math.min(desiredWhite, 6 - whiteCount) - whiteGain);
          if (extraWhite > 0) migrateNewlyBornOverflow(t, 0, extraWhite);
        }
      });

      matchState.turnOrder.forEach(pid => {
        const p = matchState.players[pid];
        if (!p || p.eliminated) return;
        gainedByPlayer[pid] = { worshippers: 0, metal: 0, formerMen: getPlayerTotalWorshippers(pid), formerMetal: p.metal, addedByTerr: {}, metalByTerr: {} };

        Object.values(matchState.territories).forEach(t => {
          const hasDrought = (t.droughtTurns || 0) > 0;
          const metalGain = computeTerritoryYieldForPlayer(t, pid, 'metal');
          if (metalGain > 0) {
            p.metal += metalGain;
            gainedByPlayer[pid].metal += metalGain;
            gainedByPlayer[pid].metalByTerr[t.id] = (gainedByPlayer[pid].metalByTerr[t.id] || 0) + metalGain;
          }

          const curW = t.worshippers[pid] || 0;
          if (curW > 0 && !hasDrought) {
            const desiredGain = computeTerritoryYieldForPlayer(t, pid, 'food');
            const availableSpace = Math.max(0, totalCap - getTerritoryTotalWorshippers(t));
            const actualGain = Math.min(desiredGain, availableSpace);
            if (actualGain > 0) {
              const added = addWorshippersToTerritory(t, pid, actualGain);
              gainedByPlayer[pid].worshippers += added;
              gainedByPlayer[pid].addedByTerr[t.id] = (gainedByPlayer[pid].addedByTerr[t.id] || 0) + added;
            }
            const overflowBorn = Math.max(0, desiredGain - actualGain);
            if (overflowBorn > 0) {
              migrateNewlyBornOverflow(t, pid, overflowBorn);
            }
          }
        });
      });

      Object.values(matchState.territories).forEach(t => {
        if ((t.droughtTurns || 0) > 0) t.droughtTurns--;
      });

      return gainedByPlayer;
    }

    function openHandCardsPopup(playerId) {
      const p = matchState && matchState.players && matchState.players[playerId];
      if (!p) return;
      const cards = Array.isArray(p.cards) ? p.cards : [];
      const text = cards.length > 0
        ? `${p.name}'s cards: ${cards.map(c => c.name).join(', ')}`
        : `${p.name} has no cards in hand.`;
      showToast(text);
    }

    function handleWarMapClickForceCommit(territoryId) {
      const wc = matchState && matchState.warContext;
      if (!wc) return false;
      if (territoryId === wc.targetId) return false;

      const isOffline = appState.mode === 'offline';
      const localId = Number(appState.localPlayerId);
      const atkId = Number(wc.attackerId);

      const canSelectAtk = (wc.step === 'select_attackers' && (isOffline || localId === atkId))
        || (wc.step === 'simultaneous' && localId === atkId && !wc.atkConfirmed);

      if (canSelectAtk) {
        const at = getEligibleAttackerTerritories(wc.targetId, atkId).find(x => x.id === territoryId);
        if (!at) return false;
        const maxCommit = Math.max(0, (at.worshippers[atkId] || 0) - 1);
        const cur = Number((wc.commits && wc.commits[territoryId]) || 0);
        const next = cur < maxCommit ? cur + 1 : 0;
        adjustWarCommit('atk', territoryId, next - cur, maxCommit);
        return true;
      }

      const pendingDefs = Array.isArray(wc.pendingDefenders) ? wc.pendingDefenders.map(Number) : [];
      const defId = isOffline
        ? Number((wc.defendingFaiths && wc.defendingFaiths[wc.currentDefenderIdx]) || 0)
        : localId;

      const canSelectDef = defId > 0 && (
        (wc.step === 'select_defenders' && (isOffline || pendingDefs.includes(defId)))
        || (wc.step === 'defender_mini_move' && (isOffline || pendingDefs.includes(defId)))
        || (wc.step === 'simultaneous' && pendingDefs.includes(defId))
      );

      if (canSelectDef) {
        const dt = getEligibleAdjacentDefenderTerritories(wc.targetId, defId).find(x => x.id === territoryId);
        if (!dt) return false;
        const maxDef = Math.max(0, (dt.worshippers[defId] || 0) - 1);
        const fMap = (wc.defCommitsByFaith && wc.defCommitsByFaith[defId]) || {};
        const cur = Number(fMap[territoryId] || 0);
        const next = cur < maxDef ? cur + 1 : 0;
        adjustWarCommit('def', territoryId, next - cur, maxDef, defId);
        return true;
      }
      return false;
    }

    function initMatchState() {
      const activePlayers = appState.players.filter(p => p.active);
      const isBR = appState.mode === 'online-host' && appState.onlineVariant === 'battle_royal';

      const playersMap = {};
      activePlayers.forEach(p => {
        playersMap[p.id] = {
          id: p.id,
          name: p.name,
          deityId: p.deityId,
          color: p.color,
          metal: 0,
          diceBonus: 0,
          cards: [],
          eliminated: false
        };
      });

      const territories = {};
      DEITIES.forEach(d => {
        const ownerPlayer = activePlayers.find(p => p.deityId === d.id);
        const initFid = ownerPlayer ? ownerPlayer.id : 0;
        territories[d.id] = {
          id: d.id,
          name: d.territory,
          deityName: d.name,
          x: d.x,
          y: d.y,
          food: 3,
          metal: 2,
          worshippers: { [initFid]: 5 },
          slots10: [initFid, initFid, initFid, initFid, initFid],
          overflow6: [],
          worshippersList: [1, 2, 3, 4, 5].map(pos => new Worshipper(initFid, d.id, pos, false)),
          holyWarriors: {},
          temples: [initFid],
          boats: [],
          holyTurns: 0,
          holyOwnerId: null,
          holyExpiresOnRound: null,
          droughtTurns: 0
        };
      });

      const territoryTurnOrder = DEITIES.map(d => d.id);
      for (let i = territoryTurnOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [territoryTurnOrder[i], territoryTurnOrder[j]] = [territoryTurnOrder[j], territoryTurnOrder[i]];
      }

      const ids = [];
      territoryTurnOrder.forEach(terrId => {
        const ownerPlayer = activePlayers.find(p => p.deityId === terrId);
        if (ownerPlayer) ids.push(ownerPlayer.id);
      });

      matchState = {
        isBattleRoyal: isBR,
        turn: 1,
        maxTurns: (() => {
          const inp = document.getElementById('selection-rounds-input');
          const parsed = inp ? parseInt(inp.value, 10) : NaN;
          if (Number.isFinite(parsed) && parsed >= 1) return Math.min(50, parsed);
          return isBR ? 20 : getMaxTurnsForCount(ids.length);
        })(),
        territoryTurnOrder,
        territoryCursor: 0,
        turnOrder: ids,
        activeTurnIndex: 0,
        phase: 'move',
        players: playersMap,
        territories,
        selectedOriginId: null,
        moveSnapshot: {},
        reachableSnapshot: {},
        moveUndoMap: {},
        cardsPlayedThisTurn: 0,
        cardsPlayedByPlayer: {},
        pendingCard: null,
        inflationLevel: 0,
        miniTurn: {
          active: false,
          defenders: [], // ordered list of active defender player IDs
          defenderNames: [], // matching defender names
          attackerId: null,
          attackerName: null,
          targetId: null,
          returnTurnIndex: 0
        },
        warContext: null,
        brTurnSeconds: isBR ? (Number(appState.brTurnSeconds) || getConfiguredBrTurnSeconds()) : 120,
        brTimer: isBR ? {
          remainingMs: (Number(appState.brTurnSeconds) || getConfiguredBrTurnSeconds()) * 1000,
          lastTickAt: Date.now(),
          warRemainingMs: 30000,
          warLastTickAt: null,
          finishedPlayers: []
        } : null,
        logs: [],
        gameOver: false,
        winnerText: ''
      };

      if (isBR) {
        localBrUi.phase = 'move';
        localBrUi.selectedOriginId = null;
        localBrUi.pendingCard = null;
        addMatchLog(`⚡ Realtime Battle Royal begins! ${matchState.maxTurns} rounds max • ${matchState.brTurnSeconds}s simultaneous turns (+10s per war).`);
        startBattleRoyalRound(true);
      } else {
        matchState.roundStartGained = distributeRoundStartResourcesAllPlayers();
        matchState.roundStartDistributedTurn = matchState.turn;
        addMatchLog(`Round 1 begins. Play order: ${ids.map(id => playersMap[id].name).join(' → ')}.`);
        advanceTerritoryQueueUpToNextPlayer(true);
      }
    }

    function addMatchLog(text) {
      if (!matchState) return;
      matchState.logs.push(text);
      if (matchState.logs.length > 5) matchState.logs.shift();
    }

    function getPortraitImgTag(deityId, className, styleAttr = '') {
      const entry = PORTRAITS_300[deityId];
      if (!entry) return '';
      if (typeof entry === 'string') {
        return `<img src="${portraitUriOrEscape(entry)}" class="${className}" ${styleAttr ? `style="${styleAttr}"` : ''} />`;
      }
      const xPct = (entry.x / SPRITE_TILE_SIZE) * 100;
      const yPct = (entry.y / SPRITE_TILE_SIZE) * 100;
      const wPct = SPRITE_COLS * 100;
      const hPct = SPRITE_ROWS * 100;
      return `<div class="${className} overflow-hidden relative" ${styleAttr ? `style="${styleAttr}"` : ''}><img src="${portraitUriOrEscape(entry.href)}" style="position:absolute;left:${xPct}%;top:${yPct}%;width:${wPct}%;height:${hPct}%;max-width:none;" /></div>`;
    }

    function getActivePlayer() {
      if (!matchState) return null;
      const pid = matchState.turnOrder[matchState.activeTurnIndex];
      return matchState.players[pid] || null;
    }

    function isLocalCanControl() {
      if (!matchState || matchState.gameOver) return false;
      if (isBattleRoyal()) {
        const myId = getControlledPlayerId();
        const me = matchState.players[myId];
        if (!me || me.eliminated) return false;
        if (matchState.warContext) {
          const wc = matchState.warContext;
          if (wc.step === 'simultaneous') {
            return myId === wc.attackerId || (wc.pendingDefenders || []).includes(myId);
          }
          if (wc.step === 'select_attackers') return myId === wc.attackerId;
          if (wc.step === 'select_defenders') return (wc.pendingDefenders || []).includes(myId);
          return false;
        }
        if (matchState.brTimer && Array.isArray(matchState.brTimer.finishedPlayers) && matchState.brTimer.finishedPlayers.includes(myId)) {
          return false;
        }
        return true;
      }

      const activeP = getActivePlayer();
      if (!activeP) return false;
      if (appState.mode === 'offline') return true;
      if (matchState.warContext) {
        const wc = matchState.warContext;
        if (wc.step === 'attacker_confirm_battle') {
          return Number(appState.localPlayerId) === Number(wc.attackerId);
        }
        if (wc.step === 'mini_turn_move') {
          const mtDefs = (matchState.miniTurn && Array.isArray(matchState.miniTurn.defenders)) ? matchState.miniTurn.defenders.map(Number) : [];
          const activeDef = mtDefs.length > 0 ? mtDefs[0] : Number(activeP.id);
          return Number(appState.localPlayerId) === activeDef;
        }
        if (wc.step === 'defender_mini_move') {
          const queue = Array.isArray(wc.miniMoveQueue) ? wc.miniMoveQueue.map(Number) : [];
          const pending = Array.isArray(wc.pendingDefenders) ? wc.pendingDefenders.map(Number) : [];
          const activeDef = queue.length > 0 ? queue[0] : pending[0];
          return Number(appState.localPlayerId) === Number(activeDef);
        }
        if (wc.step === 'simultaneous') {
          return appState.localPlayerId === wc.attackerId || (wc.pendingDefenders || []).includes(appState.localPlayerId);
        }
        if (wc.step === 'select_attackers') {
          return appState.localPlayerId === wc.attackerId;
        }
        if (wc.step === 'select_defenders') {
          const pending = wc.pendingDefenders || [];
          return pending.includes(appState.localPlayerId);
        }
      }
      if (matchState.warContext && matchState.warContext.step === 'animating' && matchState.warContext.duelStage === 'complete') {
        const wc = matchState.warContext;
        const winners = wc.postWarWinners || [];
        return winners.includes(appState.localPlayerId);
      }
      return appState.localPlayerId === activeP.id;
    }

    // ==================== REALTIME BATTLE ROYAL ROUND & TIMER ENGINE ====================
    function startBattleRoyalRound(isMatchStart = false, pendingOverflow = null, completedRoundNum = null, pendingConversions = null, pendingDisaster = null, pendingInflation = null) {
      if (!matchState || matchState.gameOver || !isBattleRoyal()) return;

      enforceZeroWorshipperTempleRemoval();

      Object.values(matchState.territories).forEach(t => {
        if ((t.holyTurns || 0) > 0 && t.holyExpiresOnRound && matchState.turn >= t.holyExpiresOnRound) {
          t.holyTurns = 0;
          t.holyOwnerId = null;
          t.holyExpiresOnRound = null;
          addMatchLog(`🕊 Holy Place protection ended in ${t.name}.`);
        }
      });

      const totalCap = 16;
      const gainedByPlayer = {};
      matchState.turnOrder.forEach(pid => {
        const p = matchState.players[pid];
        if (p && !p.eliminated) {
          gainedByPlayer[pid] = { worshippers: 0, metal: 0 };
        }
      });

      // 1. Credit any conversions performed right before excess population at the end of the previous round
      if (matchState.roundConversionCredits) {
        Object.entries(matchState.roundConversionCredits).forEach(([fidStr, c]) => {
          const fid = Number(fidStr);
          if (fid > 0 && gainedByPlayer[fid]) {
            gainedByPlayer[fid].worshippers += c;
          }
        });
        matchState.roundConversionCredits = {};
      }

      // 2. White generic faith growth
      Object.values(matchState.territories).forEach(t => {
        const whiteCount = t.worshippers[0] || 0;
        const hasDrought = (t.droughtTurns || 0) > 0;
        if (whiteCount > 0 && !hasDrought && whiteCount < 6) {
          const desiredWhite = computeTerritoryYieldForPlayer(t, 0, 'food');
          const spaceInTerr = Math.max(0, totalCap - getTerritoryTotalWorshippers(t));
          const whiteGain = Math.min(desiredWhite, 6 - whiteCount, spaceInTerr);
          if (whiteGain > 0) {
            addWorshippersToTerritory(t, 0, whiteGain);
          }
        }
      });

      // 3. Player men & metal generation across all territories
      matchState.turnOrder.forEach(pid => {
        const p = matchState.players[pid];
        if (!p || p.eliminated) return;

        Object.values(matchState.territories).forEach(t => {
          const hasDrought = (t.droughtTurns || 0) > 0;
          const metalGain = computeTerritoryYieldForPlayer(t, pid, 'metal');
          if (metalGain > 0) {
            p.metal += metalGain;
            gainedByPlayer[pid].metal += metalGain;
          }

          const curW = t.worshippers[pid] || 0;
          if (curW > 0 && !hasDrought) {
            const desiredGain = computeTerritoryYieldForPlayer(t, pid, 'food');
            const availableSpace = Math.max(0, totalCap - getTerritoryTotalWorshippers(t));
            const actualGain = Math.min(desiredGain, availableSpace);
            if (actualGain > 0) {
              const added = addWorshippersToTerritory(t, pid, actualGain);
              gainedByPlayer[pid].worshippers += added;
            }
          }
        });
      });

      Object.values(matchState.territories).forEach(t => {
        if ((t.droughtTurns || 0) > 0) t.droughtTurns--;
      });

      matchState.cardsPlayedByPlayer = {};
      matchState.moveSnapshot = {};
      matchState.reachableSnapshot = {};
      matchState.moveUndoMap = {};
      matchState.turnOrder.forEach(pid => {
        matchState.cardsPlayedByPlayer[pid] = 0;
        matchState.moveSnapshot[pid] = {};
        Object.values(matchState.territories).forEach(t => {
          matchState.moveSnapshot[pid][t.id] = t.worshippers[pid] || 0;
        });
        matchState.reachableSnapshot[pid] = computeTurnStartReachableMap(pid);
      });

      const roundSecs = (matchState && Number(matchState.brTurnSeconds)) || 90;
      matchState.warContext = null;
      matchState.postWarWinnerContext = null;
      matchState.brTimer = {
        remainingMs: roundSecs * 1000,
        lastTickAt: Date.now(),
        warRemainingMs: 30000,
        warLastTickAt: null,
        finishedPlayers: []
      };

      localBrUi.selectedOriginId = null;
      localBrUi.pendingCard = null;

      addMatchLog(`⚡ Round ${matchState.turn} / ${matchState.maxTurns} started! ${roundSecs}s simultaneous turn.`);

      const hasConv = completedRoundNum !== null && Array.isArray(pendingConversions) && pendingConversions.length > 0;
      const hasOv = completedRoundNum !== null && pendingOverflow && Array.isArray(pendingOverflow.events) && pendingOverflow.events.length > 0;
      matchState.pendingDisasterPopup = pendingDisaster || null;
      matchState.pendingInflationPopup = pendingInflation || null;
      matchState.pendingOverflowPopup = hasOv ? { roundNum: completedRoundNum, overflowSummary: pendingOverflow } : null;
      matchState.pendingTurnStartPopup = { gainedByPlayer, targetPlayer: null };
      if (hasConv) {
        openEndOfRoundConversionsPopup(completedRoundNum, pendingConversions);
      } else if (hasOv) {
        matchState.pendingOverflowPopup = null;
        openEndOfRoundOverflowPopup(completedRoundNum, pendingOverflow);
      } else if (pendingDisaster) {
        matchState.pendingDisasterPopup = null;
        openEndOfRoundDisasterPopup(pendingDisaster);
      } else if (pendingInflation) {
        matchState.pendingInflationPopup = null;
        openEndOfRoundInflationPopup(pendingInflation.roundNum, pendingInflation.inflationLevel);
      } else {
        openTurnStartPopup(gainedByPlayer, null);
      }
    }

    function endBattleRoyalRound() {
      if (!matchState || matchState.gameOver || !isBattleRoyal()) return;

      matchState.postWarWinnerContext = null;
      matchState.warContext = null;
      resetWarModalBoxLayout();
      const warModal = document.getElementById('war-modal');
      if (warModal) warModal.classList.add('hidden');

      enforceZeroWorshipperTempleRemoval();
      const completedRoundNum = matchState.turn;
      const convResult = applyEndOfRoundConversionsAll();
      matchState.roundConversionCredits = convResult.gains;
      const pendingRoundConversions = convResult.events;
      const pendingRoundOverflow = resolveEndOfRoundOverflow();
      const pendingDisaster = applyEndOfRoundNaturalDisaster(completedRoundNum);
      const pendingInflation = checkAndApplyInflation(completedRoundNum);
      enforceZeroWorshipperTempleRemoval();
      checkEliminationsAndVictory();
      if (matchState.gameOver) {
        if (appState.mode === 'online-host') broadcastMatchState();
        renderMatchScreen();
        return;
      }

      matchState.turn++;
      if (matchState.turn > matchState.maxTurns) {
        matchState.gameOver = true;
        const alive = matchState.turnOrder
          .map(id => matchState.players[id])
          .filter(p => p && !p.eliminated)
          .sort((a, b) => getPlayerTotalPoints(b.id) - getPlayerTotalPoints(a.id));
        const top = alive[0];
        matchState.winnerText = top
          ? `Max rounds (${matchState.maxTurns}) reached! ${top.name} wins with ${getPlayerTotalPoints(top.id)} points (${getPlayerTotalWorshippers(top.id)} worshippers, ${getPlayerTotalTemples(top.id)} temples)!`
          : 'Max rounds reached!';
        openEndGameModal();
        if (appState.mode === 'online-host') broadcastMatchState();
        renderMatchScreen();
        return;
      }

      Object.values(matchState.territories).forEach(t => {
        if (t.holyTurns > 0) t.holyTurns--;
      });

      startBattleRoyalRound(false, pendingRoundOverflow, completedRoundNum, pendingRoundConversions, pendingDisaster, pendingInflation);
      if (appState.mode === 'online-host') broadcastMatchState();
      renderMatchScreen();
    }

    function startLocalBrClockLoop() {
      if (brClockInterval) clearInterval(brClockInterval);
      brClockInterval = setInterval(() => {
        if (!matchState || !isBattleRoyal() || matchState.gameOver) {
          clearBrTimers();
          return;
        }
        const now = Date.now();
        const bt = matchState.brTimer;
        if (!bt) return;

        if (appState.mode === 'online-host') {
          if (matchState.warContext) {
            bt.lastTickAt = now;
            const wc = matchState.warContext;
            if (false) {
            } else {
              bt.warLastTickAt = null;
            }
          } else {
            bt.warLastTickAt = null;
            if (!bt.lastTickAt) bt.lastTickAt = now;
            const dt = now - bt.lastTickAt;
            bt.lastTickAt = now;
            bt.remainingMs = Math.max(0, bt.remainingMs - dt);
            if (bt.remainingMs <= 0) {
              endBattleRoyalRound();
              return;
            }
          }
        } else {
          if (matchState.warContext) {
            bt.lastTickAt = now;
            const wc = matchState.warContext;
            if (wc.step === 'simultaneous' || wc.step === 'select_attackers' || wc.step === 'select_defenders') {
              if (!bt.warLastTickAt) bt.warLastTickAt = now;
              const dt = now - bt.warLastTickAt;
              bt.warLastTickAt = now;
              bt.warRemainingMs = Math.max(0, bt.warRemainingMs - dt);
            } else {
              bt.warLastTickAt = null;
            }
          } else {
            bt.warLastTickAt = null;
            if (!bt.lastTickAt) bt.lastTickAt = now;
            const dt = now - bt.lastTickAt;
            bt.lastTickAt = now;
            bt.remainingMs = Math.max(0, bt.remainingMs - dt);
          }
        }

        updateBrClockDom();
      }, 250);
    }

    function updateBrClockDom() {
      const clockBox = document.getElementById('br-round-clock');
      const clockVal = document.getElementById('br-round-clock-val');
      if (!clockBox || !clockVal) return;
      if (!matchState || !isBattleRoyal()) {
        clockBox.classList.add('hidden');
        return;
      }
      clockBox.classList.remove('hidden');
      const bt = matchState.brTimer;
      const secs = bt ? Math.ceil((bt.remainingMs || 0) / 1000) : ((matchState && Number(matchState.brTurnSeconds)) || 90);
      const mm = String(Math.floor(secs / 60)).padStart(2, '0');
      const ss = String(secs % 60).padStart(2, '0');
      clockVal.textContent = `${mm}:${ss}`;
      if (matchState.warContext) {
        clockVal.className = 'font-classical text-base font-black text-amber-300 leading-tight';
      } else if (secs <= 10) {
        clockVal.className = 'font-classical text-base font-black text-red-400 leading-tight animate-pulse';
      } else {
        clockVal.className = 'font-classical text-base font-black text-white leading-tight';
      }

      const warClockEl = document.getElementById('br-war-timer-val');
      if (warClockEl && bt) {
        const wSecs = Math.ceil((bt.warRemainingMs || 0) / 1000);
        warClockEl.textContent = `${wSecs}s`;
      }
    }

    function handleBrWarDecisionTimeout() {
      if (!matchState || !matchState.warContext || !isBattleRoyal()) return;
      const wc = matchState.warContext;
      const targetT = matchState.territories[wc.targetId];
      if (!targetT) return;

      if (wc.step === 'simultaneous') {
        const totalAtk = Object.values(wc.commits || {}).reduce((s, n) => s + (Number(n) || 0), 0);
        if (totalAtk <= 0) {
          addMatchLog(`⏱ War 30s timer expired in ${targetT.name} with 0 attackers.`);
          matchState.warContext = null;
        matchState.miniTurn = { active: false, defenders: [], defenderNames: [], attackerId: null, attackerName: null, targetId: null, returnTurnIndex: 0 };
          if (matchState.brTimer) {
            matchState.brTimer.lastTickAt = Date.now();
            matchState.brTimer.warLastTickAt = null;
          }
          resetWarModalBoxLayout();
          document.getElementById('war-modal').classList.add('hidden');
        } else {
          addMatchLog(`⏱ Simultaneous 30s war timer expired — committed forces engage!`);
          wc.atkConfirmed = true;
          playEffect('confirmed');
          const pending = [...(wc.pendingDefenders || [])];
          pending.forEach(defId => {
            const fCommits = (wc.defCommitsByFaith && wc.defCommitsByFaith[defId]) || {};
            const mergedDef = Object.assign({}, fCommits);
            const inCountry = targetT.worshippers[defId] || 0;
            if (inCountry > 0) mergedDef[wc.targetId] = inCountry;
            wc.defCommitsByFaith[defId] = mergedDef;
            if (wc.defConfirmedByFaith) wc.defConfirmedByFaith[defId] = true;
          });
          wc.pendingDefenders = [];
          wc.step = 'animating';
          if (matchState.brTimer) matchState.brTimer.warLastTickAt = null;
          buildWarDuelSequence(wc);
          setTimeout(stepWarAnimation, 60);
        }
      } else if (wc.step === 'select_attackers') {
        const totalAtk = Object.values(wc.commits || {}).reduce((s, n) => s + (Number(n) || 0), 0);
        if (totalAtk <= 0) {
          addMatchLog(`⏱ War declaration in ${targetT.name} timed out with 0 attackers.`);
          matchState.warContext = null;
          if (matchState.brTimer) {
            matchState.brTimer.lastTickAt = Date.now();
            matchState.brTimer.warLastTickAt = null;
          }
          resetWarModalBoxLayout();
          document.getElementById('war-modal').classList.add('hidden');
        } else {
          addMatchLog(`⏱ Attacker 30s timer expired — committed forces engage!`);
          executeMatchAction({ kind: 'commit_attackers', commits: wc.commits }, wc.attackerId);
        }
      } else if (wc.step === 'defender_mini_move') {
        const curDefId = isOnline
          ? appState.localPlayerId
          : ((wc.miniMoveQueue && wc.miniMoveQueue[0]) || wc.defendingFaiths[wc.currentDefenderIdx]);
        const defP = matchState.players[curDefId] || { id: curDefId, name: 'Defender', color: { hex: '#e2e8f0' } };
        const selOrig = wc.miniMoveOriginId ? matchState.territories[wc.miniMoveOriginId] : null;
        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <div class="min-w-0">
              <h3 class="font-mythic text-xl font-black text-sky-300 truncate">🏃 MINI-MOVE: ${escapeHtml(countryName)}</h3>
              <div class="text-xs font-bold text-slate-200 truncate">${escapeHtml(defP.name)} • Move forces before defense</div>
            </div>
          </div>
          <p class="text-xs text-slate-300 leading-snug shrink-0">
            Click one of your territories on the map to select source, then click an adjacent territory to move 1 worshipper (or finish mini-move).
          </p>
          <div class="p-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-center">
            ${selOrig ? `Source: <b class="text-yellow-300">${escapeHtml(selOrig.name)}</b>` : 'No source selected'}
          </div>
          <div class="flex flex-col gap-1.5 pt-2 border-t border-slate-800 shrink-0">
            <button onclick="finishDefenderMiniMove(${curDefId})" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-amber-500 text-slate-950 font-classical font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg">
              Done Moving → Choose Defenders
            </button>
          </div>
        `;
        return;
      } else if (wc.step === 'defender_mini_move') {
        const queue = Array.isArray(wc.miniMoveQueue) ? wc.miniMoveQueue.map(Number) : [];
        const curDefId = queue.length > 0
          ? queue[0]
          : (isOnline ? Number(appState.localPlayerId) : Number(wc.defendingFaiths[wc.currentDefenderIdx]));
        const defP = matchState.players[curDefId] || { id: curDefId, name: 'Defender', color: { hex: '#e2e8f0' } };
        const selOrig = wc.miniMoveOriginId ? matchState.territories[wc.miniMoveOriginId] : null;
        const canLocalMiniMove = !isOnline || Number(appState.localPlayerId) === Number(curDefId);

        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <div class="min-w-0">
              <h3 class="font-mythic text-xl font-black text-sky-300 truncate">🏃 MINI-MOVE: ${escapeHtml(countryName)}</h3>
              <div class="text-xs font-bold text-slate-200 truncate">${escapeHtml(defP.name)} • Move forces before defense</div>
            </div>
          </div>
          <p class="text-xs text-slate-300 leading-snug shrink-0">
            ${canLocalMiniMove
              ? 'Click one of your territories on the map to select a source, then click a reachable territory to move 1 worshipper.'
              : `Waiting for ${escapeHtml(defP.name)} to finish mini-movement...`}
          </p>
          <div class="p-2 rounded-lg bg-slate-900 border border-slate-700 text-xs text-center">
            ${selOrig ? `Source: <b class="text-yellow-300">${escapeHtml(selOrig.name)}</b>` : 'No source selected'}
          </div>
          <div class="flex flex-col gap-1.5 pt-2 border-t border-slate-800 shrink-0">
            ${canLocalMiniMove
              ? `<button onclick="finishDefenderMiniMove(${curDefId})" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-amber-500 text-slate-950 font-classical font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg">
                   Select Defenders →
                 </button>`
              : `<div class="w-full py-2 px-2 rounded-xl bg-slate-900 border border-sky-500/40 text-sky-200 text-xs font-bold text-center">
                   Waiting for ${escapeHtml(defP.name)}...
                 </div>`
            }
          </div>
        `;
        return;
      } else if (wc.step === 'select_defenders') {
        addMatchLog(`⏱ Defender 30s timer expired — selected defenders fight!`);
        const pending = [...(wc.pendingDefenders || [])];
        pending.forEach(defId => {
          const fCommits = (wc.defCommitsByFaith && wc.defCommitsByFaith[defId]) || {};
          executeMatchAction({ kind: 'commit_defenders', defenderId: defId, defCommits: fCommits }, defId);
        });
      }

      if (appState.mode === 'online-host') broadcastMatchState();
      renderMatchScreen();
    }

    // ==================== 1. TURN PROGRESSION, GROWTH, METAL, CONVERSION ====================
    function applyBeginningOfRoundConversionsClassic() {
      if (!matchState) return [];
      const convResult = applyEndOfRoundConversionsAll();
      matchState.roundConversionCredits = convResult.gains;
      return convResult.events;
    }

    function processWhiteTerritoryTurn(terrId) {
      const t = matchState.territories[terrId];
      if (!t) return;
      const whiteCount = t.worshippers[0] || 0;
      if (whiteCount <= 0) return;

      const totalCap = 16;
      const hasDrought = (t.droughtTurns || 0) > 0;

      if (!hasDrought && whiteCount < 6) {
        const desiredWhite = computeTerritoryYieldForPlayer(t, 0, 'food');
        const spaceInTerr = Math.max(0, totalCap - getTerritoryTotalWorshippers(t));
        const whiteGain = Math.min(desiredWhite, 6 - whiteCount, spaceInTerr);
        if (whiteGain > 0) {
          addWorshippersToTerritory(t, 0, whiteGain);
          addMatchLog(`⚪ ${getFaithDisplayName(0, t)} in ${t.name} grew by +${whiteGain} (now ${t.worshippers[0]}).`);
        }
      }

      if (hasDrought) {
        t.droughtTurns--;
      }
    }

    function runPlayerTurnStartPhase(playerId, deferPopup = false) {
      if (!matchState || matchState.gameOver) return null;
      const p = matchState.players[playerId];
      if (!p || p.eliminated) return null;

      enforceZeroWorshipperTempleRemoval();

      // Expire any Holy Place consecrated by this player when they play again after 2 rounds
      Object.values(matchState.territories).forEach(t => {
        if ((t.holyTurns || 0) > 0 && t.holyOwnerId === playerId && t.holyExpiresOnRound && matchState.turn >= t.holyExpiresOnRound) {
          t.holyTurns = 0;
          t.holyOwnerId = null;
          t.holyExpiresOnRound = null;
          addMatchLog(`🕊 Holy Place protection ended in ${t.name}.`);
        }
      });

      let gainedWorshippers = (matchState.roundConversionCredits && matchState.roundConversionCredits[playerId]) || 0;
      if (matchState.roundConversionCredits && matchState.roundConversionCredits[playerId]) {
        delete matchState.roundConversionCredits[playerId];
      }
      const pre = (matchState.roundStartGained && matchState.roundStartGained[playerId]) || null;
      const formerMen = pre ? pre.formerMen : (getPlayerTotalWorshippers(playerId) - gainedWorshippers);
      const formerMetal = pre ? pre.formerMetal : p.metal;
      const addedByTerr = pre ? (pre.addedByTerr || {}) : {};
      const metalByTerr = pre ? (pre.metalByTerr || {}) : {};
      const gainedMetal = pre ? (pre.metal || 0) : 0;
      gainedWorshippers += pre ? (pre.worshippers || 0) : 0;

      addMatchLog(`${p.name}'s turn: +${gainedWorshippers} worshippers, +${gainedMetal} metal.`);
      preparePlayerTurn();
      const gainedMap = { [playerId]: { worshippers: gainedWorshippers, metal: gainedMetal, formerMen, formerMetal, addedByTerr, metalByTerr } };
      if (!deferPopup) {
        openTurnStartPopup(gainedMap, p);
      }
      return { gainedByPlayer: gainedMap, targetPlayer: p };
    }

    function advanceTerritoryQueueUpToNextPlayer(isMatchStart = false) {
      if (!matchState || matchState.gameOver) return;

      const order = matchState.territoryTurnOrder;
      let pendingRoundConversions = null;
      let pendingRoundOverflow = null;
      let pendingRoundDisaster = null;
      let pendingRoundInflation = null;
      let completedRoundNum = null;

      if (isMatchStart && matchState.territoryCursor === 0) {
        matchState.roundConversionCredits = {};
      }

      // Check if we are at the end of the round (after the last player's turn)
      const remainingPlayersAfterCursor = order.slice(matchState.territoryCursor).some(tid => {
        const pidx = matchState.turnOrder.findIndex(pid => matchState.players[pid] && matchState.players[pid].deityId === tid);
        return pidx !== -1 && matchState.players[matchState.turnOrder[pidx]] && !matchState.players[matchState.turnOrder[pidx]].eliminated;
      });

      if (!remainingPlayersAfterCursor && !matchState._endOfRoundEventsRan) {
        matchState._endOfRoundEventsRan = true;
        matchState.isEndOfRoundPhase = true;
        completedRoundNum = matchState.turn;

        // Exact end-of-round order:
        // 1. Natural disasters
        // 2. Excess population regulation
        // 3. Conversions
        pendingRoundDisaster = applyEndOfRoundNaturalDisaster(completedRoundNum);
        pendingRoundOverflow = resolveEndOfRoundOverflow();
        pendingRoundConversions = applyBeginningOfRoundConversionsClassic();
        pendingRoundInflation = checkAndApplyInflation(completedRoundNum);
        enforceZeroWorshipperTempleRemoval();
        checkEliminationsAndVictory();
        if (matchState.gameOver) return;

        const hasDis = Boolean(pendingRoundDisaster);
        const hasOv = pendingRoundOverflow && Array.isArray(pendingRoundOverflow.events) && pendingRoundOverflow.events.length > 0;
        const hasConv = Array.isArray(pendingRoundConversions) && pendingRoundConversions.length > 0;
        const hasInf = Boolean(pendingRoundInflation);

        matchState.pendingOverflowPopup = hasOv ? { roundNum: completedRoundNum, overflowSummary: pendingRoundOverflow } : null;
        matchState.pendingConversionsPopup = hasConv ? { roundNum: completedRoundNum, conversionEvents: pendingRoundConversions } : null;
        matchState.pendingInflationPopup = hasInf ? pendingRoundInflation : null;
        matchState.pendingNextTurnQueue = true;

        if (hasDis) {
          openEndOfRoundDisasterPopup(pendingRoundDisaster);
        } else if (hasOv) {
          matchState.pendingOverflowPopup = null;
          openEndOfRoundOverflowPopup(completedRoundNum, pendingRoundOverflow);
        } else if (hasConv) {
          matchState.pendingConversionsPopup = null;
          openEndOfRoundConversionsPopup(completedRoundNum, pendingRoundConversions);
        } else if (hasInf) {
          matchState.pendingInflationPopup = null;
          openEndOfRoundInflationPopup(pendingRoundInflation.roundNum, pendingRoundInflation.inflationLevel);
        } else {
          // Always ask for a click to proceed to the next round
          matchState.modalState = {
            seq: ((matchState.modalState && matchState.modalState.seq) || 0) + 1,
            type: 'round_summary_proceed',
            roundNum: completedRoundNum
          };
          lastSeenModalSeq = matchState.modalState.seq;
          renderEndOfRoundProceedDOM(completedRoundNum);
        }
        return;
      }

      while (true) {
        if (matchState.territoryCursor >= order.length) {
          matchState._endOfRoundEventsRan = false;
          matchState.turn++;
          if (matchState.turn <= matchState.maxTurns && matchState.roundStartDistributedTurn !== matchState.turn) {
            matchState.roundStartGained = distributeRoundStartResourcesAllPlayers();
            matchState.roundStartDistributedTurn = matchState.turn;
          }
          if (matchState.turn > matchState.maxTurns) {
            matchState.gameOver = true;
            const alive = matchState.turnOrder
              .map(id => matchState.players[id])
              .filter(p => p && !p.eliminated)
              .sort((a, b) => getPlayerTotalPoints(b.id) - getPlayerTotalPoints(a.id));
            const top = alive[0];
            matchState.winnerText = top
              ? `Max turns (${matchState.maxTurns}) reached! ${top.name} wins with ${getPlayerTotalPoints(top.id)} points (${getPlayerTotalWorshippers(top.id)} worshippers, ${getPlayerTotalTemples(top.id)} temples)!`
              : 'Max turns reached!';
            openEndGameModal();
            return;
          }
          matchState.territoryCursor = 0;
        }

        const terrId = order[matchState.territoryCursor];
        matchState.territoryCursor++;

        const playerIdx = matchState.turnOrder.findIndex(pid => matchState.players[pid] && matchState.players[pid].deityId === terrId);
        if (playerIdx === -1) {
          processWhiteTerritoryTurn(terrId);
          checkEliminationsAndVictory();
          if (matchState.gameOver) return;
        } else {
          const pid = matchState.turnOrder[playerIdx];
          const p = matchState.players[pid];
          if (!p || p.eliminated) {
            continue;
          }
          matchState.activeTurnIndex = playerIdx;
          runPlayerTurnStartPhase(pid, false);
          return;
        }
      }
    }

    let lastSeenModalSeq = 0;
    let lastSeenMoveFxSeq = 0;

    function syncActiveModalFromState() {
      const modal = document.getElementById('endgame-modal');
      const box = document.getElementById('endgame-modal-box');
      if (!modal || !box || !matchState) return;

      const ms = matchState.modalState;
      if (!ms) {
        modal.classList.add('hidden');
        clearMapFxAndOverlays();
        return;
      }
      const key = `${ms.seq || 0}:${ms.type}:${ms.targetPlayerId || ''}:${ms.roundNum || ''}`;
      if (key === lastSeenModalSeq && ms.type !== 'game_over') {
        return;
      }
      lastSeenModalSeq = key;

      if (ms.type === 'round_inflation') {
        renderEndOfRoundInflationPopupDOM(ms.roundNum, ms.inflationLevel);
      } else if (ms.type === 'round_disaster') {
        renderEndOfRoundDisasterPopupDOM(ms.disasterInfo);
      } else if (ms.type === 'round_conversions') {
        renderEndOfRoundConversionsPopupDOM(ms.roundNum, ms.conversionEvents);
      } else if (ms.type === 'round_overflow') {
        renderEndOfRoundOverflowPopupDOM(ms.roundNum, ms.overflowSummary);
      } else if (ms.type === 'round_summary_proceed') {
        renderEndOfRoundProceedDOM(ms.roundNum);
      } else if (ms.type === 'turn_start') {
        renderTurnStartPopupDOM(ms.gainedByPlayer, ms.targetPlayerId);
      } else if (ms.type === 'game_over') {
        renderEndGameModalDOM();
      }
    }

    function dismissLocalInfoModal() {
      playEffect('click');
      if (brAutoDismissTimer) {
        clearTimeout(brAutoDismissTimer);
        brAutoDismissTimer = null;
      }
      clearMapFxAndOverlays();
      const modal = document.getElementById('endgame-modal');
      if (modal) modal.classList.add('hidden');
      if (!matchState || !matchState.modalState) return;

      const curType = matchState.modalState.type;
      const roundNum = matchState.modalState.roundNum || matchState.turn;

      if (curType === 'round_disaster') {
        const pendingOv = matchState.pendingOverflowPopup;
        if (appState.mode !== 'online-client') matchState.pendingOverflowPopup = null;
        if (pendingOv && pendingOv.overflowSummary && pendingOv.overflowSummary.events && pendingOv.overflowSummary.events.length > 0) {
          openEndOfRoundOverflowPopup(pendingOv.roundNum, pendingOv.overflowSummary);
          return;
        }
        proceedAfterOverflowToConversions(roundNum);
        return;
      } else if (curType === 'round_overflow') {
        proceedAfterOverflowToConversions(roundNum);
        return;
      } else if (curType === 'round_conversions') {
        const pendingInf = matchState.pendingInflationPopup;
        if (appState.mode !== 'online-client') matchState.pendingInflationPopup = null;
        if (pendingInf) {
          openEndOfRoundInflationPopup(pendingInf.roundNum, pendingInf.inflationLevel);
          return;
        }
        openEndOfRoundProceedPopup(roundNum);
        return;
      } else if (curType === 'round_inflation') {
        openEndOfRoundProceedPopup(roundNum);
        return;
      } else if (curType === 'round_summary_proceed') {
        matchState.isEndOfRoundPhase = false;
        matchState.pendingNextTurnQueue = false;
        matchState._endOfRoundEventsRan = false;
        matchState.modalState = null;

        matchState.turn++;
        if (matchState.turn > matchState.maxTurns) {
          matchState.gameOver = true;
          const alive = matchState.turnOrder
            .map(id => matchState.players[id])
            .filter(p => p && !p.eliminated)
            .sort((a, b) => getPlayerTotalPoints(b.id) - getPlayerTotalPoints(a.id));
          const top = alive[0];
          matchState.winnerText = top
            ? `Max turns (${matchState.maxTurns}) reached! ${top.name} wins with ${getPlayerTotalPoints(top.id)} points (${getPlayerTotalWorshippers(top.id)} worshippers, ${getPlayerTotalTemples(top.id)} temples)!`
            : 'Max turns reached!';
          openEndGameModal();
          return;
        }

        const firstPlayerIdx = matchState.turnOrder.findIndex(pid => {
          const p = matchState.players[pid];
          return p && !p.eliminated;
        });
        if (firstPlayerIdx === -1) {
          checkEliminationsAndVictory();
          return;
        }
        const firstPid = matchState.turnOrder[firstPlayerIdx];
        const firstPlayer = matchState.players[firstPid];
        const firstDeityIdx = matchState.territoryTurnOrder.indexOf(firstPlayer.deityId);
        // Process any white territories that precede the first player's deity in territoryTurnOrder
        if (firstDeityIdx > 0) {
          for (let i = 0; i < firstDeityIdx; i++) {
            const tid = matchState.territoryTurnOrder[i];
            const isPlayerTerr = matchState.turnOrder.some(pid => matchState.players[pid] && matchState.players[pid].deityId === tid);
            if (!isPlayerTerr) {
              processWhiteTerritoryTurn(tid);
            }
          }
        }
        matchState.territoryCursor = firstDeityIdx >= 0 ? firstDeityIdx + 1 : 0;
        matchState.activeTurnIndex = firstPlayerIdx;
        matchState.phase = 'move';
        matchState.selectedOriginId = null;
        matchState.cardsPlayedThisTurn = 0;
        matchState.pendingCard = null;
        matchState.warContext = null;
        // Distribute men & metal for the new round before starting the first player's turn
        matchState.roundStartGained = distributeRoundStartResourcesAllPlayers();
        matchState.roundStartDistributedTurn = matchState.turn;
        runPlayerTurnStartPhase(firstPid, false);
        if (appState.mode === 'online-host') broadcastMatchState();
        renderMatchScreen();
        return;
      }
      if (appState.mode === 'online-client') {
        matchState.modalState = null;
        lastSeenModalSeq = '';
      } else {
        matchState.modalState = null;
        broadcastMatchState();
      }
    }

        function proceedToDisasterOrInflationOrTurnStart() {
      const pendingDis = matchState.pendingDisasterPopup;
      if (appState.mode !== 'online-client') matchState.pendingDisasterPopup = null;
      if (pendingDis) {
        openEndOfRoundDisasterPopup(pendingDis);
        return;
      }
      proceedToInflationOrTurnStart();
    }

    function proceedToInflationOrTurnStart(forceFallback = false) {
      const pendingInf = matchState.pendingInflationPopup;
      if (appState.mode !== 'online-client') matchState.pendingInflationPopup = null;
      if (pendingInf) {
        openEndOfRoundInflationPopup(pendingInf.roundNum, pendingInf.inflationLevel);
        return;
      }
      const nextPopup = matchState.pendingTurnStartPopup;
      if (nextPopup) {
        if (appState.mode !== 'online-client') matchState.pendingTurnStartPopup = null;
        openTurnStartPopup(nextPopup.gainedByPlayer, nextPopup.targetPlayer);
        return;
      }
      if (forceFallback) {
        const activeP = getActivePlayer();
        if (activeP) {
          openTurnStartPopup({}, activeP);
          return;
        }
      }
      if (appState.mode !== 'online-client') {
        matchState.modalState = null;
      }
    }

    function proceedAfterOverflowToConversions(roundNum) {
      const pendingConv = matchState.pendingConversionsPopup;
      if (appState.mode !== 'online-client') matchState.pendingConversionsPopup = null;
      if (pendingConv && Array.isArray(pendingConv.conversionEvents) && pendingConv.conversionEvents.length > 0) {
        openEndOfRoundConversionsPopup(pendingConv.roundNum, pendingConv.conversionEvents);
        return;
      }
      const pendingInf = matchState.pendingInflationPopup;
      if (appState.mode !== 'online-client') matchState.pendingInflationPopup = null;
      if (pendingInf) {
        openEndOfRoundInflationPopup(pendingInf.roundNum, pendingInf.inflationLevel);
        return;
      }
      openEndOfRoundProceedPopup(roundNum);
    }

    function openEndOfRoundProceedPopup(roundNum) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'round_summary_proceed',
        roundNum
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderEndOfRoundProceedDOM(roundNum);
    }

    function renderEndOfRoundProceedDOM(roundNum) {
      playEffect('confirmed');
      clearMapFxAndOverlays();
      const dim = document.getElementById('match-map-dim');
      const ov = document.getElementById('right-panel-overlay');
      const box = document.getElementById('right-panel-overlay-box');
      if (!ov || !box || !matchState) return;
      if (dim) dim.classList.remove('hidden');
      ov.classList.remove('hidden');

      const ranked = matchState.turnOrder
        .map(pid => matchState.players[pid])
        .filter(p => p)
        .sort((a, b) => getPlayerTotalPoints(b.id) - getPlayerTotalPoints(a.id));

      const rowsHtml = ranked.map((p, idx) => `
        <div class="flex items-center justify-between px-2.5 py-1.5 rounded-lg border" style="background:${p.color.hex}28; border-color:${p.color.hex}">
          <span class="text-xs font-bold text-white">${idx + 1}. ${escapeHtml(p.name)}</span>
          <span class="font-classical text-sm font-black text-amber-300">${getPlayerTotalPoints(p.id)} pts</span>
        </div>
      `).join('');

      const roundLabel = roundNum === 1 ? 'First round is finished.' : `Round ${roundNum} is finished.`;
      box.innerHTML = `
        <div class="space-y-2.5 flex-1 flex flex-col justify-center overflow-y-auto">
          <h3 class="font-mythic text-base font-black text-amber-300 text-center">${roundLabel}</h3>
          <div class="space-y-1.5">${rowsHtml}</div>
          <p class="text-xs text-slate-200 text-center pt-1">Auto-closing in <span id="proceed-autoclose-sec">5s</span> (or click to continue).</p>
        </div>
        <button onclick="dismissLocalInfoModal()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-xs uppercase tracking-wider cursor-pointer shrink-0">
          Continue →
        </button>
      `;
      let procRem = 5;
      rightPanelCountdownInt = setInterval(() => {
        procRem -= 1;
        const el = document.getElementById('proceed-autoclose-sec');
        if (!el || procRem <= 0) {
          clearInterval(rightPanelCountdownInt);
          rightPanelCountdownInt = null;
          return;
        }
        el.textContent = `${procRem}s`;
      }, 1000);
      rightPanelAutoTimer = setTimeout(() => {
        dismissLocalInfoModal();
      }, 5000);
    }

    function openEndOfRoundDisasterPopup(disasterInfo) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'round_disaster',
        disasterInfo
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderEndOfRoundDisasterPopupDOM(disasterInfo);
    }

    function renderEndOfRoundDisasterPopupDOM(disasterInfo) {
      playEffect('thunder');
      clearMapFxAndOverlays();
      const dim = document.getElementById('match-map-dim');
      const ov = document.getElementById('right-panel-overlay');
      const box = document.getElementById('right-panel-overlay-box');
      if (!ov || !box || !disasterInfo) return;

      if (dim) dim.classList.remove('hidden');
      ov.classList.remove('hidden');
      showDisasterSkullsOnMap(disasterInfo);

      box.innerHTML = `
        <div class="space-y-3 text-center flex-1 flex flex-col justify-center">
          <div class="text-5xl">${disasterInfo.icon || '🌋'}</div>
          <h3 class="font-mythic text-lg font-black text-rose-400">ROUND ${disasterInfo.roundNum}<br/>NATURAL DISASTER</h3>
          <div class="text-xs font-bold text-rose-200/90">Auto-closing in <span id="dis-autoclose-sec">5s</span></div>
          <div class="p-3 rounded-xl bg-rose-950/60 border-2 border-rose-500/60 text-sm text-rose-100 leading-relaxed">
            <b>${escapeHtml(disasterInfo.disasterName)}</b> struck <b>${escapeHtml(disasterInfo.territoryName)}</b>!<br/>
            ${disasterInfo.losses > 0 ? `💀 Lost <b>${disasterInfo.losses}</b> worshipper(s) and crops fail for 1 turn.` : 'Crops fail for 1 turn.'}
          </div>
        </div>
        <button onclick="dismissLocalInfoModal()" class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-xs uppercase tracking-wider cursor-pointer shrink-0">
          Continue
        </button>
      `;
      let disRem = 5;
      rightPanelCountdownInt = setInterval(() => {
        disRem -= 1;
        const el = document.getElementById('dis-autoclose-sec');
        if (!el || disRem <= 0) {
          clearInterval(rightPanelCountdownInt);
          rightPanelCountdownInt = null;
          return;
        }
        el.textContent = `${disRem}s`;
      }, 1000);
      rightPanelAutoTimer = setTimeout(() => {
        dismissLocalInfoModal();
      }, 5000);
    }

    function openEndOfRoundInflationPopup(roundNum, inflationLevel) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'round_inflation',
        roundNum,
        inflationLevel
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderEndOfRoundInflationPopupDOM(roundNum, inflationLevel);
    }

    function renderEndOfRoundInflationPopupDOM(roundNum, inflationLevel) {
      playEffect('confirmed');
      const modal = document.getElementById('endgame-modal');
      const box = document.getElementById('endgame-modal-box');
      if (!modal || !box) return;
      modal.classList.remove('hidden');

      box.innerHTML = `
        <div class="text-4xl">📈</div>
        <h3 class="font-mythic text-lg font-black text-amber-300">INFLATION!</h3>
        <div class="p-3 rounded-xl bg-amber-950/50 border border-amber-500/50 text-xs text-amber-100 leading-relaxed">
          After Round <b>${roundNum}</b>, the cost of every card increases by <b>+1 Metal</b>!<br/>
          Current total inflation: <b>+${inflationLevel} Metal</b> per card.
        </div>
        <div class="text-[11px] text-amber-200/85">Auto-closing in 5s</div>
        <button onclick="dismissLocalInfoModal()" class="px-6 py-2 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer">
          Continue
        </button>
      `;
      clearTimeout(rightPanelAutoTimer);
      rightPanelAutoTimer = setTimeout(() => {
        dismissLocalInfoModal();
      }, 5000);
    }

    function openEndOfRoundConversionsPopup(roundNum, conversionEvents) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'round_conversions',
        roundNum,
        conversionEvents
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderEndOfRoundConversionsPopupDOM(roundNum, conversionEvents);
    }

    function renderEndOfRoundConversionsPopupDOM(roundNum, conversionEvents) {
      playEffect('confirmed');
      clearMapFxAndOverlays();
      const dim = document.getElementById('match-map-dim');
      const ov = document.getElementById('right-panel-overlay');
      const box = document.getElementById('right-panel-overlay-box');
      if (!ov || !box || !matchState) return;

      const events = Array.isArray(conversionEvents) ? conversionEvents : [];
      if (dim) dim.classList.remove('hidden');
      ov.classList.remove('hidden');
      showConversionCartoonOnMap(events);

      const detailRows = events.map(ev =>
        `<div class="px-2.5 py-1.5 rounded-lg bg-amber-950/50 border border-amber-500/40 text-xs text-amber-100 text-left">🎩 <b>${escapeHtml(ev.terrName)}</b>: 1 <b>${escapeHtml(ev.fromName)}</b> → <b>${escapeHtml(ev.toName)}</b></div>`
      ).join('');

      box.innerHTML = `
        <div class="space-y-2 flex-1 min-h-0 flex flex-col">
          <h3 class="font-mythic text-base font-black text-amber-300 text-center">ROUND ${roundNum} — CONVERSIONS</h3>
          <div class="text-xs font-bold text-slate-200 text-center">Total Converted: ${events.length} • <span id="conv-autoclose-sec">5s</span></div>
          <div class="space-y-1.5 flex-1 overflow-y-auto bg-slate-950/90 p-2.5 rounded-xl border border-slate-800">${detailRows}</div>
        </div>
        <button onclick="dismissLocalInfoModal()" class="w-full py-2 mt-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-xs uppercase tracking-wider cursor-pointer shrink-0">
          Continue
        </button>
      `;
      let convRem = 5;
      rightPanelCountdownInt = setInterval(() => {
        convRem -= 1;
        const el = document.getElementById('conv-autoclose-sec');
        if (!el || convRem <= 0) {
          clearInterval(rightPanelCountdownInt);
          rightPanelCountdownInt = null;
          return;
        }
        el.textContent = `${convRem}s`;
      }, 1000);
      rightPanelAutoTimer = setTimeout(() => {
        dismissLocalInfoModal();
      }, 5000);


    }

    function openTurnStartPopup(gainedByPlayer, targetPlayer) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'turn_start',
        gainedByPlayer,
        targetPlayerId: targetPlayer ? targetPlayer.id : null
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderTurnStartPopupDOM(gainedByPlayer, targetPlayer ? targetPlayer.id : null);
    }

    function renderTurnStartPopupDOM(gainedByPlayer, targetPlayerId) {
      playEffect('confirmed');
      clearMapFxAndOverlays();
      const dim = document.getElementById('match-map-dim');
      const tmr = document.getElementById('turn-start-map-timer');
      const ov = document.getElementById('right-panel-overlay');
      const box = document.getElementById('right-panel-overlay-box');
      if (!ov || !box || !matchState) return;

      const pid = targetPlayerId || getControlledPlayerId();
      const p = matchState.players[pid] || getActivePlayer();
      if (!p) return;
      const g = (gainedByPlayer && gainedByPlayer[p.id]) || { worshippers: 0, metal: 0, formerMen: Math.max(0, getPlayerTotalWorshippers(p.id) - 0), formerMetal: p.metal, addedByTerr: {} };
      const deity = DEITIES.find(d => d.id === p.deityId);
      const portraitUri = PORTRAITS_300[p.deityId] || '';

      if (dim) dim.classList.remove('hidden');
      if (tmr) {
        tmr.textContent = '5s';
        tmr.classList.remove('hidden');
      }
      ov.classList.remove('hidden');

      showTurnStartAddedDisksOnMap(p.id, g.addedByTerr || {}, g.metalByTerr || {});

      const newMenDisks = Array.from({ length: Math.min(g.worshippers || 0, 24) }).map(() =>
        `<span class="inline-block w-4 h-4 rounded-full border border-white/80 shadow" style="background:${p.color.hex}"></span>`
      ).join('') || `<span class="text-xs text-slate-400">None</span>`;

      const newMetalDisks = Array.from({ length: Math.min(g.metal || 0, 24) }).map(() =>
        `<span class="inline-block w-4 h-4 rounded-full bg-slate-950 border-2 border-slate-300 shadow"></span>`
      ).join('') || `<span class="text-xs text-slate-400">None</span>`;

      const cardsRowHtml = (p.cards && p.cards.length > 0)
        ? p.cards.map(c => `<div class="px-2 py-1 rounded-lg bg-slate-900 border border-emerald-400/50 text-[10px] font-bold text-emerald-200 truncate text-center flex-1 min-w-0">${escapeHtml(c.name)}</div>`).join('')
        : `<div class="text-[10.5px] text-slate-400 italic text-center w-full">No unplayed cards</div>`;

      box.innerHTML = `
        <div class="space-y-2 overflow-y-auto min-h-0 flex-1">
          <!-- Top: Deity JPG + Name -->
          <div class="flex items-center gap-2.5 p-2 rounded-xl border-2" style="background:${p.color.hex}33; border-color:${p.color.hex}">
            ${getPortraitImgTag(p.deityId, 'w-12 h-12 rounded-lg object-cover border-2 border-white/80 shrink-0')}
            <div class="min-w-0">
              <div class="font-classical text-base font-black text-white truncate">${escapeHtml(p.name)}</div>
              <div class="text-xs font-bold text-amber-300 truncate">${deity ? escapeHtml(deity.name) : ''} • Round ${matchState.turn}</div>
            </div>
          </div>

          <!-- New Men Disks -->
          <div class="p-2 rounded-lg bg-slate-950/90 border border-slate-700 space-y-1">
            <div class="text-[10px] font-black uppercase text-slate-300">Added Worshippers (+${g.worshippers || 0})</div>
            <div class="flex flex-wrap gap-1 items-center">${newMenDisks}</div>
          </div>

          <!-- Former Men -->
          <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase text-slate-400">Former Men</span>
            <span class="text-sm font-black text-white">${g.formerMen !== undefined ? g.formerMen : Math.max(0, getPlayerTotalWorshippers(p.id) - (g.worshippers || 0))}</span>
          </div>

          <!-- Added Metal Disks -->
          <div class="p-2 rounded-lg bg-slate-950/90 border border-slate-700 space-y-1">
            <div class="text-[10px] font-black uppercase text-amber-300">Added Metal (+${g.metal || 0})</div>
            <div class="flex flex-wrap gap-1 items-center">${newMetalDisks}</div>
          </div>

          <!-- Former Metal -->
          <div class="px-2.5 py-1.5 rounded-lg bg-slate-900/90 border border-slate-800 flex items-center justify-between">
            <span class="text-[10px] font-bold uppercase text-slate-400">Former Metal</span>
            <span class="text-sm font-black text-amber-300">${g.formerMetal !== undefined ? g.formerMetal : Math.max(0, p.metal - (g.metal || 0))}</span>
          </div>

          <!-- Unplayed Cards Side by Side -->
          <div class="p-2 rounded-lg bg-slate-950/90 border border-emerald-500/35 space-y-1">
            <div class="text-[10px] font-black uppercase text-emerald-300">Unplayed Cards (${(p.cards || []).length}/4)</div>
            <div class="flex items-stretch gap-1">${cardsRowHtml}</div>
          </div>
        </div>

        <button onclick="dismissLocalInfoModal()" class="w-full py-2 mt-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-xs uppercase tracking-wider cursor-pointer shrink-0">
          Dismiss
        </button>
      `;

      let rem = 5;
      rightPanelCountdownInt = setInterval(() => {
        rem -= 1;
        const el = document.getElementById('turn-start-map-timer');
        if (!el || rem <= 0) {
          clearInterval(rightPanelCountdownInt);
          rightPanelCountdownInt = null;
          return;
        }
        el.textContent = `${rem}s`;
      }, 1000);

      rightPanelAutoTimer = setTimeout(() => {
        dismissLocalInfoModal();
      }, 5000);
    }

    function preparePlayerTurn() {
      const activeP = getActivePlayer();
      if (!activeP) return;

      matchState.phase = 'move';
      matchState.selectedOriginId = null;
      matchState.cardsPlayedThisTurn = 0;
      matchState.attacksThisTurn = 0;
      if (!matchState.attacksByPlayer) matchState.attacksByPlayer = {};
      matchState.attacksByPlayer[activeP.id] = 0;
      matchState.pendingCard = null;
      matchState.warContext = null;

      matchState.moveSnapshot = {};
      Object.values(matchState.territories).forEach(t => {
        matchState.moveSnapshot[t.id] = t.worshippers[activeP.id] || 0;
      });
      if (!matchState.reachableSnapshot) matchState.reachableSnapshot = {};
      matchState.reachableSnapshot[activeP.id] = computeTurnStartReachableMap(activeP.id);
      if (!matchState.moveUndoMap) matchState.moveUndoMap = {};
      matchState.moveUndoMap[activeP.id] = {};
    }

    // ==================== 10 + 6 SPACE & TEMPLE ENFORCEMENT HELPERS ====================
    function ensureTerritorySlotArrays(t) {
      if (!t) return;
      hydrateTerritoryWorshippers(t);
      compactAndSyncTerritory(t);
      return;
      if (!Array.isArray(t.slots10) || !Array.isArray(t.overflow6)) {
        const flat = [];
        Object.entries(t.worshippers || {}).forEach(([fidStr, count]) => {
          const fid = Number(fidStr);
          for (let i = 0; i < (count || 0); i++) flat.push(fid);
        });
        t.slots10 = flat.slice(0, 10);
        t.overflow6 = flat.slice(10, 16);
      }
      // Reconcile counts if any legacy mutation occurred
      const slotCounts = {};
      t.slots10.forEach(fid => { slotCounts[fid] = (slotCounts[fid] || 0) + 1; });
      t.overflow6.forEach(fid => { slotCounts[fid] = (slotCounts[fid] || 0) + 1; });
      const wCounts = {};
      Object.entries(t.worshippers || {}).forEach(([fidStr, c]) => {
        if ((c || 0) > 0) wCounts[Number(fidStr)] = c;
      });
      const allFids = new Set([...Object.keys(slotCounts).map(Number), ...Object.keys(wCounts).map(Number)]);
      let mismatch = false;
      allFids.forEach(fid => {
        if ((slotCounts[fid] || 0) !== (wCounts[fid] || 0)) mismatch = true;
      });
      if (mismatch) {
        // Remove extra from overflow6 first, then slots10
        allFids.forEach(fid => {
          let diff = (slotCounts[fid] || 0) - (wCounts[fid] || 0);
          while (diff > 0) {
            let idx = t.overflow6.lastIndexOf(fid);
            if (idx !== -1) {
              t.overflow6.splice(idx, 1);
            } else {
              idx = t.slots10.lastIndexOf(fid);
              if (idx !== -1) t.slots10.splice(idx, 1);
            }
            diff--;
          }
        });
        // Add missing: fill slots10 up to 10 first, then overflow6 up to 6
        allFids.forEach(fid => {
          let cur = t.slots10.filter(x => x === fid).length + t.overflow6.filter(x => x === fid).length;
          let target = wCounts[fid] || 0;
          while (cur < target) {
            if (t.slots10.length < 10) t.slots10.push(fid);
            else if (t.overflow6.length < 6) t.overflow6.push(fid);
            else break;
            cur++;
          }
        });
      }
      syncWorshippersMapFromSlots(t);
    }

    function syncWorshippersMapFromSlots(t) {
      const map = {};
      (t.slots10 || []).forEach(fid => { map[fid] = (map[fid] || 0) + 1; });
      (t.overflow6 || []).forEach(fid => { map[fid] = (map[fid] || 0) + 1; });
      t.worshippers = map;
    }

    function addWorshippersToTerritory(t, fid, count) {
      if (!t || count <= 0) return 0;
      const list = hydrateTerritoryWorshippers(t);
      const usedPositions = new Set(list.map(w => Number(w.position)).filter(p => p >= 1 && p <= 16));
      let added = 0;
      for (let i = 0; i < count; i++) {
        if (list.length >= 16) break;
        let freePos = null;
        for (let pos = 1; pos <= 16; pos++) {
          if (!usedPositions.has(pos)) {
            freePos = pos;
            break;
          }
        }
        if (!freePos) break;
        usedPositions.add(freePos);
        list.push(new Worshipper(Number(fid), t.id, freePos, false));
        added++;
      }
      t.worshippersList = list;
      compactAndSyncTerritory(t);
      return added;
    }

    function killUnitInTerritory(t, unit) {
      if (!t || !unit) return;
      const list = hydrateTerritoryWorshippers(t);
      const fid = Number(unit.ownerId);
      const wantHoly = Boolean(unit.isHoly);

      // Prefer removing a matching Holy Warrior (highest position first), else any matching faith unit
      let targetIdx = -1;
      let bestScore = -1;
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        if (Number(w.faith) !== fid) continue;
        const holyMatch = Boolean(w.isHolyWarrior) === wantHoly ? 1000 : 0;
        const score = holyMatch + (Number(w.position) || 0);
        if (score > bestScore) {
          bestScore = score;
          targetIdx = i;
        }
      }
      if (targetIdx !== -1) {
        list.splice(targetIdx, 1);
      }
      rearrangeTerritoryLowestToHighest(t);
    }

    function removeWorshippersFromTerritory(t, fid, count) {
      if (!t || count <= 0) return 0;
      const list = hydrateTerritoryWorshippers(t);
      let removed = 0;
      for (let i = 0; i < count; i++) {
        let bestIdx = -1;
        let bestPos = -1;
        for (let j = 0; j < list.length; j++) {
          if (Number(list[j].faith) === Number(fid) && (list[j].position || 0) > bestPos) {
            bestPos = list[j].position || 0;
            bestIdx = j;
          }
        }
        if (bestIdx === -1) break;
        list.splice(bestIdx, 1);
        removed++;
      }
      rearrangeTerritoryLowestToHighest(t);
      return removed;
    }

    function replaceWorshipperInTerritory(t, oldFid, newFid) {
      if (!t || Number(oldFid) === Number(newFid)) return false;
      const list = hydrateTerritoryWorshippers(t);
      const target = list.find(w => Number(w.faith) === Number(oldFid) && !w.isHolyWarrior);
      if (!target) return false;
      target.faith = Number(newFid);
      compactAndSyncTerritory(t);
      return true;
    }

    function enforceZeroWorshipperTempleRemoval() {
      if (!matchState) return;
      Object.values(matchState.territories).forEach(t => {
        ensureTerritorySlotArrays(t);
        if (!Array.isArray(t.temples) || t.temples.length === 0) return;
        const beforeLen = t.temples.length;
        t.temples = t.temples.filter(ownerFid => (t.worshippers[ownerFid] || 0) > 0);
        if (t.temples.length < beforeLen) {
          addMatchLog(`🏛 Abandoned temple removed in ${t.name} (0 worshippers remaining).`);
        }
      });
    }

    // New arithmetic:
    // Divide production capacity (food or metal) by 10, multiply by player's worshippers in the land,
    // round UP (Math.ceil). If the player has NO temple in that land, reduce by 1 (minimum 0).
    function computeTerritoryYieldForPlayer(t, playerId, resourceType) {
      if (!t) return 0;
      ensureTerritorySlotArrays(t);
      const wCount = (t.worshippers && t.worshippers[playerId]) || 0;
      if (wCount <= 0) return 0;
      const totalInLand = (t.slots10 ? t.slots10.length : 0) + (t.overflow6 ? t.overflow6.length : 0);
      if (totalInLand <= 0) return 0;
      const cap = resourceType === 'metal' ? (Number(t.metal) || 0) : (Number(t.food) || 0);
      if (cap <= 0) return 0;
      return Math.max(1, Math.ceil((cap / totalInLand) * wCount));
    }

    // Beginning-of-round conversion in a country:
    // For each faith that has a temple in the country, convert 1 worshipper belonging to a faith
    // that has NO temple in that country (including white generic faith 0 if white has no temple,
    // or converting to white generic faith 0 if white has a temple).
    function getFaithDisplayName(fid, terr = null) {
      if (fid === 0) {
        if (terr && terr.deityName) return terr.deityName;
        if (terr && terr.id) {
          const d = DEITIES.find(item => item.id === terr.id);
          if (d) return d.name;
        }
        return 'Local Faith';
      }
      const p = matchState && matchState.players && matchState.players[fid];
      return p ? p.name : `Player ${fid}`;
    }

    function applyRoundStartConversionsForTerritory(t) {
      if (!t || !Array.isArray(t.temples) || t.temples.length === 0) return { gains: {}, events: [] };
      ensureTerritorySlotArrays(t);
      const templeFaiths = [...new Set(t.temples)];
      if (templeFaiths.length === 0) return { gains: {}, events: [] };

      const convertedGains = {};
      const events = [];

      // Identify worshippers of faiths that have NO temple in this territory
      const templelessFaiths = Object.keys(t.worshippers)
        .map(Number)
        .filter(fid => getNormalWorshippersCount(t, fid) > 0 && !templeFaiths.includes(fid));

      if (templelessFaiths.length > 0) {
        const victimFid = templelessFaiths[Math.floor(Math.random() * templelessFaiths.length)];
        const chosenTempleFid = templeFaiths[Math.floor(Math.random() * templeFaiths.length)];
        if (replaceWorshipperInTerritory(t, victimFid, chosenTempleFid)) {
          convertedGains[chosenTempleFid] = (convertedGains[chosenTempleFid] || 0) + 1;
          const fromName = getFaithDisplayName(victimFid, t);
          const toName = getFaithDisplayName(chosenTempleFid, t);
          events.push({ fromFid: victimFid, toFid: chosenTempleFid, fromName, toName, terrName: t.name });
          addMatchLog(`🔄 Conversion in ${t.name}: 1 ${fromName} → ${toName}.`);
        }
      }

      return { gains: convertedGains, events };
    }

    function applyEndOfRoundConversionsAll() {
      if (!matchState) return { gains: {}, events: [] };
      const totalGains = {};
      const allEvents = [];
      Object.values(matchState.territories).forEach(t => {
        const res = applyRoundStartConversionsForTerritory(t);
        Object.entries(res.gains || {}).forEach(([fidStr, c]) => {
          const fid = Number(fidStr);
          totalGains[fid] = (totalGains[fid] || 0) + c;
        });
        if (Array.isArray(res.events) && res.events.length > 0) {
          allEvents.push(...res.events);
        }
      });
      return { gains: totalGains, events: allEvents };
    }

    // ==================== HELPER QUERIES ====================
    // ==================== HOLY WARRIORS HELPERS ====================
    function getHolyWarriorsCount(t, fid) {
      if (!t || !t.holyWarriors) return 0;
      const hw = Number(t.holyWarriors[fid]) || 0;
      const total = (t.worshippers && t.worshippers[fid]) || 0;
      return Math.max(0, Math.min(hw, total));
    }

    function setHolyWarriorsCount(t, fid, count) {
      if (!t) return;
      if (!t.holyWarriors) t.holyWarriors = {};
      const total = (t.worshippers && t.worshippers[fid]) || 0;
      const clamped = Math.max(0, Math.min(Number(count) || 0, total));
      if (clamped > 0) {
        t.holyWarriors[fid] = clamped;
      } else {
        delete t.holyWarriors[fid];
      }
    }

    function getNormalWorshippersCount(t, fid) {
      if (!t) return 0;
      const total = (t.worshippers && t.worshippers[fid]) || 0;
      return Math.max(0, total - getHolyWarriorsCount(t, fid));
    }

    function getYellowStarSvg(cx, cy, outerR, innerR) {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = (i % 2 === 0) ? outerR : innerR;
        const angle = (i * 36 - 90) * Math.PI / 180;
        pts.push(`${(cx + Math.cos(angle) * r).toFixed(2)},${(cy + Math.sin(angle) * r).toFixed(2)}`);
      }
      return `<polygon points="${pts.join(' ')}" fill="#fde047" stroke="#090d16" stroke-width="0.9" pointer-events="none"/>`;
    }

    function getTerritoryTotalWorshippers(t) {
      ensureTerritorySlotArrays(t);
      return t.slots10.length + t.overflow6.length;
    }

    function getPlayerTotalWorshippers(pid) {
      if (!matchState) return 0;
      return Object.values(matchState.territories).reduce((sum, t) => sum + (t.worshippers[pid] || 0), 0);
    }

    function getPlayerTotalTemples(pid) {
      if (!matchState) return 0;
      return Object.values(matchState.territories).reduce((sum, t) => sum + t.temples.filter(tid => tid === pid).length, 0);
    }

    function getPlayerTotalPoints(pid) {
      if (!matchState) return 0;
      return getPlayerTotalWorshippers(pid) + getPlayerTotalTemples(pid) * 2;
    }

    function checkEliminationsAndVictory() {
      if (!matchState || matchState.gameOver) return;

      matchState.turnOrder.forEach(pid => {
        const p = matchState.players[pid];
        if (p && !p.eliminated && getPlayerTotalWorshippers(pid) === 0) {
          p.eliminated = true;
          addMatchLog(`💀 ${p.name} (${DEITIES.find(d => d.id === p.deityId).name}) has 0 worshippers and is eliminated!`);
          showToast(`${p.name} has lost all worshippers and is eliminated!`);
        }
      });

      const survivors = matchState.turnOrder
        .map(pid => matchState.players[pid])
        .filter(p => p && !p.eliminated);

      if (survivors.length <= 1) {
        matchState.gameOver = true;
        clearGmMatchBackup();
        const winner = survivors[0];
        matchState.winnerText = winner
          ? `${winner.name} (${DEITIES.find(d => d.id === winner.deityId).name}) is the sole surviving deity and wins the game!`
          : 'All deities have fallen!';
        openEndGameModal();
      }
    }

    // ==================== RELAY / EXECUTE DISPATCHER ====================
    function dispatchMatchAction(action) {
      if (!matchState || matchState.gameOver) return;
      if (appState.mode === 'online-client') {
        broadcastNetworkMsg({
          type: 'MATCH_ACTION',
          playerId: appState.localPlayerId,
          action
        });
        return;
      }
      const actorId = isBattleRoyal() ? 1 : (getActivePlayer() ? getActivePlayer().id : 1);
      executeMatchAction(action, actorId);
      if (appState.mode === 'online-host') broadcastMatchState();
      renderMatchScreen();
    }

    function applyRemoteMatchAction(senderId, action) {
      if (!matchState || matchState.gameOver) return;
      if (isBattleRoyal()) {
        const senderP = matchState.players[senderId];
        if (!senderP || senderP.eliminated) return;

        if (action.kind === 'forfeit') {
          executeMatchAction({ ...action, targetPlayerId: senderId }, senderId);
        } else if (matchState.warContext) {
          const wc = matchState.warContext;
          if (wc.step === 'simultaneous') {
            if (action.kind === 'cancel_war' && senderId === wc.attackerId) {
              executeMatchAction(action, senderId);
            } else if (action.kind === 'commit_attackers' && senderId === wc.attackerId) {
              executeMatchAction(action, senderId);
            } else if ((action.kind === 'commit_defenders' || action.kind === 'flee_war') && (wc.pendingDefenders || []).includes(senderId)) {
              executeMatchAction({ ...action, defenderId: senderId }, senderId);
            } else {
              return;
            }
          } else if (wc.step === 'select_attackers' && senderId === wc.attackerId) {
            executeMatchAction(action, senderId);
          } else if (wc.step === 'defender_mini_move' && action.kind === 'finish_defender_mini_move') {
            const q = Array.isArray(wc.miniMoveQueue) ? wc.miniMoveQueue.map(Number) : [];
            if (q.length === 0 || Number(q[0]) === Number(senderId)) {
              finishDefenderMiniMove(senderId);
            }
            return;
          } else if (wc.step === 'select_defenders' && (wc.pendingDefenders || []).includes(senderId)) {
            executeMatchAction({ ...action, defenderId: senderId }, senderId);
          } else if (wc.step === 'animating' && wc.duelStage === 'complete' && action.kind === 'finish_war_transfer') {
            executeMatchAction({ ...action, winnerId: senderId }, senderId);
          } else {
            return;
          }
        } else {
          if (action.kind === 'finish_war_transfer') {
            executeMatchAction({ ...action, winnerId: senderId }, senderId);
          } else {
            executeMatchAction(action, senderId);
          }
        }
        broadcastMatchState();
        renderMatchScreen();
        return;
      }

      const activeP = getActivePlayer();
      if (action.kind === 'forfeit') {
        executeMatchAction({ ...action, targetPlayerId: senderId }, senderId);
      } else if (matchState.warContext && matchState.warContext.step === 'attacker_confirm_battle') {
        const wc = matchState.warContext;
        if (Number(senderId) !== Number(wc.attackerId)) return;
        if (action.kind === 'attacker_confirm_battle') {
          executeMatchAction(action, senderId);
        }
        return;
      } else if (matchState.warContext && matchState.warContext.step === 'mini_turn_move') {
        const mtDefs = (matchState.miniTurn && Array.isArray(matchState.miniTurn.defenders)) ? matchState.miniTurn.defenders.map(Number) : [];
        const curDefId = mtDefs.length > 0 ? mtDefs[0] : 0;
        if (Number(senderId) !== curDefId) return;
        if (action.kind === 'move_unit' || action.kind === 'mini_turn_choose_defenses' || action.kind === 'select_origin') {
          executeMatchAction(action, senderId);
        }
        return;
      } else if (matchState.warContext && matchState.warContext.step === 'defender_mini_move') {
        const wc = matchState.warContext;
        const q = Array.isArray(wc.miniMoveQueue) ? wc.miniMoveQueue.map(Number) : [];
        const curDefId = q.length > 0 ? q[0] : Number((wc.pendingDefenders && wc.pendingDefenders[0]) || 0);
        if (Number(senderId) !== curDefId) return;
        if (action.kind === 'finish_defender_mini_move') {
          finishDefenderMiniMove(senderId);
          return;
        }
        if (action.kind === 'move_unit') {
          executeMatchAction(action, senderId);
        } else {
          return;
        }
      } else if (matchState.warContext && (matchState.warContext.step === 'simultaneous' || matchState.warContext.step === 'select_defenders')) {
        const wc = matchState.warContext;
        if (wc.step === 'simultaneous' && senderId === wc.attackerId && (action.kind === 'commit_attackers' || action.kind === 'cancel_war')) {
          executeMatchAction(action, senderId);
        } else {
          const pending = wc.pendingDefenders || [];
          if (!pending.includes(senderId)) return;
          executeMatchAction({ ...action, defenderId: senderId }, senderId);
        }
      } else if (matchState.warContext && matchState.warContext.step === 'animating' && matchState.warContext.duelStage === 'complete' && action.kind === 'finish_war_transfer') {
        const wc = matchState.warContext;
        const winners = wc.postWarWinners || [];
        if (!winners.includes(senderId)) return;
        executeMatchAction({ ...action, winnerId: senderId }, senderId);
      } else {
        if (senderId !== activeP.id) return;
        executeMatchAction(action, senderId);
      }
      broadcastMatchState();
      renderMatchScreen();
    }

    function executeMatchAction(action, actorPlayerId = null) {
      const isBR = isBattleRoyal();
      const activeP = isBR
        ? (matchState.players[actorPlayerId] || matchState.players[1])
        : getActivePlayer();
      if (!activeP) return;

      switch (action.kind) {
        case 'select_origin': {
          if (isBR) return;
          if (matchState.phase !== 'move') return;
          if (!action.territoryId) {
            matchState.selectedOriginId = null;
            break;
          }
          const t = matchState.territories[action.territoryId];
          if (t && (t.worshippers[activeP.id] || 0) > 0) {
            matchState.selectedOriginId = action.territoryId;
          }
          break;
        }
        case 'move_unit': {
          const isWarMiniMove = Boolean(matchState.warContext && matchState.warContext.step === 'defender_mini_move');
          if (!isWarMiniMove) {
            if (!isBR && matchState.phase !== 'move') return;
            if (isBR && matchState.warContext) return;
          }
          const fromT = matchState.territories[action.fromId];
          const toT = matchState.territories[action.toId];
          if (!fromT || !toT) return;
          const curFrom = fromT.worshippers[activeP.id] || 0;
          if (curFrom <= 1) {
            if (!isBR || activeP.id === getControlledPlayerId()) {
              playEffect('impossible');
              showToast('Cannot leave a territory empty (at least 1 worshipper must stay).');
            }
            return;
          }
          if (getTerritoryTotalWorshippers(toT) >= 16) {
            if (!isBR || activeP.id === getControlledPlayerId()) {
              playEffect('impossible');
              showToast('Destination territory is completely full (10 + 6 spaces).');
            }
            return;
          }
          const reachableSet = getReachableMoveDestinations(fromT.id, activeP.id);
          if (!reachableSet.has(toT.id)) {
            if (!isBR || activeP.id === getControlledPlayerId()) {
              playEffect('impossible');
              showToast('Destination is not reachable from this territory with valid movement rules.');
            }
            return;
          }
          if (!matchState.moveUndoMap) matchState.moveUndoMap = {};
          if (!matchState.moveUndoMap[activeP.id]) matchState.moveUndoMap[activeP.id] = {};
          const uMap = matchState.moveUndoMap[activeP.id];
          const isUndoReturn = Boolean(uMap[fromT.id] && (uMap[fromT.id][toT.id] || 0) > 0);
          const fromList = hydrateTerritoryWorshippers(fromT);
          const moverInfo = getHighestMoverSlotInTerritory(fromT, activeP.id);
          let srcIdx = -1;
          let highestPos = -1;
          if (moverInfo) {
            const targetPos = moverInfo.zone === 'overflow' ? (11 + moverInfo.index) : (moverInfo.index + 1);
            for (let j = 0; j < fromList.length; j++) {
              const w = fromList[j];
              if (Number(w.faith) === Number(activeP.id) && Number(w.position) === targetPos) {
                srcIdx = j;
                highestPos = Number(w.position);
                break;
              }
            }
          }
          if (srcIdx === -1) {
            for (let j = 0; j < fromList.length; j++) {
              if (Number(fromList[j].faith) === Number(activeP.id) && (fromList[j].position || 0) > highestPos) {
                highestPos = fromList[j].position || 0;
                srcIdx = j;
              }
            }
          }
          if (srcIdx === -1) return;
          const destPos = getLowestAvailablePosition(toT);
          if (!destPos) {
            if (!isBR || activeP.id === getControlledPlayerId()) {
              showToast('Destination territory is completely full (16 spaces).');
            }
            return;
          }
          const [removedUnit] = fromList.splice(srcIdx, 1);
          const wasHoly = Boolean(removedUnit && removedUnit.isHolyWarrior);
          // Explicitly persist the removed list on fromT and keep positions compact (1..N)
          fromT.worshippersList = fromList.map((w, idx) =>
            new Worshipper(w.faith, fromT.id, idx + 1, Boolean(w.isHolyWarrior))
          );
          // Clear legacy slot arrays so compactAndSyncTerritory rebuilds from worshippersList
          fromT.slots10 = [];
          fromT.overflow6 = [];
          fromT.worshippers = {};
          fromT.holyWarriors = {};
          compactAndSyncTerritory(fromT);

          const toList = hydrateTerritoryWorshippers(toT);
          if (toList.length >= 16) return;
          const usedPos = new Set(toList.map(w => Number(w.position)).filter(p => p >= 1 && p <= 16));
          const maxOccupied = toList.reduce((m, w) => Math.max(m, Number(w.position) || 0), 0);
          let arrivalPos = null;
          for (let p = maxOccupied + 1; p <= 16; p++) {
            if (!usedPos.has(p)) {
              arrivalPos = p;
              break;
            }
          }
          if (!arrivalPos) {
            for (let p = 1; p <= 16; p++) {
              if (!usedPos.has(p)) {
                arrivalPos = p;
                break;
              }
            }
          }
          if (!arrivalPos) return;
          const movedUnit = new Worshipper(
            removedUnit.faith,
            toT.id,
            arrivalPos,
            wasHoly
          );
          toList.push(movedUnit);
          toT.worshippersList = toList;
          // Keep positions in ascending order without shifting/re-indexing existing worshippers' holy status
          toT.slots10 = [];
          toT.overflow6 = [];
          toT.worshippers = {};
          toT.holyWarriors = {};
          compactAndSyncTerritory(toT);
          if (isUndoReturn) {
            uMap[fromT.id][toT.id] -= 1;
            if (uMap[fromT.id][toT.id] <= 0) delete uMap[fromT.id][toT.id];
          } else {
            if (!uMap[toT.id]) uMap[toT.id] = {};
            uMap[toT.id][fromT.id] = (uMap[toT.id][fromT.id] || 0) + 1;
          }
          matchState.lastMoveFx = {
            seq: ((matchState.lastMoveFx && matchState.lastMoveFx.seq) || 0) + 1,
            fromId: fromT.id,
            toId: toT.id,
            colorHex: activeP.color.hex
          };
          if (typeof triggerMoveDiskAnimation === 'function') {
            triggerMoveDiskAnimation(fromT.id, toT.id, activeP.color.hex);
          }
          // If a worshipper of a faith that is not an active player moves to another country
          // with worshippers of a faith that is not an active player, convert to that faith on arrival.
          if (activeP.id === 0) {
            const otherNonActiveFaiths = Object.keys(toT.worshippers || {})
              .map(Number)
              .filter(fid => fid !== 0 && !matchState.turnOrder.includes(fid) && (toT.worshippers[fid] || 0) > 0);
            if (otherNonActiveFaiths.length > 0) {
              const targetFaith = otherNonActiveFaiths[Math.floor(Math.random() * otherNonActiveFaiths.length)];
              if (replaceWorshipperInTerritory(toT, 0, targetFaith)) {
                addMatchLog(`🔄 On arrival in ${toT.name}, a non-active faith worshipper converted to ${getFaithDisplayName(targetFaith, toT)}.`);
              }
            }
          }
          addMatchLog(`${activeP.name} moved 1 worshipper from ${fromT.name} to ${toT.name}.`);
          playEffect('move');
          break;
        }
        case 'next_phase': {
          if (isBR) return;
          advancePhase();
          break;
        }
        case 'mini_turn_choose_defenses': {
          if (!matchState.warContext || !matchState.miniTurn || !matchState.miniTurn.active) return;
          playEffect('confirmed');
          const wc = matchState.warContext;
          const curDefId = Number(matchState.miniTurn.defenders[0]);
          wc.step = 'select_defenders';
          wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(curDefId));
          if (!wc.pendingDefenders || wc.pendingDefenders.length === 0) {
            wc.pendingDefenders = [...matchState.miniTurn.defenders];
          }
          break;
        }
        case 'attacker_confirm_battle': {
          if (!matchState.warContext || matchState.warContext.step !== 'attacker_confirm_battle') return;
          playEffect('confirmed');
          const wc = matchState.warContext;
          matchState.miniTurn = { active: false, defenders: [], defenderNames: [], attackerId: null, attackerName: null, targetId: null, returnTurnIndex: 0 };
          wc.step = 'animating';
          buildWarDuelSequence(wc);
          setTimeout(stepWarAnimation, 120);
          break;
        }
        case 'open_war_modal': {
          if (!isBR && matchState.phase !== 'war') return;
          if (isBR && matchState.warContext) return;
          const atkCnt = isBR
            ? ((matchState.attacksByPlayer && matchState.attacksByPlayer[activeP.id]) || 0)
            : (matchState.attacksThisTurn || 0);
          if (atkCnt >= 2) {
            showToast('You can only attack 2 territories in one turn.');
            return;
          }
          openWarDeclaration(action.targetId, action.defenderId, activeP.id);
          break;
        }
        case 'commit_attackers': {
          if (!matchState.warContext || (matchState.warContext.step !== 'simultaneous' && matchState.warContext.step !== 'select_attackers')) return;
          const wc = matchState.warContext;
          const targetT = matchState.territories[wc.targetId];
          const inTarget = targetT ? (targetT.worshippers[wc.attackerId] || 0) : 0;
          const mergedCommits = {};
          if (inTarget > 0) {
            mergedCommits[wc.targetId] = inTarget;
          }
          let adjAtkUsed = 0;
          Object.entries(action.commits || {}).forEach(([tid, val]) => {
            if (tid === wc.targetId) return;
            const c = Math.max(0, Number(val) || 0);
            if (c > 0 && adjAtkUsed < 4) {
              mergedCommits[tid] = c;
              adjAtkUsed++;
            } else {
              mergedCommits[tid] = 0;
            }
          });
          wc.commits = mergedCommits;
          const totalAtk = Object.values(wc.commits).reduce((s, n) => s + (Number(n) || 0), 0);
          if (totalAtk <= 0) {
            showToast('Commit at least 1 attacking worshipper.');
            return;
          }
          wc.atkConfirmed = true;
          if (!wc.defCommitsByFaith || Object.keys(wc.defCommitsByFaith).length === 0) {
            wc.defCommitsByFaith = {};
            wc.defendingFaiths.forEach(fid => {
              const fCommits = {};
              const inCountry = targetT.worshippers[fid] || 0;
              if (inCountry > 0) fCommits[wc.targetId] = inCountry;
              if (fid > 0) {
                getEligibleDefenderTerritories(wc.targetId, fid).forEach(dt => {
                  if (dt.id !== wc.targetId) {
                    fCommits[dt.id] = 0;
                  }
                });
              }
              wc.defCommitsByFaith[fid] = fCommits;
            });
          }
          if (!Array.isArray(wc.pendingDefenders)) {
            wc.pendingDefenders = wc.defendingFaiths.filter(fid =>
              fid > 0 && (isBR || getEligibleAdjacentDefenderTerritories(wc.targetId, fid).length > 0)
            );
          }

          if (isBR) {
            // Battle Royal: mini-round does NOT apply. Defenders defend with whatever forces are already in the land.
            stopOnlineWarDecisionTimer();
            wc.pendingDefenders = [];
            wc.step = 'animating';
            if (matchState.brTimer) matchState.brTimer.warLastTickAt = null;
            buildWarDuelSequence(wc);
            setTimeout(stepWarAnimation, 60);
          } else if (!wc.pendingDefenders || wc.pendingDefenders.length === 0) {
            stopOnlineWarDecisionTimer();
            wc.step = 'animating';
            buildWarDuelSequence(wc);
            setTimeout(stepWarAnimation, 120);
          } else {
            // Classic online & offline: check which defending active players are after the attacker in turnOrder
            const turnOrder = Array.isArray(matchState.turnOrder) ? matchState.turnOrder.map(Number) : [];
            const atkIdx = turnOrder.indexOf(Number(wc.attackerId));
            const allDefendersAfterAtk = wc.defendingFaiths
              .map(Number)
              .filter(fid => fid > 0 && matchState.players[fid] && !matchState.players[fid].eliminated && atkIdx !== -1 && turnOrder.indexOf(fid) > atkIdx);

            if (allDefendersAfterAtk.length > 0) {
              const atkPlayerObj = matchState.players[wc.attackerId];
              matchState.miniTurn = {
                active: true,
                defenders: [...allDefendersAfterAtk],
                defenderNames: allDefendersAfterAtk.map(id => (matchState.players[id] ? matchState.players[id].name : `Player ${id}`)),
                attackerId: Number(wc.attackerId),
                attackerName: atkPlayerObj ? atkPlayerObj.name : `Player ${wc.attackerId}`,
                targetId: wc.targetId,
                returnTurnIndex: matchState.activeTurnIndex
              };
              const firstDefId = allDefendersAfterAtk[0];
              const firstDefTurnIdx = turnOrder.indexOf(firstDefId);
              matchState.activeTurnIndex = firstDefTurnIdx >= 0 ? firstDefTurnIdx : matchState.activeTurnIndex;
              matchState.phase = 'move';
              matchState.selectedOriginId = null;
              // Hide war modal during the defender's mini-turn move phase
              wc.step = 'mini_turn_move';
              wc.miniMoveQueue = [...allDefendersAfterAtk];
              wc.miniMoveOriginId = null;
              wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(firstDefId));
              if (!matchState.reachableSnapshot) matchState.reachableSnapshot = {};
              matchState.reachableSnapshot[firstDefId] = computeTurnStartReachableMap(firstDefId);
              if (!matchState.moveUndoMap) matchState.moveUndoMap = {};
              matchState.moveUndoMap[firstDefId] = {};
              showToast(`Mini-turn started for ${matchState.players[firstDefId].name}! Move forces, then click "Choose Defenses".`);
            } else {
              // No defenders after attacker: proceed directly to selecting defending forces
              wc.step = 'select_defenders';
              const firstDef = wc.pendingDefenders[0];
              wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(Number(firstDef)));
              showToast('Attackers locked in! Defenders choose forces.');
            }
          }
          break;
        }
        case 'commit_defenders': {
          if (!matchState.warContext || (matchState.warContext.step !== 'simultaneous' && matchState.warContext.step !== 'select_defenders')) return;
          const wc = matchState.warContext;
          const targetT = matchState.territories[wc.targetId];
          const curDefId = action.defenderId || wc.defendingFaiths[wc.currentDefenderIdx];
          if (wc.pendingDefenders && !wc.pendingDefenders.includes(curDefId)) return;
          const mergedDef = {};
          const inCountry = targetT ? (targetT.worshippers[curDefId] || 0) : 0;
          if (inCountry > 0) mergedDef[wc.targetId] = inCountry;
          let adjDefUsed = 0;
          Object.entries(action.defCommits || {}).forEach(([tid, val]) => {
            if (tid === wc.targetId) return;
            const c = Math.max(0, Number(val) || 0);
            if (c > 0 && adjDefUsed < 4) {
              mergedDef[tid] = c;
              adjDefUsed++;
            } else {
              mergedDef[tid] = 0;
            }
          });
          wc.defCommitsByFaith[curDefId] = mergedDef;
          if (wc.defConfirmedByFaith) wc.defConfirmedByFaith[curDefId] = true;
          playEffect('confirmed');

          if (wc.pendingDefenders) {
            wc.pendingDefenders = wc.pendingDefenders.filter(id => id !== curDefId);
          }

          if (wc.step === 'simultaneous') {
            const totalAtk = Object.values(wc.commits || {}).reduce((s, n) => s + (Number(n) || 0), 0);
            if ((!wc.pendingDefenders || wc.pendingDefenders.length === 0) && wc.atkConfirmed && totalAtk > 0) {
              wc.step = 'animating';
              if (isBR && matchState.brTimer) matchState.brTimer.warLastTickAt = null;
              buildWarDuelSequence(wc);
              setTimeout(stepWarAnimation, isBR ? 60 : 120);
            } else {
              showToast('Defense confirmed!');
            }
          } else if (matchState.miniTurn && matchState.miniTurn.active) {
            // Delete the first (current) defender from miniTurn.defenders
            const mt = matchState.miniTurn;
            mt.defenders = (mt.defenders || []).filter(id => Number(id) !== Number(curDefId));
            mt.defenderNames = mt.defenders.map(id => (matchState.players[id] ? matchState.players[id].name : `Player ${id}`));
            const turnOrder = Array.isArray(matchState.turnOrder) ? matchState.turnOrder.map(Number) : [];

            if (mt.defenders.length > 0) {
              // Pass mini-turn to the next defender in the list
              const nextDefId = Number(mt.defenders[0]);
              const nextTurnIdx = turnOrder.indexOf(nextDefId);
              matchState.activeTurnIndex = nextTurnIdx >= 0 ? nextTurnIdx : matchState.activeTurnIndex;
              matchState.phase = 'move';
              matchState.selectedOriginId = null;
              wc.step = 'mini_turn_move';
              wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(nextDefId));
              if (!matchState.reachableSnapshot) matchState.reachableSnapshot = {};
              matchState.reachableSnapshot[nextDefId] = computeTurnStartReachableMap(nextDefId);
              if (!matchState.moveUndoMap) matchState.moveUndoMap = {};
              matchState.moveUndoMap[nextDefId] = {};
              showToast(`Mini-turn passed to ${matchState.players[nextDefId].name}!`);
            } else {
              // Last defender finished: return turn to attacker to confirm battle
              const atkTurnIdx = turnOrder.indexOf(Number(mt.attackerId));
              matchState.activeTurnIndex = atkTurnIdx >= 0 ? atkTurnIdx : mt.returnTurnIndex;
              matchState.phase = 'war';
              matchState.selectedOriginId = null;
              mt.active = false;
              wc.step = 'attacker_confirm_battle';
              showToast(`Turn returned to ${mt.attackerName}. Confirm to start battle!`);
            }
          } else {
            let nextIdx = -1;
            for (let i = wc.currentDefenderIdx + 1; i < wc.defendingFaiths.length; i++) {
              const fid = wc.defendingFaiths[i];
              if (fid > 0 && getEligibleAdjacentDefenderTerritories(wc.targetId, fid).length > 0) {
                nextIdx = i;
                break;
              }
            }
            if (nextIdx !== -1) {
              wc.currentDefenderIdx = nextIdx;
            } else {
              wc.step = 'animating';
              buildWarDuelSequence(wc);
              setTimeout(stepWarAnimation, 120);
            }
          }
          break;
        }
        case 'flee_war': {
          if (!matchState.warContext || (matchState.warContext.step !== 'simultaneous' && matchState.warContext.step !== 'select_defenders')) return;
          handleDefenderFleeInWar(action.defenderId || activeP.id);
          break;
        }
        case 'finish_war_transfer': {
          if (isBR && matchState.postWarWinnerContext) {
            applyPostWarTransfers(matchState.postWarWinnerContext, action.transfers || {}, action.winnerId || activeP.id);
            break;
          }
          if (!matchState.warContext || !matchState.warContext.postWarTransfer) return;
          const winnerId = action.winnerId || (appState.mode !== 'offline' ? appState.localPlayerId : matchState.warContext.attackerId);
          applyPostWarTransfers(matchState.warContext, action.transfers || {}, winnerId);
          break;
        }
        case 'cancel_war': {
          stopWarLoopSound();
          matchState.warContext = null;
          matchState.miniTurn = { active: false, defenders: [], defenderNames: [], attackerId: null, attackerName: null, targetId: null, returnTurnIndex: 0 };
          if (isBR && matchState.brTimer) {
            matchState.brTimer.lastTickAt = Date.now();
            matchState.brTimer.warLastTickAt = null;
          }
          resetWarModalBoxLayout();
          document.getElementById('war-modal').classList.add('hidden');
          break;
        }
        case 'buy_card': {
          if (!isBR && matchState.phase !== 'buy') return;
          if (isBR && matchState.warContext) return;
          buyCardForPlayer(activeP, action.buyType);
          break;
        }
        case 'select_card_to_play': {
          if (!isBR && matchState.phase !== 'play') return;
          if (isBR && matchState.warContext) return;
          const playedCount = isBR
            ? ((matchState.cardsPlayedByPlayer && matchState.cardsPlayedByPlayer[activeP.id]) || 0)
            : matchState.cardsPlayedThisTurn;
          if (playedCount >= 4) {
            if (!isBR || activeP.id === getControlledPlayerId()) {
              showToast('Maximum 4 cards can be played per turn.');
            }
            return;
          }
          const cardObj = activeP.cards.find(c => c.uid === action.uid);
          if (!cardObj) return;
          if (cardObj.cardId === 'dice_plus') {
            activeP.diceBonus += 1;
            activeP.cards = activeP.cards.filter(c => c.uid !== action.uid);
            if (isBR) {
              matchState.cardsPlayedByPlayer[activeP.id] = playedCount + 1;
            } else {
              matchState.cardsPlayedThisTurn++;
            }
            playEffect('confirmed');
            addMatchLog(`✨ ${activeP.name} played +1 War Dice (total bonus: +${activeP.diceBonus}).`);
            if (!isBR || activeP.id === getControlledPlayerId()) {
              showToast('+1 War Dice activated!');
            }
          } else if (!isBR) {
            matchState.pendingCard = { uid: cardObj.uid, cardId: cardObj.cardId };
          }
          break;
        }
        case 'cancel_pending_card': {
          if (!isBR) matchState.pendingCard = null;
          break;
        }
        case 'apply_card_target': {
          if (isBR && matchState.warContext) return;
          applyCardOnTerritory(activeP, action.uid, action.territoryId);
          break;
        }
        case 'skip_turn': {
          if (isBR) {
            if (matchState.warContext) return;
            const bt = matchState.brTimer;
            if (bt && !bt.finishedPlayers.includes(activeP.id)) {
              bt.finishedPlayers.push(activeP.id);
              addMatchLog(`✔ ${activeP.name} finished their actions for Round ${matchState.turn}.`);
            }
            const aliveIds = matchState.turnOrder.filter(id => matchState.players[id] && !matchState.players[id].eliminated);
            if (bt && aliveIds.every(id => bt.finishedPlayers.includes(id))) {
              endBattleRoyalRound();
            }
            break;
          }
          playEffect('click');
          addMatchLog(`⏭ ${activeP.name} skipped their turn.`);
          endCurrentPlayerTurn();
          break;
        }
        case 'forfeit': {
          const pid = action.targetPlayerId || activeP.id;
          const p = matchState.players[pid];
          if (p && !p.eliminated) {
            p.eliminated = true;
            Object.values(matchState.territories).forEach(t => {
              if (t.worshippers[pid]) delete t.worshippers[pid];
              t.temples = t.temples.filter(tid => tid !== pid);
              if (t.boats) t.boats = t.boats.filter(bid => bid !== pid);
            });
            addMatchLog(`🏳 ${p.name} forfeited the game!`);
            checkEliminationsAndVictory();
            if (!matchState.gameOver && !isBR && activeP.id === pid) {
              endCurrentPlayerTurn();
            } else if (!matchState.gameOver && matchState.warContext) {
              const wc = matchState.warContext;
              if (wc.step === 'select_attackers' && wc.attackerId === pid) {
                matchState.warContext = null;
                if (isBR && matchState.brTimer) {
                  matchState.brTimer.lastTickAt = Date.now();
                  matchState.brTimer.warLastTickAt = null;
                }
                resetWarModalBoxLayout();
                document.getElementById('war-modal').classList.add('hidden');
              } else if (wc.step === 'select_defenders' && Array.isArray(wc.pendingDefenders) && wc.pendingDefenders.includes(pid)) {
                wc.pendingDefenders = wc.pendingDefenders.filter(id => id !== pid);
                if (wc.pendingDefenders.length === 0) {
                  wc.step = 'animating';
                  if (isBR && matchState.brTimer) matchState.brTimer.warLastTickAt = null;
                  buildWarDuelSequence(wc);
                  setTimeout(stepWarAnimation, isBR ? 60 : 120);
                }
              } else if (wc.step === 'animating' && wc.duelStage === 'complete' && Array.isArray(wc.postWarWinners) && wc.postWarWinners.includes(pid)) {
                wc.postWarWinners = wc.postWarWinners.filter(id => id !== pid);
                if (wc.postWarWinners.length === 0) {
                  closeWarModalAndFinish();
                }
              }
            } else if (!matchState.gameOver && isBR) {
              if (matchState.postWarWinnerContext && Array.isArray(matchState.postWarWinnerContext.postWarWinners)) {
                matchState.postWarWinnerContext.postWarWinners = matchState.postWarWinnerContext.postWarWinners.filter(id => id !== pid);
                if (matchState.postWarWinnerContext.postWarWinners.length === 0) {
                  matchState.postWarWinnerContext = null;
                }
              }
              const bt = matchState.brTimer;
              const aliveIds = matchState.turnOrder.filter(id => matchState.players[id] && !matchState.players[id].eliminated);
              if (bt && aliveIds.every(id => bt.finishedPlayers.includes(id))) {
                endBattleRoyalRound();
              }
            }
          }
          break;
        }
      }
    }

    function advancePhase() {
      playEffect('click');
      const order = ['move', 'war', 'buy', 'play'];
      const idx = order.indexOf(matchState.phase);
      if (idx < order.length - 1) {
        matchState.phase = order[idx + 1];
        matchState.selectedOriginId = null;
        matchState.pendingCard = null;
      } else {
        endCurrentPlayerTurn();
      }
    }

    function endCurrentPlayerTurn() {
      if (!matchState || matchState.gameOver) return;
      matchState.selectedOriginId = null;
      matchState.pendingCard = null;
      matchState.warContext = null;
      document.getElementById('war-modal').classList.add('hidden');

      enforceZeroWorshipperTempleRemoval();
      checkEliminationsAndVictory();
      if (matchState.gameOver) return;

      advanceTerritoryQueueUpToNextPlayer(false);
    }

    // ==================== 2. WAR MECHANICS (D10, MAX 4 ADJ TERRITORIES, RIGHT-SIDE POPUP) ====================
    function getEligibleAttackerTerritories(targetId, attackerId) {
      return Object.values(matchState.territories)
        .filter(nt => {
          if (!nt || nt.id === targetId || (nt.holyTurns || 0) > 0) return false;
          const isAdj = (ADJACENCY[targetId] || []).includes(nt.id) || hasBoatSeaConnection(nt.id, targetId, attackerId);
          return isAdj && (nt.worshippers[attackerId] || 0) > 1;
        });
    }

    function getEligibleAdjacentDefenderTerritories(targetId, defenderId) {
      if (!defenderId || defenderId <= 0) return [];
      return (ADJACENCY[targetId] || [])
        .map(nid => matchState.territories[nid])
        .filter(nt => nt && (nt.holyTurns || 0) <= 0 && (nt.worshippers[defenderId] || 0) > 1);
    }

    function getEligibleDefenderTerritories(targetId, defenderId) {
      const list = [];
      const targetT = matchState.territories[targetId];
      if ((targetT.worshippers[defenderId] || 0) > 0) list.push(targetT);
      getEligibleAdjacentDefenderTerritories(targetId, defenderId).forEach(nt => list.push(nt));
      return list;
    }

    function getSelectedAdjacentTerritoriesCount(commitsMap, targetId) {
      if (!commitsMap) return 0;
      return Object.entries(commitsMap).filter(([tid, cnt]) => tid !== targetId && (Number(cnt) || 0) > 0).length;
    }

    function openWarDeclaration(targetId, defenderId, attackerIdOverride = null) {
      const attackerId = attackerIdOverride || (getActivePlayer() ? getActivePlayer().id : 1);
      const targetT = matchState.territories[targetId];
      if (!targetT) return;
      if (targetT.holyTurns > 0) {
        showToast(`${targetT.name} is a Holy Place for ${targetT.holyTurns} more turn(s) and cannot participate in war!`);
        return;
      }
      const inTargetCount = targetT.worshippers[attackerId] || 0;
      const atkTerrs = getEligibleAttackerTerritories(targetId, attackerId);
      if (inTargetCount <= 0 && atkTerrs.length === 0) {
        showToast('You need worshippers in the target land or at least 2 in an adjacent land to declare war.');
        return;
      }
      const defendingFaiths = Object.keys(targetT.worshippers)
        .map(Number)
        .filter(fid => fid !== attackerId && (targetT.worshippers[fid] || 0) > 0);
      if (defendingFaiths.length === 0) {
        showToast('No defending worshippers in this country.');
        return;
      }

      const isOffline = appState.mode === 'offline';
      const commits = {};
      if (inTargetCount > 0) {
        commits[targetId] = inTargetCount;
      }
      atkTerrs.forEach(at => {
        commits[at.id] = 0;
      });
      const defCommitsByFaith = {};
      defendingFaiths.forEach(fid => {
        const fCommits = {};
        const inCountry = targetT.worshippers[fid] || 0;
        if (inCountry > 0) fCommits[targetId] = inCountry;
        if (fid > 0) {
          getEligibleDefenderTerritories(targetId, fid).forEach(dt => {
            if (dt.id !== targetId) {
              fCommits[dt.id] = 0;
            }
          });
        }
        defCommitsByFaith[fid] = fCommits;
      });
      const humanDefenders = defendingFaiths.filter(fid => fid > 0);
      const defConfirmedByFaith = {};
      humanDefenders.forEach(fid => { defConfirmedByFaith[fid] = false; });

      matchState.warContext = {
        step: isOffline ? 'select_attackers' : 'simultaneous',
        targetId,
        attackerId,
        defenderId: defendingFaiths[0],
        defendingFaiths,
        pendingDefenders: [...humanDefenders],
        currentDefenderIdx: 0,
        commits,
        defCommitsByFaith,
        atkConfirmed: false,
        defConfirmedByFaith,
        postWarWinners: [],
        postWarTransfersByPlayer: {},
        duels: [],
        currentDuelIdx: 0,
        duelStage: 'ready',
        lastDuel: null,
        finalized: false
      };

      playEffect('warcall');
      if (!isOffline) {
        startOnlineWarDecisionTimer();
      }
    }

    function handleDefenderFleeInWar(fleeingPlayerId) {
      const wc = matchState.warContext;
      if (!wc || !matchState) return;
      const targetT = matchState.territories[wc.targetId];
      const fleeingP = matchState.players[fleeingPlayerId];
      if (!targetT || !fleeingP) return;

      const aliveInTarget = targetT.worshippers[fleeingPlayerId] || 0;
      if (aliveInTarget > 0) {
        removeWorshippersFromTerritory(targetT, fleeingPlayerId, aliveInTarget);
        let fledCount = 0;
        let lostCount = 0;
        for (let i = 0; i < aliveInTarget; i++) {
          const adjWithSpace = (ADJACENCY[targetT.id] || [])
            .map(nid => matchState.territories[nid])
            .filter(nt => nt && getTerritoryTotalWorshippers(nt) < 16);
          if (adjWithSpace.length > 0) {
            const dest = adjWithSpace[Math.floor(Math.random() * adjWithSpace.length)];
            addWorshippersToTerritory(dest, fleeingPlayerId, 1);
            fledCount++;
          } else {
            lostCount++;
          }
        }
        addMatchLog(`🏃 ${fleeingP.name} fled ${targetT.name} (${fledCount} retreated to neighbors${lostCount > 0 ? `, ${lostCount} scattered` : ''})!`);
      } else {
        playEffect('confirmed');
      addMatchLog(`🏃 ${fleeingP.name} fled the defense of ${targetT.name}!`);
      }

      if (Array.isArray(targetT.temples) && targetT.temples.includes(fleeingPlayerId)) {
        targetT.temples = targetT.temples.filter(tid => tid !== fleeingPlayerId);
      }

      wc.defendingFaiths = (wc.defendingFaiths || []).filter(fid => fid !== fleeingPlayerId);
      if (wc.defCommitsByFaith) delete wc.defCommitsByFaith[fleeingPlayerId];
      wc.pendingDefenders = (wc.pendingDefenders || []).filter(id => id !== fleeingPlayerId);

      const remainingTargetDefenders = (wc.defendingFaiths || []).filter(fid => (targetT.worshippers[fid] || 0) > 0);
      if (remainingTargetDefenders.length === 0) {
        targetT.temples = [wc.attackerId];
        applyPostWarCapacityReduction(targetT);
        const atkPlayer = matchState.players[wc.attackerId];
        addMatchLog(`⚔ ${atkPlayer ? atkPlayer.name : 'Attacker'} claims ${targetT.name} unopposed after defenders fled!`);

        const attackingOrigins = [...new Set(
          Object.entries(wc.commits || {})
            .filter(([oid, cnt]) => oid !== wc.targetId && (Number(cnt) || 0) > 0)
            .map(([oid]) => oid)
        )];
        const pMap = {};
        attackingOrigins.forEach(oid => { pMap[oid] = 0; });

        if (wc.attackerId > 0 && attackingOrigins.length > 0) {
          matchState.postWarWinnerContext = {
            targetId: wc.targetId,
            attackerId: wc.attackerId,
            postWarTransfer: true,
            postWarWinners: [wc.attackerId],
            postWarTransfers: Object.assign({}, pMap),
            postWarTransfersByPlayer: { [wc.attackerId]: Object.assign({}, pMap) }
          };
        }

        if (isBattleRoyal()) {
          if (getControlledPlayerId() === wc.attackerId) {
            localBrUi.phase = 'move';
            localBrUi.selectedOriginId = null;
            localBrUi.pendingCard = null;
          }
        } else {
          const actP = getActivePlayer();
          if (actP && actP.id === wc.attackerId) {
            matchState.phase = 'move';
            matchState.selectedOriginId = null;
            matchState.pendingCard = null;
          }
        }

        matchState.warContext = null;
        if (matchState.brTimer) {
          matchState.brTimer.remainingMs = (matchState.brTimer.remainingMs || 0) + 10000;
          matchState.brTimer.lastTickAt = Date.now();
          matchState.brTimer.warLastTickAt = null;
          addMatchLog(`⏱ +10s added to round timer after war!`);
        }
        resetWarModalBoxLayout();
        document.getElementById('war-modal').classList.add('hidden');
        checkEliminationsAndVictory();
        return;
      }

      if (!wc.pendingDefenders || wc.pendingDefenders.length === 0) {
        wc.step = 'animating';
        if (matchState.brTimer) matchState.brTimer.warLastTickAt = null;
        buildWarDuelSequence(wc);
        setTimeout(stepWarAnimation, 60);
      }
    }

    // ==================== WAR ARMY & INVOLVED_TERRITORY CLASSES ====================
    class involved_territory {
      constructor(territoryId, territoryName = '', worshippers = []) {
        this.territoryId = String(territoryId);
        this.territoryName = String(territoryName || territoryId);
        this.worshippers = Array.isArray(worshippers) ? worshippers : [];
      }
    }

    class army {
      constructor(side, ownerFaithId, targetTerritoryId, involvedTerritories = []) {
        this.side = side; // 'attack' | 'defense'
        this.ownerFaithId = Number(ownerFaithId);
        this.targetTerritoryId = String(targetTerritoryId);
        this.territories = Array.from({ length: 5 }, (_, idx) => {
          const src = involvedTerritories[idx];
          if (src instanceof involved_territory) return src;
          if (src) return new involved_territory(src.territoryId, src.territoryName, src.worshippers);
          return new involved_territory('', '', []);
        });
      }

      getAllUnits() {
        const out = [];
        this.territories.forEach((it, tIdx) => {
          if (!it || !it.territoryId || !Array.isArray(it.worshippers)) return;
          it.worshippers.forEach((u, uIdx) => {
            if (u && u.status !== 'dead') {
              out.push({ territoryIdx: tIdx, unitIdx: uIdx, unit: u, involved: it });
            }
          });
        });
        return out;
      }

      getInvolvedTerritoryIds() {
        return this.territories
          .map(it => it && it.territoryId)
          .filter(Boolean);
      }
    }

    function buildArmyFromCommits(side, ownerFaithId, targetId, commitsByTerr, defaultDefMeta = null) {
      const targetT = matchState.territories[targetId];
      const orderedIds = [targetId];
      Object.keys(commitsByTerr || {}).forEach(tid => {
        if (tid !== targetId && (Number(commitsByTerr[tid]) || 0) > 0 && orderedIds.length < 5) {
          orderedIds.push(tid);
        }
      });

      const involvedList = [];
      for (let i = 0; i < 5; i++) {
        const tid = orderedIds[i];
        if (!tid) {
          involvedList.push(new involved_territory('', '', []));
          continue;
        }
        const tObj = matchState.territories[tid];
        const count = Number((commitsByTerr && commitsByTerr[tid]) || 0);
        const list = hydrateTerritoryWorshippers(tObj);
        const faithUnits = list
          .filter(w => Number(w.faith) === Number(ownerFaithId))
          .sort((a, b) => (b.position || 0) - (a.position || 0));

        const units = [];
        for (let k = 0; k < count; k++) {
          const wObj = faithUnits[k];
          const isHoly = Boolean(wObj && wObj.isHolyWarrior);
          const fPlayer = ownerFaithId > 0 ? matchState.players[ownerFaithId] : null;
          units.push({
            uid: `${side === 'attack' ? 'a' : 'd'}_${ownerFaithId}_${tid}_${k}`,
            ownerId: Number(ownerFaithId),
            ownerName: fPlayer ? fPlayer.name : (defaultDefMeta ? defaultDefMeta.name : getFaithDisplayName(0, targetT)),
            colorHex: ownerFaithId === 0 ? '#e2e8f0' : (fPlayer ? fPlayer.color.hex : '#e2e8f0'),
            diceBonus: fPlayer ? (fPlayer.diceBonus || 0) : 0,
            originId: tid,
            originName: tObj ? tObj.name : tid,
            isHoly,
            status: 'alive'
          });
        }
        involvedList.push(new involved_territory(tid, tObj ? tObj.name : tid, units));
      }
      return new army(side, ownerFaithId, targetId, involvedList);
    }

    function buildWarDuelSequence(wc) {
      const targetT = matchState.territories[wc.targetId];
      const atkPlayer = matchState.players[wc.attackerId];
      if (!matchState.attacksByPlayer) matchState.attacksByPlayer = {};
      matchState.attacksByPlayer[wc.attackerId] = (matchState.attacksByPlayer[wc.attackerId] || 0) + 1;
      if (!isBattleRoyal()) {
        matchState.attacksThisTurn = (matchState.attacksThisTurn || 0) + 1;
      }

      const atkArmy = buildArmyFromCommits('attack', wc.attackerId, wc.targetId, wc.commits || {});
      const defArmies = [];
      const defUnits = [];

      Object.entries(wc.defCommitsByFaith || {}).forEach(([fidStr, fCommits]) => {
        const fid = Number(fidStr);
        const fPlayer = fid > 0 ? matchState.players[fid] : { id: 0, name: getFaithDisplayName(0, targetT), color: { hex: '#e2e8f0' }, diceBonus: 0 };
        const fArmy = buildArmyFromCommits('defense', fid, wc.targetId, fCommits || {}, fPlayer);
        defArmies.push(fArmy);
        fArmy.getAllUnits().forEach(entry => defUnits.push(entry.unit));
      });

      const atkUnits = atkArmy.getAllUnits().map(entry => entry.unit);
      wc.attackArmy = atkArmy;
      wc.defenseArmies = defArmies;

      const atkBonus = atkPlayer ? (atkPlayer.diceBonus || 0) : 0;
      let aPool = atkUnits.slice();
      let dPool = defUnits.slice();
      const duels = [];

      while (aPool.length > 0 && dPool.length > 0) {
        const aIdx = Math.floor(Math.random() * aPool.length);
        const dIdx = Math.floor(Math.random() * dPool.length);
        const aUnit = aPool[aIdx];
        const dUnit = dPool[dIdx];

        if (aUnit.isHoly && dUnit.isHoly) {
          aPool.splice(aIdx, 1);
          dPool.splice(dIdx, 1);
          duels.push({
            duelNum: duels.length + 1,
            atkUid: aUnit.uid,
            defUid: dUnit.uid,
            extraDeadAtkUids: [],
            extraDeadDefUids: [],
            bothDie: true,
            holyClash: true,
            atkOriginName: aUnit.originName,
            defOriginName: dUnit.originName,
            defOwnerName: dUnit.ownerName,
            aRoll: '★',
            dRoll: '★',
            attackerWins: false,
            note: 'Holy Warrior vs Holy Warrior: both die!'
          });
        } else if (aUnit.isHoly && !dUnit.isHoly) {
          // Attacking Holy Warrior: pick 2 more random defenders; if any is Holy Warrior, attacker + that Holy Warrior die (rest survive).
          // Otherwise all 3 selected defenders + attacking Holy Warrior die.
          aPool.splice(aIdx, 1);
          dPool.splice(dIdx, 1);
          const pickedDefs = [dUnit];
          for (let k = 0; k < 2 && dPool.length > 0; k++) {
            const rIdx = Math.floor(Math.random() * dPool.length);
            pickedDefs.push(dPool[rIdx]);
            dPool.splice(rIdx, 1);
          }
          const hitHoly = pickedDefs.find(u => u.isHoly);
          if (hitHoly) {
            // Return non-hit defenders back to pool so they survive
            pickedDefs.forEach(u => {
              if (u.uid !== hitHoly.uid) dPool.push(u);
            });
            duels.push({
              duelNum: duels.length + 1,
              atkUid: aUnit.uid,
              defUid: hitHoly.uid,
              extraDeadAtkUids: [],
              extraDeadDefUids: [],
              bothDie: true,
              holyClash: true,
              atkOriginName: aUnit.originName,
              defOriginName: hitHoly.originName,
              defOwnerName: hitHoly.ownerName,
              aRoll: '★',
              dRoll: '★',
              attackerWins: false,
              note: 'Holy Warrior counter-clash: attacker & defending Holy Warrior die!'
            });
          } else {
            const extraDeadDefUids = pickedDefs.slice(1).map(u => u.uid);
            duels.push({
              duelNum: duels.length + 1,
              atkUid: aUnit.uid,
              defUid: dUnit.uid,
              extraDeadAtkUids: [],
              extraDeadDefUids,
              bothDie: true,
              holyClash: true,
              atkOriginName: aUnit.originName,
              defOriginName: dUnit.originName,
              defOwnerName: dUnit.ownerName,
              aRoll: '★',
              dRoll: '–',
              attackerWins: true,
              note: `Attacking Holy Warrior kills ${pickedDefs.length} defender(s) & dies!`
            });
          }
        } else if (!aUnit.isHoly && dUnit.isHoly) {
          aPool.splice(aIdx, 1);
          dPool.splice(dIdx, 1);
          const extraDeadAtkUids = [];
          for (let k = 0; k < 2 && aPool.length > 0; k++) {
            const rIdx = Math.floor(Math.random() * aPool.length);
            extraDeadAtkUids.push(aPool[rIdx].uid);
            aPool.splice(rIdx, 1);
          }
          duels.push({
            duelNum: duels.length + 1,
            atkUid: aUnit.uid,
            defUid: dUnit.uid,
            extraDeadAtkUids,
            extraDeadDefUids: [],
            bothDie: true,
            holyClash: true,
            atkOriginName: aUnit.originName,
            defOriginName: dUnit.originName,
            defOwnerName: dUnit.ownerName,
            aRoll: '–',
            dRoll: '★',
            attackerWins: false,
            note: `Defending Holy Warrior kills ${1 + extraDeadAtkUids.length} attacker(s) & dies!`
          });
        } else {
          const aRoll = Math.floor(Math.random() * 10) + 1 + atkBonus;
          const dRoll = Math.floor(Math.random() * 10) + 1 + (dUnit.diceBonus || 0);
          const attackerWins = aRoll > dRoll;
          duels.push({
            duelNum: duels.length + 1,
            atkUid: aUnit.uid,
            defUid: dUnit.uid,
            extraDeadAtkUids: [],
            extraDeadDefUids: [],
            bothDie: false,
            holyClash: false,
            atkOriginName: aUnit.originName,
            defOriginName: dUnit.originName,
            defOwnerName: dUnit.ownerName,
            aRoll,
            dRoll,
            attackerWins
          });
          if (attackerWins) {
            dPool.splice(dIdx, 1);
          } else {
            aPool.splice(aIdx, 1);
          }
        }
      }

      wc.atkUnits = atkUnits;
      wc.defUnits = defUnits;
      wc.duels = duels;
      wc.currentDuelIdx = 0;
      wc.duelStage = duels.length > 0 ? 'to_center' : 'complete';
      wc.lastDuel = null;
      wc.finalized = false;
    }

    let warAnimTimer = null;

    function stepWarAnimation() {
      const wc = matchState && matchState.warContext;
      if (!wc || wc.step !== 'animating') {
        stopWarLoopSound();
        return;
      }
      startWarLoopSound();

      const speedMult = isBattleRoyal() ? 0.5 : 1.0;

      if (wc.currentDuelIdx >= wc.duels.length) {
        wc.duelStage = 'complete';
        stopWarLoopSound();
        finalizeWarOutcome(wc);
        if (isBattleRoyal()) {
          closeWarModalAndFinish(true);
          if (appState.mode === 'online-host') broadcastMatchState();
          return;
        }
        if (appState.mode === 'online-host') broadcastMatchState();
        renderWarModal();
        renderMatchScreen();
        return;
      }

      const d = wc.duels[wc.currentDuelIdx];
      const aObj = wc.atkUnits.find(u => u.uid === d.atkUid);
      const dObj = wc.defUnits.find(u => u.uid === d.defUid);

      if (wc.duelStage === 'to_center') {
        if (aObj) aObj.status = 'dueling';
        if (dObj) dObj.status = 'dueling';
        wc.lastDuel = { ...d, phaseText: '1v1 D10 clash...' };
        wc.duelStage = 'fighting';
        if (appState.mode === 'online-host') broadcastMatchState();
        renderWarModal();
        warAnimTimer = setTimeout(stepWarAnimation, Math.round(360 * speedMult));
      } else if (wc.duelStage === 'fighting') {
        wc.lastDuel = { ...d, phaseText: 'Rolling D10 (equal draw favours defense)...' };
        wc.duelStage = 'resolved';
        if (appState.mode === 'online-host') broadcastMatchState();
        renderWarModal();
        warAnimTimer = setTimeout(stepWarAnimation, Math.round(520 * speedMult));
      } else if (wc.duelStage === 'resolved') {
        if (d.bothDie || d.holyClash) {
          if (aObj) {
            aObj.status = 'dead';
            const at = matchState.territories[aObj.originId];
            if (at) killUnitInTerritory(at, aObj);
          }
          if (dObj) {
            dObj.status = 'dead';
            const dt = matchState.territories[dObj.originId];
            if (dt) killUnitInTerritory(dt, dObj);
          }
          (d.extraDeadAtkUids || []).forEach(uid => {
            const u = wc.atkUnits.find(x => x.uid === uid);
            if (u && u.status !== 'dead') {
              u.status = 'dead';
              const ut = matchState.territories[u.originId];
              if (ut) killUnitInTerritory(ut, u);
            }
          });
          (d.extraDeadDefUids || []).forEach(uid => {
            const u = wc.defUnits.find(x => x.uid === uid);
            if (u && u.status !== 'dead') {
              u.status = 'dead';
              const ut = matchState.territories[u.originId];
              if (ut) killUnitInTerritory(ut, u);
            }
          });
          playEffect('thunder');
          wc.lastDuel = { ...d, phaseText: d.note || 'Holy Warrior clash!' };
        } else if (d.attackerWins) {
          if (aObj) aObj.status = 'won';
          if (dObj) {
            dObj.status = 'dead';
            const dt = matchState.territories[dObj.originId];
            if (dt) killUnitInTerritory(dt, dObj);
          }
          wc.lastDuel = { ...d, phaseText: `Attacker wins (${d.aRoll} > ${d.dRoll})` };
        } else {
          if (dObj) dObj.status = 'won';
          if (aObj) {
            aObj.status = 'dead';
            const at = matchState.territories[aObj.originId];
            if (at) killUnitInTerritory(at, aObj);
          }
          wc.lastDuel = { ...d, phaseText: `Defender wins (${d.dRoll} ≥ ${d.aRoll})` };
        }
        wc.lastDuel = Object.assign({}, wc.lastDuel || d, {
          winnerSide: d.bothDie || d.holyClash ? 'both' : (d.attackerWins ? 'atk' : 'def'),
          holyVsHoly: Boolean(aObj && dObj && aObj.isHoly && dObj.isHoly),
          atkHolyClash: Boolean(aObj && aObj.isHoly && !(dObj && dObj.isHoly)),
          defHolyClash: Boolean(dObj && dObj.isHoly && !(aObj && aObj.isHoly)),
          extraDefCount: (d.extraDeadDefUids || []).length,
          extraAtkCount: (d.extraDeadAtkUids || []).length
        });
        wc.duelStage = 'winner_swords';
        if (appState.mode === 'online-host') broadcastMatchState();
        renderWarModal();
        warAnimTimer = setTimeout(() => {
          wc.currentDuelIdx += 1;
          wc.duelStage = wc.currentDuelIdx < wc.duels.length ? 'to_center' : 'complete';
          if (appState.mode === 'online-host') broadcastMatchState();
          renderWarModal();
          if (wc.duelStage === 'complete') {
            stopWarLoopSound();
            finalizeWarOutcome(wc);
            if (isBattleRoyal()) {
              closeWarModalAndFinish(true);
              if (appState.mode === 'online-host') broadcastMatchState();
              return;
            }
            // Keep war modal open in classic online & offline modes so players can see Casualties by Faith.
            if (appState.mode === 'online-host') broadcastMatchState();
            renderWarModal();
            renderMatchScreen();
          } else {
            warAnimTimer = setTimeout(stepWarAnimation, Math.round(260 * speedMult));
          }
        }, 300);
      }
    }

    function resolveEndOfRoundOverflow() {
      if (!matchState) return { movedCount: 0, vanishedCount: 0, events: [] };
      let movedCount = 0;
      let vanishedCount = 0;
      const events = [];

      const faithLabel = (fid, terr = null) => getFaithDisplayName(fid, terr);

      Object.values(matchState.territories).forEach(t => {
        ensureTerritorySlotArrays(t);
        if (t.overflow6.length === 0) return;

        const list = hydrateTerritoryWorshippers(t);
        const keptList = [];
        const extras = [];
        list.forEach(w => {
          if (w.position > 10 && w.isHolyWarrior) {
            keptList.push(w);
          } else if (w.position > 10) {
            extras.push(w.faith);
          } else {
            keptList.push(w);
          }
        });
        t.worshippersList = keptList;
        compactAndSyncTerritory(t);

        extras.forEach(fid => {
          const adjWithSpace = (ADJACENCY[t.id] || [])
            .map(nid => matchState.territories[nid])
            .filter(nt => {
              ensureTerritorySlotArrays(nt);
              return nt.slots10.length < 10;
            });

          if (adjWithSpace.length > 0) {
            const dest = adjWithSpace[Math.floor(Math.random() * adjWithSpace.length)];
            addWorshippersToTerritory(dest, fid, 1);
            movedCount++;
            events.push({
              type: 'moved',
              faith: faithLabel(fid, t),
              colorHex: fid === 0 ? '#ffffff' : ((matchState.players[fid] && matchState.players[fid].color.hex) || '#facc15'),
              from: t.name,
              to: dest.name
            });
          } else {
            vanishedCount++;
            events.push({
              type: 'eliminated',
              faith: faithLabel(fid, t),
              colorHex: fid === 0 ? '#ffffff' : ((matchState.players[fid] && matchState.players[fid].color.hex) || '#facc15'),
              from: t.name
            });
          }
        });
      });

      if (movedCount > 0 || vanishedCount > 0) {
        addMatchLog(`👥 End of round overflow (>10): ${movedCount} moved to adjacent lands, ${vanishedCount} disappeared.`);
      }
      return { movedCount, vanishedCount, events };
    }

    function closeEndOfRoundOverflowPopup() {
      dismissLocalInfoModal();
    }

    function openEndOfRoundOverflowPopup(roundNum, overflowSummary) {
      if (!matchState) return;
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'round_overflow',
        roundNum,
        overflowSummary
      };
      lastSeenModalSeq = `${nextSeq}:${matchState.modalState.type}:${matchState.modalState.targetPlayerId || ''}:${matchState.modalState.roundNum || ''}`;
      if (appState.mode === 'online-host') broadcastMatchState();
      renderEndOfRoundOverflowPopupDOM(roundNum, overflowSummary);
    }

    function renderEndOfRoundOverflowPopupDOM(roundNum, overflowSummary) {
      playEffect('confirmed');
      clearMapFxAndOverlays();
      const dim = document.getElementById('match-map-dim');
      const ov = document.getElementById('right-panel-overlay');
      const box = document.getElementById('right-panel-overlay-box');
      if (!ov || !box || !matchState) return;

      const summary = overflowSummary || { movedCount: 0, vanishedCount: 0, events: [] };
      if (dim) dim.classList.remove('hidden');
      ov.classList.remove('hidden');
      showOverflowMigrationOnMap(summary);

      const detailRows = summary.events.length > 0
        ? summary.events.map(ev => ev.type === 'moved'
            ? `<div class="px-2.5 py-1.5 rounded-lg bg-emerald-950/50 border border-emerald-500/40 text-xs text-emerald-200 text-left">↗ <b>${escapeHtml(ev.faith)}</b>: <b>${escapeHtml(ev.from)}</b> → <b>${escapeHtml(ev.to)}</b></div>`
            : `<div class="px-2.5 py-1.5 rounded-lg bg-red-950/50 border border-red-500/40 text-xs text-red-200 text-left">💀 <b>${escapeHtml(ev.faith)}</b> in <b>${escapeHtml(ev.from)}</b> perished</div>`
          ).join('')
        : `<div class="px-3 py-2 rounded-lg bg-slate-900/80 border border-slate-700 text-xs text-slate-300">No excess worshippers.</div>`;

      box.innerHTML = `
        <div class="space-y-2 flex-1 min-h-0 flex flex-col">
          <h3 class="font-mythic text-base font-black text-amber-300 text-center">ROUND ${roundNum} — EXCESS POP</h3>
          <div class="text-xs font-bold text-slate-200 text-center">Migrated: ${summary.movedCount} • Perished: ${summary.vanishedCount} • <span id="ov-autoclose-sec">5s</span></div>
          <div class="space-y-1.5 flex-1 overflow-y-auto bg-slate-950/90 p-2.5 rounded-xl border border-slate-800">${detailRows}</div>
        </div>
        <button onclick="closeEndOfRoundOverflowPopup()" class="w-full py-2 mt-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-xs uppercase tracking-wider cursor-pointer shrink-0">
          Continue
        </button>
      `;

      let rem = 5;
      rightPanelCountdownInt = setInterval(() => {
        rem -= 1;
        const el = document.getElementById('ov-autoclose-sec');
        if (!el || rem <= 0) {
          clearInterval(rightPanelCountdownInt);
          rightPanelCountdownInt = null;
          return;
        }
        el.textContent = `${rem}s`;
      }, 1000);
      rightPanelAutoTimer = setTimeout(() => {
        closeEndOfRoundOverflowPopup();
      }, 5000);
    }

    let warResultAutoCloseTimer = null;

    function clearWarResultAutoClose() {
      if (warResultAutoCloseTimer) {
        clearTimeout(warResultAutoCloseTimer);
        warResultAutoCloseTimer = null;
      }
    }

    function showWarResultPopup(wc) {
      if (!wc || !matchState) return;
      const modal = document.getElementById('endgame-modal');
      const box = document.getElementById('endgame-modal-box');
      if (!modal || !box) return;

      clearWarResultAutoClose();

      const targetT = matchState.territories[wc.targetId];
      const atkP = matchState.players[wc.attackerId];
      const atkTotal = (wc.atkUnits || []).length;
      const defTotal = (wc.defUnits || []).length;
      const atkDead = (wc.atkUnits || []).filter(u => u.status === 'dead').length;
      const defDead = (wc.defUnits || []).filter(u => u.status === 'dead').length;
      const atkSurvived = Math.max(0, atkTotal - atkDead);
      const defSurvived = Math.max(0, defTotal - defDead);
      const attackerWon = atkSurvived > 0;

      const defenderNames = (wc.defendingFaiths || []).map(fid =>
        fid === 0 ? getFaithDisplayName(0, targetT) : (matchState.players[fid] ? matchState.players[fid].name : 'Defender')
      );

      let winnersText = '';
      if (attackerWon) {
        winnersText = atkP ? `${atkP.name} (Attackers)` : 'Attackers';
      } else {
        const winDefs = (wc.defendingFaiths || []).filter(fid =>
          fid === 0 ? ((targetT && targetT.worshippers[0]) || 0) > 0 : ((targetT && targetT.worshippers[fid]) || 0) > 0 || (wc.defUnits || []).some(u => u.ownerId === fid && u.status !== 'dead')
        );
        winnersText = winDefs.length > 0
          ? winDefs.map(fid => fid === 0 ? getFaithDisplayName(0, targetT) : (matchState.players[fid] ? matchState.players[fid].name : 'Defender')).join(', ') + ' (Defenders)'
          : (defenderNames.join(', ') || 'Defenders');
      }

      modal.classList.remove('hidden');
      box.innerHTML = `
        <div class="space-y-3">
          <div class="flex items-center justify-between border-b border-slate-800 pb-2">
            <h3 class="font-mythic text-lg font-black text-amber-300">⚔ WAR RESULT — ${escapeHtml((targetT && targetT.name || 'TERRITORY').toUpperCase())}</h3>
            <span id="war-result-autoclose-badge" class="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-400/50 text-[11px] font-bold text-amber-200">Auto-close in 5s</span>
          </div>
          <div class="p-2.5 rounded-xl bg-amber-950/35 border border-amber-400/50">
            <div class="text-[10px] uppercase tracking-wider font-bold text-amber-300">Winners</div>
            <div class="font-classical text-sm font-black text-white mt-0.5">${escapeHtml(winnersText)}</div>
          </div>
          <div class="grid grid-cols-2 gap-2.5 text-left">
            <div class="p-2.5 rounded-xl bg-red-950/35 border border-red-500/40">
              <div class="text-[10px] uppercase font-black text-red-300">Attackers (${escapeHtml(atkP ? atkP.name : 'Attacker')})</div>
              <div class="text-xs font-bold text-white mt-1">Casualties: <span class="text-red-400 font-black">${atkDead}</span> / ${atkTotal}</div>
              <div class="text-[11px] text-slate-300">Survivors: ${atkSurvived}</div>
            </div>
            <div class="p-2.5 rounded-xl bg-sky-950/35 border border-sky-500/40">
              <div class="text-[10px] uppercase font-black text-sky-300">Defenders (${escapeHtml(defenderNames.join(', ') || 'Defenders')})</div>
              <div class="text-xs font-bold text-white mt-1">Casualties: <span class="text-red-400 font-black">${defDead}</span> / ${defTotal}</div>
              <div class="text-[11px] text-slate-300">Survivors: ${defSurvived}</div>
            </div>
          </div>
          <button onclick="dismissWarResultPopup()" class="px-5 py-1.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider cursor-pointer">
            Close Now
          </button>
        </div>
      `;

      let rem = 5;
      const badge = document.getElementById('war-result-autoclose-badge');
      const interval = setInterval(() => {
        rem -= 1;
        const b = document.getElementById('war-result-autoclose-badge');
        if (!b || rem <= 0) {
          clearInterval(interval);
          return;
        }
        b.textContent = `Auto-close in ${rem}s`;
      }, 1000);

      warResultAutoCloseTimer = setTimeout(() => {
        clearInterval(interval);
        dismissWarResultPopup();
      }, 5000);
    }

    function dismissWarResultPopup() {
      clearWarResultAutoClose();
      const modal = document.getElementById('endgame-modal');
      if (modal && !(matchState && matchState.gameOver)) {
        modal.classList.add('hidden');
      }
    }

    function applyPostWarCapacityReduction(terr) {
      if (!terr) return;
      const prevFood = Number(terr.food) || 0;
      const prevMetal = Number(terr.metal) || 0;
      terr.food = Math.max(3, prevFood - 1);
      terr.metal = Math.max(2, prevMetal - 1);
      if (terr.food !== prevFood || terr.metal !== prevMetal) {
        addMatchLog(`📉 Post-war devastation in ${terr.name}: capacity is now ${terr.food}F / ${terr.metal}M (min 3F / 2M).`);
      }
    }

    function finalizeWarOutcome(wc) {
      if (!wc || wc.finalized) return;
      wc.finalized = true;

      const targetT = matchState.territories[wc.targetId];
      const atkPlayer = matchState.players[wc.attackerId];

      // Dead units were already removed from their territories during stepWarAnimation.
      // Remove any remaining dead units defensively and re-compact/sync all involved territories.
      const deadAtkByTerr = {};
      (wc.atkUnits || []).forEach(u => {
        if (u.status === 'dead') {
          if (!deadAtkByTerr[u.originId]) deadAtkByTerr[u.originId] = [];
          deadAtkByTerr[u.originId].push(u);
        }
      });
      const deadDefByKey = {};
      (wc.defUnits || []).forEach(u => {
        if (u.status === 'dead') {
          const key = `${u.ownerId}|${u.originId}`;
          if (!deadDefByKey[key]) deadDefByKey[key] = { fid: u.ownerId, tid: u.originId, count: 0 };
          deadDefByKey[key].count += 1;
        }
      });
      // Reconcile territory counts to match alive war units only if a duel was skipped/fast-forwarded
      const involvedSet = new Set([wc.targetId]);
      Object.keys(wc.commits || {}).forEach(tid => involvedSet.add(tid));
      Object.values(wc.defCommitsByFaith || {}).forEach(fMap => Object.keys(fMap || {}).forEach(tid => involvedSet.add(tid)));
      involvedSet.forEach(tid => {
        const t = matchState.territories[tid];
        if (!t) return;
        const list = hydrateTerritoryWorshippers(t);
        const committedAtk = Number((wc.commits && wc.commits[tid]) || 0);
        const deadAtk = (deadAtkByTerr[tid] || []).length;
        if (committedAtk > 0 && deadAtk > 0) {
          let rem = Math.min(deadAtk, list.filter(w => Number(w.faith) === Number(wc.attackerId)).length);
          for (let i = list.length - 1; i >= 0 && rem > 0; i--) {
            if (Number(list[i].faith) === Number(wc.attackerId)) {
              // Only remove if already removed count was lower than expected
              rem--;
            }
          }
        }
        rearrangeTerritoryLowestToHighest(t);
      });

      const aliveAtk = wc.atkUnits.filter(u => u.status !== 'dead');
      const aliveDef = wc.defUnits.filter(u => u.status !== 'dead');

      applyPostWarCapacityReduction(targetT);

      wc.postWarTransfer = false;
      wc.postWarWinners = [];
      wc.postWarTransfers = {};
      wc.postWarTransfersByPlayer = {};

      if (aliveAtk.length > 0) {
        // Ensure at least 1 surviving attacker worshipper is present in the attacked territory
        const atkInTarget = targetT.worshippers[wc.attackerId] || 0;
        if (atkInTarget <= 0 && getTerritoryTotalWorshippers(targetT) < 16) {
          const donorUnit = aliveAtk.find(u => u.originId !== wc.targetId && (matchState.territories[u.originId]?.worshippers[wc.attackerId] || 0) > 1);
          if (donorUnit) {
            const donorT = matchState.territories[donorUnit.originId];
            removeWorshippersFromTerritory(donorT, wc.attackerId, 1);
            addWorshippersToTerritory(targetT, wc.attackerId, 1);
          } else {
            addWorshippersToTerritory(targetT, wc.attackerId, 1);
          }
        }

        // Remove any remaining defenders from the conquered territory
        Object.keys(targetT.worshippers || {}).map(Number).forEach(fid => {
          if (fid !== wc.attackerId && (targetT.worshippers[fid] || 0) > 0) {
            removeWorshippersFromTerritory(targetT, fid, targetT.worshippers[fid]);
          }
        });

        // Automatically place an attacker temple in the attacked territory if they don't already have one
        if (!Array.isArray(targetT.temples)) targetT.temples = [];
        if (!targetT.temples.includes(wc.attackerId)) {
          if (targetT.temples.length < 2) {
            targetT.temples.push(wc.attackerId);
          } else {
            targetT.temples[0] = wc.attackerId;
          }
        }

        addMatchLog(`⚔ ${atkPlayer.name} won the war in ${targetT.name} (${aliveAtk.length} survivors)!`);
        showToast(`${atkPlayer.name} won the war in ${targetT.name}!`);
      } else {
        addMatchLog(`🛡 Defenders held ${targetT.name} (${aliveDef.length} defenders survived)!`);
        showToast(`Defenders held ${targetT.name}!`);
      }

      // Remove temples of any faith with 0 worshippers in all involved territories
      const involvedTerrIds = new Set([wc.targetId]);
      if (wc.attackArmy && Array.isArray(wc.attackArmy.territories)) {
        wc.attackArmy.territories.forEach(it => { if (it && it.territoryId) involvedTerrIds.add(it.territoryId); });
      }
      if (Array.isArray(wc.defenseArmies)) {
        wc.defenseArmies.forEach(arm => {
          if (arm && Array.isArray(arm.territories)) {
            arm.territories.forEach(it => { if (it && it.territoryId) involvedTerrIds.add(it.territoryId); });
          }
        });
      }
      involvedTerrIds.forEach(tid => {
        const itT = matchState.territories[tid];
        if (!itT || !Array.isArray(itT.temples)) return;
        ensureTerritorySlotArrays(itT);
        itT.temples = itT.temples.filter(fid => (itT.worshippers[fid] || 0) > 0);
        if (tid === wc.targetId && aliveAtk.length > 0 && !itT.temples.includes(wc.attackerId)) {
          if (itT.temples.length < 2) {
            itT.temples.push(wc.attackerId);
          } else {
            itT.temples[0] = wc.attackerId;
          }
        }
      });

      const humanDefendersToAck = [...new Set((wc.defendingFaiths || []).filter(fid => fid > 0 && matchState.players[fid] && !matchState.players[fid].eliminated))];
      wc.defenderAckRequired = humanDefendersToAck;
      wc.defenderAckDone = [];
      wc.attackerReturnedToMove = false;
      matchState.postWarWinnerContext = null;

      checkEliminationsAndVictory();
    }

    function applyPostWarTransfers(wc, transfers, playerId) {
      if (!wc) return;
      const targetT = matchState.territories[wc.targetId];
      const moverId = playerId || wc.attackerId;
      const moverPlayer = matchState.players[moverId];
      let totalMoved = 0;

      Object.entries(transfers).forEach(([oid, rawCount]) => {
        if (oid === wc.targetId) return;
        const ot = matchState.territories[oid];
        if (!ot) return;
        const maxMovable = Math.max(0, (ot.worshippers[moverId] || 0) - 1);
        const spaceInTarget = Math.max(0, 16 - getTerritoryTotalWorshippers(targetT));
        const toMove = Math.min(Number(rawCount) || 0, maxMovable, spaceInTarget);
        if (toMove > 0) {
          removeWorshippersFromTerritory(ot, moverId, toMove);
          addWorshippersToTerritory(targetT, moverId, toMove);
          totalMoved += toMove;
        }
      });

      playEffect('confirmed');
      if (totalMoved > 0 && moverPlayer && targetT) {
        addMatchLog(`➡ ${moverPlayer.name} passed ${totalMoved} worshipper(s) into ${targetT.name}.`);
      }

      if (isBattleRoyal() && matchState.postWarWinnerContext) {
        const pwc = matchState.postWarWinnerContext;
        pwc.postWarWinners = (pwc.postWarWinners || []).filter(id => id !== moverId);
        if (pwc.postWarWinners.length === 0) {
          matchState.postWarWinnerContext = null;
        }
        renderMatchScreen();
        return;
      }

      if (appState.mode !== 'offline' && Array.isArray(wc.postWarWinners)) {
        wc.postWarWinners = wc.postWarWinners.filter(id => id !== moverId);
        if (wc.postWarWinners.length > 0) {
          renderWarModal();
          renderMatchScreen();
          return;
        }
      }

      closeWarModalAndFinish();
    }

    function returnWarWinnerToMovePhase(wc) {
      if (!matchState || !wc) return;
      if (isBattleRoyal()) {
        const myId = getControlledPlayerId();
        if (wc.attackerId === myId) {
          const atkCnt = (matchState.attacksByPlayer && matchState.attacksByPlayer[myId]) || 0;
          localBrUi.phase = atkCnt >= 2 ? 'war' : 'move';
          localBrUi.selectedOriginId = null;
          localBrUi.pendingCard = null;
        }
      } else {
        const atkIdx = Array.isArray(matchState.turnOrder)
          ? matchState.turnOrder.findIndex(pid => Number(pid) === Number(wc.attackerId))
          : -1;
        if (atkIdx !== -1) {
          matchState.activeTurnIndex = atkIdx;
        }
        matchState.phase = 'move';
        matchState.selectedOriginId = null;
        matchState.pendingCard = null;
      }
    }

    function closeWarModalAndFinish(skipPopup = false) {
      stopWarLoopSound();
      if (warAnimTimer) {
        clearTimeout(warAnimTimer);
        warAnimTimer = null;
      }
      const prevWc = matchState ? matchState.warContext : null;
      if (matchState && prevWc && !prevWc.finalized) {
        finalizeWarOutcome(prevWc);

      }
      if (matchState) {
        if (prevWc) {
          returnWarWinnerToMovePhase(prevWc);
        }
        matchState.warContext = null;
        if (isBattleRoyal() && matchState.brTimer) {
          matchState.brTimer.remainingMs = (matchState.brTimer.remainingMs || 0) + 10000;
          matchState.brTimer.lastTickAt = Date.now();
          matchState.brTimer.warLastTickAt = null;
          addMatchLog(`⏱ +10s added to round timer after war!`);
        }
      }
      resetWarModalBoxLayout();
      const modal = document.getElementById('war-modal');
      if (modal) modal.classList.add('hidden');
      renderMatchScreen();
    }

    function acknowledgeWarEnd(defenderId) {
      if (!matchState || !matchState.warContext) return;
      const wc = matchState.warContext;
      if (!Array.isArray(wc.defenderAckDone)) wc.defenderAckDone = [];
      if (!wc.defenderAckDone.includes(defenderId)) {
        playEffect('confirmed');
        wc.defenderAckDone.push(defenderId);
      }
      const reqDefs = wc.defenderAckRequired || [];
      const allAcked = reqDefs.every(id => wc.defenderAckDone.includes(id));
      if (allAcked && appState.mode === 'online-host') {
        closeWarModalAndFinish(true);
        broadcastMatchState();
        renderMatchScreen();
        return;
      }
      if (appState.mode === 'online-client') {
        broadcastNetworkMsg({ type: 'WAR_ACK', playerId: defenderId });
      }
      renderWarModal();
      renderMatchScreen();
    }

    // ==================== 3. BUY CARDS & 4. PLAY CARDS ====================
    function buyCardForActivePlayer(buyType) {
      const activeP = getActivePlayer();
      if (!activeP) return;
      buyCardForPlayer(activeP, buyType);
    }

        function getInflationCostIncrease() {
      if (!matchState) return 0;
      return matchState.inflationLevel || 0;
    }

    function getCardCost(buyType) {
      const baseCosts = {
        build_temple: 2,
        boat: 4,
        country_dev: 1,
        tech_dev: 2,
        plague: 5,
        dice_plus: 7,
        holy_warriors: 8,
        random_card: 3
      };
      if (!(buyType in baseCosts)) return null;
      return baseCosts[buyType] + getInflationCostIncrease();
    }

    function checkAndApplyInflation(completedRoundNum) {
      if (!matchState) return null;
      // After round 4 -> +1, round 6 -> +1, round 8 -> +1, ... (every 2 rounds starting at 4)
      if (completedRoundNum >= 4 && (completedRoundNum - 4) % 2 === 0) {
        matchState.inflationLevel = (matchState.inflationLevel || 0) + 1;
        addMatchLog(`📈 Inflation! After round ${completedRoundNum}, all card costs increased by +1 (total +${matchState.inflationLevel}).`);
        return {
          roundNum: completedRoundNum,
          inflationLevel: matchState.inflationLevel
        };
      }
      return null;
    }

    function applyEndOfRoundNaturalDisaster(completedRoundNum) {
      if (!matchState) return null;
      const allTerrs = Object.values(matchState.territories);
      if (allTerrs.length === 0) return null;
      const target = allTerrs[Math.floor(Math.random() * allTerrs.length)];
      ensureTerritorySlotArrays(target);

      const disasters = [
        { id: 'earthquake', name: 'Earthquake', icon: '🌋', desc: 'Shook the land' },
        { id: 'flood', name: 'Great Flood', icon: '🌊', desc: 'Swept the valleys' },
        { id: 'locusts', name: 'Locust Swarm', icon: '🦗', desc: 'Devoured the crops' },
        { id: 'tempest', name: 'Fierce Tempest', icon: '🌪', desc: 'Struck the sanctuaries' },
        { id: 'wildfire', name: 'Wildfire', icon: '🔥', desc: 'Burned the fields' }
      ];
      const d = disasters[Math.floor(Math.random() * disasters.length)];
      const totalBefore = getTerritoryTotalWorshippers(target);
      let losses = 0;

      // Lose up to 2 random worshippers (or 1 if <= 2), keeping at least 1 if possible only? Natural disaster kills half or 2 randomly
      const killTarget = totalBefore > 1 ? Math.min(2, Math.max(1, Math.floor(totalBefore / 3))) : 0;
      for (let i = 0; i < killTarget; i++) {
        const presentFaiths = Object.keys(target.worshippers).map(Number).filter(fid => (target.worshippers[fid] || 0) > 0);
        if (presentFaiths.length === 0) break;
        const victimFid = presentFaiths[Math.floor(Math.random() * presentFaiths.length)];
        losses += removeWorshippersFromTerritory(target, victimFid, 1);
      }

      // Chance to also apply a 1-turn drought (0 growth)
      target.droughtTurns = Math.max(target.droughtTurns || 0, 1);
      enforceZeroWorshipperTempleRemoval();

      const msg = losses > 0
        ? `${d.name} hit ${target.name}: -${losses} worshipper(s) & 1-turn crop failure.`
        : `${d.name} hit ${target.name}: 1-turn crop failure.`;
      addMatchLog(`${d.icon} Natural Disaster! ${msg}`);
      return {
        roundNum: completedRoundNum,
        disasterName: d.name,
        icon: d.icon,
        territoryName: target.name,
        losses,
        detail: msg
      };
    }

    function buyCardForPlayer(playerObj, buyType) {
      if (!playerObj) return;
      const isBR = isBattleRoyal();

      if ((playerObj.cards || []).length >= 4) {
        if (!isBR || playerObj.id === getControlledPlayerId()) {
          playEffect('impossible');
          showToast('Maximum 4 unplayed cards can be held in your hand!');
        }
        return;
      }

      const cost = getCardCost(buyType);
      if (!cost || playerObj.metal < cost) {
        if (!isBR || playerObj.id === getControlledPlayerId()) {
          playEffect('impossible');
          showToast('Not enough stored metal!');
        }
        return;
      }

      playerObj.metal -= cost;
      playEffect('select');
      const uid = 'card_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6);

      if (buyType === 'random_card') {
        const pick = pickWeightedRandomCard();
        playerObj.cards.push({ uid, cardId: pick.id, name: pick.name, desc: pick.desc });
        addMatchLog(`🎴 ${playerObj.name} purchased a mystery card (3 metal).`);
        const isLocalBuyer = appState.mode === 'offline' ? true : (playerObj.id === appState.localPlayerId);
        if (isLocalBuyer) {
          showToast(`Drew Random Card: ${pick.name}!`);
        }
      } else {
        const catalog = {
          build_temple: { name: 'Temple', desc: 'Place in a territory where you have worshippers and <2 temples.' },
          boat: { name: 'Boat', desc: 'Deploy on a sea country: treats all other countries in its sea as adjacent to move & attack.' },
          country_dev: { name: 'Food Increase', desc: 'Select a territory: +1 permanent yellow Food capacity (max 8 food+metal).' },
          tech_dev: { name: 'Mining Increase', desc: 'Select a territory: +1 permanent black Metal capacity (max 8 food+metal).' },
          plague: { name: 'Plague', desc: 'Played on a country: halves the population.' },
          dice_plus: { name: '+1 War Dice', desc: '+1 to all dice rolls in war (permanent, stackable).' },
          holy_warriors: { name: 'Holy Warriors', desc: 'Select a territory: all your worshippers there transform into Holy Warriors (★). Cannot convert or migrate/die from excess.' }
        };
        const item = catalog[buyType];
        playerObj.cards.push({ uid, cardId: buyType, name: item.name, desc: item.desc });
        addMatchLog(`📜 ${playerObj.name} purchased ${item.name} (${cost} metal).`);
        if (!isBR || playerObj.id === getControlledPlayerId()) {
          showToast(`Bought ${item.name}!`);
        }
      }
    }

    function applyPendingCardOnTerritory(territoryId) {
      const activeP = getActivePlayer();
      const pending = matchState.pendingCard;
      if (!activeP || !pending) return;
      applyCardOnTerritory(activeP, pending.uid, territoryId);
    }

    function applyCardOnTerritory(playerObj, cardUid, territoryId) {
      const isBR = isBattleRoyal();
      const t = matchState.territories[territoryId];
      if (!playerObj || !t) return;

      const playedCount = isBR
        ? ((matchState.cardsPlayedByPlayer && matchState.cardsPlayedByPlayer[playerObj.id]) || 0)
        : matchState.cardsPlayedThisTurn;
      if (playedCount >= 4) {
        if (!isBR || playerObj.id === getControlledPlayerId()) {
          showToast('Maximum 4 cards can be played per turn.');
        }
        return;
      }

      const cardObj = cardUid
        ? playerObj.cards.find(c => c.uid === cardUid)
        : (matchState.pendingCard ? playerObj.cards.find(c => c.uid === matchState.pendingCard.uid) : null);
      if (!cardObj) return;

      const cid = cardObj.cardId;
      let success = false;
      const notify = (msg) => {
        if (!isBR || playerObj.id === getControlledPlayerId()) showToast(msg);
      };

      if (cid === 'build_temple') {
        if ((t.worshippers[playerObj.id] || 0) <= 0) {
          notify('You must have worshippers in that territory.');
          return;
        }
        if (t.temples.length >= 2) {
          notify('Both temple slots are already built here.');
          return;
        }
        t.temples.push(playerObj.id);
        addMatchLog(`🏛 ${playerObj.name} built a temple in ${t.name}!`);
        success = true;
      } else if (cid === 'boat') {
        if (!isSeaTerritory(t.id)) {
          notify('Boats can only be deployed on countries adjacent to the Mediterranean or Atlantic sea.');
          return;
        }
        if (!t.boats) t.boats = [];
        if (t.boats.includes(playerObj.id)) {
          notify('You already have a boat deployed on this country.');
          return;
        }
        t.boats.push(playerObj.id);
        addMatchLog(`⛵ ${playerObj.name} deployed a Boat on ${t.name}!`);
        notify(`Boat deployed on ${t.name}!`);
        success = true;
      } else if (cid === 'colonization') {
        if ((t.worshippers[playerObj.id] || 0) < 6) {
          notify('Select a territory with at least 6 of your worshippers.');
          return;
        }
        const candidates = Object.values(matchState.territories).filter(
          cand => cand.id !== t.id && getTerritoryTotalWorshippers(cand) <= 5
        );
        if (candidates.length === 0) {
          notify('No territory has 5 open spaces in its 10-men circle!');
          return;
        }
        const dest = candidates[Math.floor(Math.random() * candidates.length)];
        t.worshippers[playerObj.id] -= 5;
        dest.worshippers[playerObj.id] = (dest.worshippers[playerObj.id] || 0) + 5;
        if (dest.temples.length < 2) {
          dest.temples.push(playerObj.id);
        }
        addMatchLog(`⛵ ${playerObj.name} colonized ${dest.name} from ${t.name} with 5 worshippers!`);
        notify(`5 worshippers colonized ${dest.name}!`);
        success = true;
      } else if (cid === 'country_dev') {
        if (t.food + t.metal >= 8) {
          notify('This territory already reached its 8 resource capacity!');
          return;
        }
        t.food += 1;
        addMatchLog(`🌾 ${playerObj.name} developed ${t.name} (+1 Food, now ${t.food}F/${t.metal}M).`);
        success = true;
      } else if (cid === 'tech_dev') {
        if (t.food + t.metal >= 8) {
          notify('This territory already reached its 8 resource capacity!');
          return;
        }
        t.metal += 1;
        addMatchLog(`⚒ ${playerObj.name} advanced tech in ${t.name} (+1 Metal, now ${t.food}F/${t.metal}M).`);
        success = true;
      } else if (cid === 'drought') {
        t.droughtTurns = 3;
        addMatchLog(`🏜 ${playerObj.name} unleashed Drought on ${t.name} (0 population growth for 3 turns)!`);
        success = true;
      } else if (cid === 'plague') {
        let killedTotal = 0;
        Object.keys(t.worshippers).map(Number).forEach(fid => {
          const cur = t.worshippers[fid] || 0;
          const loss = Math.floor(cur / 2);
          if (loss > 0) {
            killedTotal += removeWorshippersFromTerritory(t, fid, loss);
          }
        });
        addMatchLog(`☠ ${playerObj.name} unleashed Plague on ${t.name}, halving population (-${killedTotal})!`);
        success = true;
      } else if (cid === 'monotheism') {
        if (!t.temples.includes(playerObj.id)) {
          notify('You must have at least one temple in that territory for Monotheism.');
          return;
        }
        let converted = 0;
        Object.keys(t.worshippers).map(Number).forEach(fid => {
          if (fid !== playerObj.id) {
            const cnt = getNormalWorshippersCount(t, fid);
            for (let i = 0; i < cnt; i++) {
              if (replaceWorshipperInTerritory(t, fid, playerObj.id)) converted++;
            }
          }
        });
        addMatchLog(`☀ ${playerObj.name} proclaimed Monotheism in ${t.name}, converting ${converted} worshippers!`);
        success = true;
      } else if (cid === 'holy_place') {
        if (!t.temples.includes(playerObj.id)) {
          notify('Select a territory where you have a temple.');
          return;
        }
        t.holyTurns = 2;
        t.holyOwnerId = playerObj.id;
        t.holyExpiresOnRound = matchState.turn + 2;
        addMatchLog(`🕊 ${playerObj.name} consecrated ${t.name} as a Holy Place until Round ${t.holyExpiresOnRound}!`);
        success = true;
      } else if (cid === 'miracle') {
        if ((t.worshippers[playerObj.id] || 0) <= 0) {
          notify('Select a territory where you have your own worshippers.');
          return;
        }
        let converted = 0;
        Object.keys(t.worshippers).map(Number).forEach(fid => {
          if (fid !== playerObj.id) {
            const normalCnt = getNormalWorshippersCount(t, fid);
            const half = Math.floor(normalCnt / 2);
            for (let i = 0; i < half; i++) {
              if (replaceWorshipperInTerritory(t, fid, playerObj.id)) converted++;
            }
          }
        });
        if (t.temples.length < 2) {
          t.temples.push(playerObj.id);
        } else {
          const otherIdx = t.temples.findIndex(tid => tid !== playerObj.id);
          if (otherIdx !== -1) t.temples[otherIdx] = playerObj.id;
        }
        addMatchLog(`🌟 ${playerObj.name} performed a Miracle in ${t.name} (+${converted} converts & temple)!`);
        success = true;
      } else if (cid === 'holy_warriors') {
        const list = hydrateTerritoryWorshippers(t);
        const ownUnits = list
          .filter(w => Number(w.faith) === Number(playerObj.id))
          .sort((a, b) => (b.position || 0) - (a.position || 0));
        if (ownUnits.length <= 0) {
          notify('Select a territory where you have your own worshippers.');
          return;
        }
        const selected = ownUnits.slice(0, 5);
        selected.forEach(w => { w.isHolyWarrior = true; });
        compactAndSyncTerritory(t);
        addMatchLog(`⭐ ${playerObj.name} consecrated ${selected.length} Holy Warrior(s) in ${t.name}!`);
        notify(`${selected.length} worshippers transformed into Holy Warriors in ${t.name}!`);
        success = true;
      }

      if (success) {
        playEffect('confirmed');
        playerObj.cards = playerObj.cards.filter(c => c.uid !== cardObj.uid);
        if (isBR) {
          matchState.cardsPlayedByPlayer[playerObj.id] = playedCount + 1;
          if (localBrUi.pendingCard && localBrUi.pendingCard.uid === cardObj.uid) {
            localBrUi.pendingCard = null;
          }
        } else {
          matchState.cardsPlayedThisTurn++;
          matchState.pendingCard = null;
        }
        checkEliminationsAndVictory();
      }
    }

    // ==================== STEP PILLS, MAP CLICK & TERRITORY HUD RENDERING ====================
    function handleStepPillClick(phaseName) {
      if (!matchState || matchState.gameOver || !isBattleRoyal()) return;
      if (!isLocalCanControl()) return;
      if (['move', 'war', 'buy', 'play'].includes(phaseName)) {
        playEffect('select');
        localBrUi.phase = phaseName;
        if (phaseName !== 'move') localBrUi.selectedOriginId = null;
        if (phaseName !== 'play') localBrUi.pendingCard = null;
        renderMatchScreen();
      }
    }

    function handleMatchTerritoryClick(territoryId) {
      if (!matchState || matchState.gameOver) return;
      if (matchState.warContext) {
        const wc = matchState.warContext;
        if (wc.step === 'defender_mini_move') {
          const defId = appState.mode === 'offline'
            ? ((wc.miniMoveQueue && wc.miniMoveQueue[0]) || wc.defendingFaiths[wc.currentDefenderIdx])
            : appState.localPlayerId;
          const t = matchState.territories[territoryId];
          if (!wc.miniMoveOriginId) {
            if (t && (t.worshippers[defId] || 0) > 1) {
              wc.miniMoveOriginId = territoryId;
              renderMatchScreen();
            }
          } else if (wc.miniMoveOriginId === territoryId) {
            wc.miniMoveOriginId = null;
            renderMatchScreen();
          } else if (getReachableMoveDestinations(wc.miniMoveOriginId, defId).has(territoryId)) {
            executeMatchAction({ kind: 'move_unit', fromId: wc.miniMoveOriginId, toId: territoryId }, defId);
            wc.miniMoveOriginId = null;
            if (appState.mode === 'online-host') broadcastMatchState();
            renderMatchScreen();
          }
          return;
        }
        if (handleWarMapClickForceCommit(territoryId)) {
          return;
        }
      }
      if (!isLocalCanControl()) {
        showToast(isBattleRoyal() ? 'Action paused or round completed.' : 'Wait for your turn.');
        return;
      }

      if (isBattleRoyal()) {
        const myId = getControlledPlayerId();
        const me = matchState.players[myId];
        const t = matchState.territories[territoryId];
        if (!me || !t) return;

        if (localBrUi.phase === 'play' && localBrUi.pendingCard) {
          const uid = localBrUi.pendingCard.uid;
          localBrUi.pendingCard = null;
          dispatchMatchAction({ kind: 'apply_card_target', uid, territoryId });
          return;
        }

        if (localBrUi.phase === 'move') {
          if (!localBrUi.selectedOriginId) {
            if ((t.worshippers[myId] || 0) > 0) {
              playEffect('select');
              localBrUi.selectedOriginId = territoryId;
              renderMatchScreen();
            } else {
              playEffect('impossible');
              showToast('Select a territory where you have worshippers first.');
            }
          } else if (localBrUi.selectedOriginId === territoryId) {
            playEffect('select');
            localBrUi.selectedOriginId = null;
            renderMatchScreen();
          } else {
            if (getReachableMoveDestinations(localBrUi.selectedOriginId, myId).has(territoryId)) {
              dispatchMatchAction({ kind: 'move_unit', fromId: localBrUi.selectedOriginId, toId: territoryId });
            } else {
              localBrUi.selectedOriginId = null;
              renderMatchScreen();
            }
          }
          return;
        }

        if (localBrUi.phase === 'war') {
          const atkCnt = (matchState.attacksByPlayer && matchState.attacksByPlayer[myId]) || 0;
          if (atkCnt >= 2) return;
          const enemyFaiths = Object.keys(t.worshippers)
            .map(Number)
            .filter(fid => fid !== myId && (t.worshippers[fid] || 0) > 0);
          if (enemyFaiths.length === 0) {
            showToast('No enemy or white worshippers to attack in this territory.');
            return;
          }
          const atkTerrs = getEligibleAttackerTerritories(territoryId, myId);
          const ownInTarget = t.worshippers[myId] || 0;
          if (atkTerrs.length === 0 && ownInTarget <= 0) {
            showToast('You need worshippers in this territory or at least 2 in an adjacent territory to attack here.');
            return;
          }
          dispatchMatchAction({ kind: 'open_war_modal', targetId: territoryId, defenderId: enemyFaiths[0] });
        }
        return;
      }

      const activeP = getActivePlayer();
      const t = matchState.territories[territoryId];
      if (!t) return;

      if (matchState.phase === 'play' && matchState.pendingCard) {
        dispatchMatchAction({ kind: 'apply_card_target', territoryId });
        return;
      }

      if (matchState.phase === 'move') {
        if (!matchState.selectedOriginId) {
          if ((t.worshippers[activeP.id] || 0) > 0) {
            playEffect('select');
            dispatchMatchAction({ kind: 'select_origin', territoryId });
          } else {
            playEffect('impossible');
            showToast('Select a territory where you have worshippers first.');
          }
        } else if (matchState.selectedOriginId === territoryId) {
          playEffect('select');
          dispatchMatchAction({ kind: 'select_origin', territoryId: null });
        } else {
          if (getReachableMoveDestinations(matchState.selectedOriginId, activeP.id).has(territoryId)) {
            dispatchMatchAction({ kind: 'move_unit', fromId: matchState.selectedOriginId, toId: territoryId });
          } else {
            dispatchMatchAction({ kind: 'select_origin', territoryId: null });
          }
        }
        return;
      }

      if (matchState.phase === 'war') {
        if ((matchState.attacksThisTurn || 0) >= 2) return;
        const enemyFaiths = Object.keys(t.worshippers)
          .map(Number)
          .filter(fid => fid !== activeP.id && (t.worshippers[fid] || 0) > 0);
        if (enemyFaiths.length === 0) {
          showToast('No enemy or white worshippers to attack in this territory.');
          return;
        }
        const atkTerrs = getEligibleAttackerTerritories(territoryId, activeP.id);
        const ownInTarget = t.worshippers[activeP.id] || 0;
        if (atkTerrs.length === 0 && ownInTarget <= 0) {
          showToast('You need worshippers in this territory or at least 2 in an adjacent territory to attack here.');
          return;
        }
        matchState.selectedOriginId = null;
        dispatchMatchAction({ kind: 'open_war_modal', targetId: territoryId, defenderId: enemyFaiths[0] });
      }
    }

    function handleMatchMapBackgroundClick(event) {
      if (!matchState || matchState.gameOver) return;
      if (isBattleRoyal()) {
        if (localBrUi.phase !== 'move' || !localBrUi.selectedOriginId) return;
        if (!isLocalCanControl()) return;
        if (event && event.target && event.target.closest && event.target.closest('.terr-hud')) return;
        playEffect('select');
        localBrUi.selectedOriginId = null;
        renderMatchScreen();
        return;
      }

      if (matchState.phase !== 'move') return;
      if (!matchState.selectedOriginId) return;
      if (!isLocalCanControl()) return;
      if (event && event.target && event.target.closest && event.target.closest('.terr-hud')) return;
      dispatchMatchAction({ kind: 'select_origin', territoryId: null });
    }

    function renderMatchScreen() {
      if (!matchState) return;
      renderMatchPlayerBars();
      renderMatchMapHUD();
      renderMatchRightSidebar();
      renderWarModal();
      updateBrClockDom();
    }

    function renderMatchPlayerBars() {
      const topEl = document.getElementById('match-top-players');
      const botEl = document.getElementById('match-bottom-players');
      const activeP = getActivePlayer();
      const isBR = isBattleRoyal();

      const buildCard = (slotIdx) => {
        const pid = matchState.turnOrder[slotIdx];
        if (!pid) {
          return `<div class="rounded-xl border border-slate-800/80 bg-slate-900/40 flex items-center justify-center text-[10px] text-slate-600 font-semibold">Empty Seat</div>`;
        }
        const p = matchState.players[pid];
        const deity = DEITIES.find(d => d.id === p.deityId);
        const isCurrent = isBR
          ? (!p.eliminated && !(matchState.brTimer && (matchState.brTimer.finishedPlayers || []).includes(p.id)))
          : (activeP && activeP.id === p.id && !p.eliminated);
        const wCount = getPlayerTotalWorshippers(p.id);
        const tCount = getPlayerTotalTemples(p.id);

        return `
          <div style="border-color:${isCurrent ? '#fde047' : p.color.hex}; background:${isCurrent ? p.color.hex + '38' : 'rgba(15, 23, 42, 0.92)'};"
            class="rounded-xl border-2 px-2 py-1 flex items-center justify-between gap-1.5 overflow-hidden ${isCurrent ? 'ring-2 ring-amber-300 shadow-lg' : ''} ${p.eliminated ? 'opacity-40 grayscale' : ''}">
            <div class="flex items-center gap-1.5 min-w-0">
              ${getPortraitImgTag(p.deityId, 'w-9 h-9 rounded-lg object-cover border shrink-0', `border-color:${p.color.hex}`)}
              <div class="min-w-0">
                <div class="flex items-center gap-1">
                  <span class="px-1 rounded text-[9px] font-black text-white" style="background:${p.color.hex}">#${slotIdx + 1}</span>
                  <span class="text-[11px] font-bold text-white truncate">${escapeHtml(p.name)}</span>
                </div>
                <div class="text-[9.5px] font-classical font-bold text-amber-300 truncate">${deity ? deity.name : ''} ${p.eliminated ? '(OUT)' : ''}</div>
              </div>
            </div>
            <div class="flex items-center gap-2 shrink-0 text-right">
              ${(p.diceBonus || 0) > 0 ? `<div class="px-1.5 py-0.5 rounded-md bg-rose-600 border border-yellow-300 text-white font-classical text-xs font-black shadow-md shrink-0" title="War Dice Bonus">+${p.diceBonus}</div>` : ''}
              <div class="flex flex-col items-center justify-center px-1.5 py-0.5 rounded-lg bg-slate-950/75 border border-amber-400/50 leading-none">
                <div class="text-[7.5px] uppercase text-amber-300 font-bold tracking-wider">Pts</div>
                <div class="font-classical text-2xl font-black text-amber-300 leading-none">${getPlayerTotalPoints(p.id)}</div>
              </div>
              <div class="leading-tight">
                <div class="text-[8px] uppercase text-slate-400 font-bold">Men</div>
                <div class="text-[11px] font-black text-white">${wCount}</div>
              </div>
              <div class="leading-tight">
                <div class="text-[8px] uppercase text-slate-400 font-bold">Mtl</div>
                <div class="text-[11px] font-black text-amber-300">${p.metal}</div>
              </div>
              <div class="leading-tight">
                <div class="text-[8px] uppercase text-slate-400 font-bold">Tmp</div>
                <div class="text-[11px] font-black text-emerald-300">${tCount}</div>
              </div>
              <div class="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-slate-950/80 border border-emerald-400/50" title="Unplayed Cards">
                <span class="inline-block w-2.5 h-3.5 rounded-[2px] border border-emerald-300 bg-emerald-500/25"></span>
                <span class="text-[10px] font-black text-emerald-200">${(p.cards || []).length}</span>
              </div>
            </div>
          </div>
        `;
      };

      topEl.innerHTML = [0, 1, 2].map(buildCard).join('');
      botEl.innerHTML = [3, 4, 5].map(buildCard).join('');

      const roomBadge = document.getElementById('match-room-code-badge');
      if (roomBadge) {
        if (appState.mode !== 'offline' && appState.roomCode) {
          roomBadge.textContent = `CODE: ${appState.roomCode}`;
          roomBadge.classList.remove('hidden');
          document.title = `Tavern of the Gods — ${appState.roomCode}`;
        } else {
          roomBadge.classList.add('hidden');
          document.title = 'Tavern of the Gods';
        }
      }
      document.getElementById('match-turn-counter').textContent = isBR
        ? `ROUND ${matchState.turn} / ${matchState.maxTurns}`
        : `TURN ${matchState.turn} / ${matchState.maxTurns}`;
      const phaseNames = { move: '1. MOVE', war: '2. WAR', buy: '3. BUY CARDS', play: '4. PLAY CARDS' };
      const curPhase = isBR ? localBrUi.phase : matchState.phase;
      document.getElementById('match-phase-badge').textContent = matchState.isEndOfRoundPhase
        ? 'END OF ROUND'
        : (isBR ? `BATTLE ROYAL • ${phaseNames[curPhase] || ''}` : (phaseNames[curPhase] || ''));

      const isOnlineMode = appState.mode !== 'offline';
      const handOwner = isOnlineMode
        ? matchState.players[appState.localPlayerId]
        : activeP;
      const handTitleEl = document.getElementById('match-hand-title');
      const handListEl = document.getElementById('match-hand-list');
      if (handTitleEl) {
        handTitleEl.textContent = handOwner ? `${handOwner.name} — Cards` : 'Cards';
      }
      if (handListEl) {
        const cards = (handOwner && Array.isArray(handOwner.cards)) ? handOwner.cards : [];
        if (cards.length > 0) {
          const fontSizePx = cards.length === 1 ? 15 : (cards.length === 2 ? 13 : (cards.length === 3 ? 11.5 : 10.5));
          handListEl.innerHTML = cards.map(c =>
            `<span class="px-1.5 py-0.5 rounded bg-emerald-950/90 border border-emerald-500/50 font-black text-emerald-200 leading-none truncate max-w-full" style="font-size:${fontSizePx}px;">${escapeHtml(c.name)}</span>`
          ).join('');
        } else {
          handListEl.innerHTML = `<span class="text-[10px] text-slate-400 italic">No cards</span>`;
        }
      }
    }

    function renderMatchMapHUD() {
      const layer = document.getElementById('match-territories-layer');
      const adjLayer = document.getElementById('match-adjacency-layer');
      if (!layer || !matchState) return;
      const isBR = isBattleRoyal();
      const ctrlPlayerId = getControlledPlayerId();
      const ctrlPlayer = matchState.players[ctrlPlayerId];
      const activeOriginId = isBR ? localBrUi.selectedOriginId : matchState.selectedOriginId;
      const highlightPid = ctrlPlayer && !ctrlPlayer.eliminated ? ctrlPlayer.id : null;
      const rawReachable = (activeOriginId && highlightPid) ? getReachableMoveDestinations(activeOriginId, highlightPid) : new Set();
      const isMiniMoveHud = Boolean(matchState.warContext && matchState.warContext.step === 'mini_turn_move');
      const reachableSet = isMiniMoveHud
        ? new Set([...rawReachable].filter(destId => {
            const dt = matchState.territories[destId];
            return dt && (dt.worshippers[highlightPid] || 0) > 0;
          }))
        : rawReachable;

      if (adjLayer) {
        const deityPos = {};
        DEITIES.forEach(d => { deityPos[d.id] = { x: d.x, y: d.y }; });
        const drawnPairs = new Set();
        const linesSvg = [];
        Object.entries(ADJACENCY).forEach(([aId, neighbors]) => {
          const pA = deityPos[aId];
          if (!pA) return;
          (neighbors || []).forEach(bId => {
            const pB = deityPos[bId];
            if (!pB) return;
            const pairKey = aId < bId ? `${aId}|${bId}` : `${bId}|${aId}`;
            if (drawnPairs.has(pairKey)) return;
            drawnPairs.add(pairKey);
            linesSvg.push(`<line x1="${pA.x}" y1="${pA.y}" x2="${pB.x}" y2="${pB.y}" stroke="#64748b" stroke-opacity="0.72" stroke-width="3.2" stroke-linecap="round" />`);
          });
        });
        if (activeOriginId && highlightPid) {
          reachableSet.forEach(destId => {
            const pDest = deityPos[destId];
            const pOrig = deityPos[activeOriginId];
            if (pDest && pOrig) {
              linesSvg.push(`<line x1="${pOrig.x}" y1="${pOrig.y}" x2="${pDest.x}" y2="${pDest.y}" stroke="#3b82f6" stroke-opacity="0.9" stroke-width="5" stroke-dasharray="10 6" stroke-linecap="round" />`);
            }
          });
        }
        adjLayer.innerHTML = linesSvg.join('');
      }

      layer.innerHTML = DEITIES.map(d => {
        const t = matchState.territories[d.id];
        ensureTerritorySlotArrays(t);
        const hasActiveTurnWorshippers = Boolean(highlightPid && (t.worshippers[highlightPid] || 0) > 0);
        const isOrigin = activeOriginId === d.id;
        const isReachableDest = Boolean(activeOriginId && !isOrigin && reachableSet.has(d.id));
        const pulseHaloSvg = (hasActiveTurnWorshippers && !isOrigin && !isReachableDest)
          ? `<circle class="active-turn-halo" cx="0" cy="0" r="85" fill="none" stroke="#ffffff" />`
          : '';

        const faithHex = (fid) => fid === 0 ? '#ffffff' : (matchState.players[fid] ? matchState.players[fid].color.hex : '#ffffff');
        const wcCur = matchState.warContext;

        const resSlots = [];
        const wedgeR = 37.2;
        for (let i = 0; i < 8; i++) {
          const a0 = (i * 45 - 90) * Math.PI / 180;
          const a1 = ((i + 1) * 45 - 90) * Math.PI / 180;
          const x0 = (Math.cos(a0) * wedgeR).toFixed(2);
          const y0 = (Math.sin(a0) * wedgeR).toFixed(2);
          const x1 = (Math.cos(a1) * wedgeR).toFixed(2);
          const y1 = (Math.sin(a1) * wedgeR).toFixed(2);
          let fill = 'rgba(15, 23, 42, 0.14)';
          let stroke = '#854d0e';
          if (i < t.food) {
            fill = '#facc15';
            stroke = '#854d0e';
          } else if (i < t.food + t.metal) {
            fill = '#090d16';
            stroke = '#cbd5e1';
          }
          resSlots.push(`<path d="M 0 0 L ${x0} ${y0} A ${wedgeR} ${wedgeR} 0 0 1 ${x1} ${y1} Z" fill="${fill}" stroke="${stroke}" stroke-width="1.4"/>`);
        }

        const isWarPrep = Boolean(wcCur && (wcCur.step === 'select_attackers' || wcCur.step === 'select_defenders' || wcCur.step === 'simultaneous'));
        const atkSelMax = (isWarPrep && wcCur.commits && wcCur.commits[d.id]) || 0;
        const defSelMax = (() => {
          if (!isWarPrep || !wcCur.defCommitsByFaith) return 0;
          if (appState.mode !== 'offline') {
            const myCommits = wcCur.defCommitsByFaith[appState.localPlayerId];
            if (myCommits && myCommits[d.id]) return myCommits[d.id];
          }
          const curDefId = wcCur.defendingFaiths && wcCur.defendingFaiths[wcCur.currentDefenderIdx];
          if (curDefId !== undefined && wcCur.defCommitsByFaith[curDefId] && wcCur.defCommitsByFaith[curDefId][d.id]) {
            return wcCur.defCommitsByFaith[curDefId][d.id];
          }
          return Object.values(wcCur.defCommitsByFaith).reduce((sum, m) => Math.max(sum, (m && m[d.id]) || 0), 0);
        })();
        let atkSeen = 0;
        let defSeen = 0;

        // Track dead counts per faith in this territory during active war animation
        const deadByFaithHere = {};
        if (wcCur && wcCur.step === 'animating' && !wcCur.finalized) {
          (wcCur.atkUnits || []).forEach(u => {
            if (u.originId === d.id && u.status === 'dead') {
              deadByFaithHere[u.ownerId] = (deadByFaithHere[u.ownerId] || 0) + 1;
            }
          });
          (wcCur.defUnits || []).forEach(u => {
            if (u.originId === d.id && u.status === 'dead') {
              deadByFaithHere[u.ownerId] = (deadByFaithHere[u.ownerId] || 0) + 1;
            }
          });
        }

        const tList = hydrateTerritoryWorshippers(t);
        const unitByPos = {};
        tList.forEach(w => { unitByPos[Number(w.position)] = w; });

        // Compute exact sets of highlighted fighter positions (from highest position down to lowest)
        const atkHighlightPos = new Set();
        const defHighlightPos = new Set();
        if (isWarPrep) {
          if (atkSelMax > 0) {
            const atkCandidates = tList
              .filter(w => Number(w.faith) === Number(wcCur.attackerId))
              .sort((a, b) => (b.position || 0) - (a.position || 0))
              .slice(0, atkSelMax);
            atkCandidates.forEach(w => atkHighlightPos.add(Number(w.position)));
          }
          if (wcCur.defCommitsByFaith) {
            Object.entries(wcCur.defCommitsByFaith).forEach(([fidStr, fMap]) => {
              const fid = Number(fidStr);
              if (fid === Number(wcCur.attackerId)) return;
              const fCount = Number((fMap && fMap[d.id]) || 0);
              if (fCount <= 0) return;
              const defCandidates = tList
                .filter(w => Number(w.faith) === fid)
                .sort((a, b) => (b.position || 0) - (a.position || 0))
                .slice(0, fCount);
              defCandidates.forEach(w => defHighlightPos.add(Number(w.position)));
            });
          }
        }

        const outerSlots = [];
        for (let i = 0; i < 10; i++) {
          const pos = i + 1;
          const angle = (i * 36 - 90) * Math.PI / 180;
          const ox = Math.cos(angle) * 59;
          const oy = Math.sin(angle) * 59;
          const wObj = unitByPos[pos];
          const hasUnit = Boolean(wObj);
          const fid = hasUnit ? Number(wObj.faith) : null;
          const uFill = hasUnit ? faithHex(fid) : 'rgba(15, 23, 42, 0.35)';
          const uStroke = hasUnit ? '#090d16' : '#94a3b8';
          let slotStroke = uStroke;
          let slotWidth = '2.2';
          let haloEl = '';
          if (hasUnit && isWarPrep) {
            const isAtkSel = atkHighlightPos.has(pos);
            const isDefSel = defHighlightPos.has(pos);
            if (isAtkSel && isDefSel) {
              slotStroke = '#facc15';
              slotWidth = '4.8';
              haloEl = `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="15.5" fill="none" stroke="#f97316" stroke-width="3.2" stroke-dasharray="5 3" pointer-events="none"/>`;
            } else if (isAtkSel) {
              slotStroke = '#facc15';
              slotWidth = '4.8';
              haloEl = `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="15" fill="none" stroke="#fde047" stroke-width="2.8" pointer-events="none"/>`;
            } else if (isDefSel) {
              slotStroke = '#fb923c';
              slotWidth = '4.8';
              haloEl = `<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="15" fill="none" stroke="#fb923c" stroke-width="2.8" pointer-events="none"/>`;
            }
          }
          const isHwOuter = Boolean(hasUnit && wObj.isHolyWarrior);
          const moverPickHere = (isOrigin && highlightPid) ? getHighestMoverSlotInTerritory(t, highlightPid) : null;
          const isSelectedMoverSlot = Boolean(moverPickHere && moverPickHere.zone === 'main' && moverPickHere.index === i);
          const finalStroke = isSelectedMoverSlot ? '#fde047' : slotStroke;
          const finalWidth = isSelectedMoverSlot ? '4.8' : slotWidth;
          outerSlots.push(`${haloEl}<circle cx="${ox.toFixed(1)}" cy="${oy.toFixed(1)}" r="11.5" fill="${uFill}" stroke="${finalStroke}" stroke-width="${finalWidth}"/>${isHwOuter ? getYellowStarSvg(ox, oy, 8.2, 3.6) : ''}`);
        }

        const tempSlots = [];
        for (let i = 0; i < 6; i++) {
          const pos = 11 + i;
          const col = i % 2;
          const row = Math.floor(i / 2);
          const tx = -134 + col * 22;
          const ty = -34 + row * 24;
          const wObj = unitByPos[pos];
          const hasUnit = Boolean(wObj);
          const fid = hasUnit ? Number(wObj.faith) : null;
          const uFill = hasUnit ? faithHex(fid) : 'rgba(15, 23, 42, 0.35)';
          const uStroke = hasUnit ? '#090d16' : '#94a3b8';
          let slotStroke = uStroke;
          let slotWidth = '2';
          let haloEl = '';
          if (hasUnit && isWarPrep) {
            const isAtkSel = atkHighlightPos.has(pos);
            const isDefSel = defHighlightPos.has(pos);
            if (isAtkSel || isDefSel) {
              slotStroke = isAtkSel ? '#facc15' : '#fb923c';
              slotWidth = '4.4';
              haloEl = `<rect x="${tx - 3}" y="${ty - 3}" width="24" height="24" rx="6" fill="none" stroke="${slotStroke}" stroke-width="2.6" pointer-events="none"/>`;
            }
          }
          const isHwTemp = Boolean(hasUnit && wObj.isHolyWarrior);
          const moverPickTemp = (isOrigin && highlightPid) ? getHighestMoverSlotInTerritory(t, highlightPid) : null;
          const isSelectedMoverTemp = Boolean(moverPickTemp && moverPickTemp.zone === 'overflow' && moverPickTemp.index === i);
          const tempStroke = isSelectedMoverTemp ? '#fde047' : slotStroke;
          const tempWidth = isSelectedMoverTemp ? '4.5' : slotWidth;
          tempSlots.push(`${haloEl}<rect x="${tx}" y="${ty}" width="18" height="18" rx="4" fill="${uFill}" stroke="${tempStroke}" stroke-width="${tempWidth}"/>${isHwTemp ? getYellowStarSvg(tx + 9, ty + 9, 6.8, 3.0) : ''}`);
        }

        const templeIcons = [0, 1].map(idx => {
          const tx = -38 + idx * 42;
          const ty = -120;
          if (idx < t.temples.length) {
            const ownerId = t.temples[idx];
            const tFill = ownerId === 0 ? '#ffffff' : (matchState.players[ownerId] ? matchState.players[ownerId].color.hex : '#ffffff');
            return `
              <g transform="translate(${tx}, ${ty})">
                <rect x="0" y="0" width="34" height="32" rx="6" fill="${tFill}" stroke="#090d16" stroke-width="2.6"/>
                <polygon points="17,5 5,13 29,13" fill="#090d16"/>
                <rect x="8.5" y="15" width="3.8" height="10.5" fill="#090d16"/>
                <rect x="15.1" y="15" width="3.8" height="10.5" fill="#090d16"/>
                <rect x="21.7" y="15" width="3.8" height="10.5" fill="#090d16"/>
                <rect x="5" y="26.5" width="24" height="3" fill="#090d16"/>
              </g>
            `;
          }
          return `<rect x="${tx}" y="${ty}" width="34" height="32" rx="6" fill="rgba(15,23,42,0.3)" stroke="#94a3b8" stroke-dasharray="4 3" stroke-width="2"/>`;
        }).join('');

        const ringStroke = isOrigin ? '#facc15' : (isReachableDest ? '#3b82f6' : (hasActiveTurnWorshippers ? '#ffffff' : '#0f172a'));
        const ringWidth = isOrigin ? '9' : (isReachableDest ? '7' : (hasActiveTurnWorshippers ? '5.5' : '3.2'));
        const originHighlightSvg = isOrigin
          ? `<circle cx="0" cy="0" r="95" fill="rgba(250, 204, 21, 0.24)" stroke="#facc15" stroke-width="6" stroke-dasharray="12 6" pointer-events="none"/>
             <circle cx="0" cy="0" r="85" fill="none" stroke="#fde047" stroke-width="3.5" pointer-events="none"/>`
          : (isReachableDest
              ? `<circle cx="0" cy="0" r="86" fill="rgba(59, 130, 246, 0.20)" stroke="#3b82f6" stroke-width="5" pointer-events="none"/>`
              : (hasActiveTurnWorshippers
                  ? `<circle cx="0" cy="0" r="84" fill="rgba(255, 255, 255, 0.12)" stroke="#ffffff" stroke-width="3" pointer-events="none"/>`
                  : ''));
        const holyBadge = t.holyTurns > 0
          ? `<g transform="translate(64, -102)"><circle r="18" fill="#0284c7" stroke="#fff" stroke-width="2.2"/><text y="6" text-anchor="middle" fill="#fff" font-size="18" font-weight="bold">H${t.holyTurns}</text></g>`
          : '';
        const holyHaloRing = t.holyTurns > 0
          ? `<circle class="holy-place-halo" cx="0" cy="0" r="46.5" fill="none" stroke="#fef08a" stroke-width="5" />
             <circle class="holy-place-halo" cx="0" cy="0" r="46.5" fill="none" stroke="#38bdf8" stroke-width="2.2" stroke-dasharray="6 4" />`
          : '';
        const droughtBadge = (t.droughtTurns || 0) > 0
          ? `<g transform="translate(-64, -102)"><circle r="18" fill="#d97706" stroke="#fff" stroke-width="2.2"/><text y="6" text-anchor="middle" fill="#fff" font-size="18" font-weight="bold">D${t.droughtTurns}</text></g>`
          : '';
        const boatIcons = (t.boats || []).map((bOwnerId, bIdx) => {
          const bFill = matchState.players[bOwnerId] ? matchState.players[bOwnerId].color.hex : '#38bdf8';
          const bx = 66 + bIdx * 24;
          const by = -68;
          return `
            <g transform="translate(${bx}, ${by})">
              <circle r="14" fill="${bFill}" stroke="#090d16" stroke-width="2.4"/>
              <polygon points="0,-8 0,4 8,4" fill="#ffffff"/>
              <path d="M -8 5 L 8 5 L 5 9 L -5 9 Z" fill="#090d16"/>
            </g>
          `;
        }).join('');

        let warHaloSvg = '';
        if (isWarPrep) {
          const hasAtkCommitHere = Boolean(wcCur.commits && (wcCur.commits[d.id] || 0) > 0);
          const hasDefCommitHere = Boolean(wcCur.defCommitsByFaith && Object.values(wcCur.defCommitsByFaith).some(m => m && (m[d.id] || 0) > 0));
          if (d.id === wcCur.targetId) {
            warHaloSvg = `<circle cx="0" cy="0" r="98" fill="rgba(168,85,247,0.28)" stroke="#a855f7" stroke-width="8" pointer-events="none"/>`;
          } else if (hasAtkCommitHere && hasDefCommitHere) {
            warHaloSvg = `<circle cx="0" cy="0" r="95" fill="rgba(250,204,21,0.16)" stroke="#facc15" stroke-width="7" stroke-dasharray="12 6" pointer-events="none"/>
                          <circle cx="0" cy="0" r="88" fill="none" stroke="#f97316" stroke-width="5" stroke-dasharray="8 6" pointer-events="none"/>`;
          } else if (hasAtkCommitHere) {
            warHaloSvg = `<circle cx="0" cy="0" r="94" fill="rgba(250,204,21,0.22)" stroke="#facc15" stroke-width="7" stroke-dasharray="12 6" pointer-events="none"/>`;
          } else if (hasDefCommitHere) {
            warHaloSvg = `<circle cx="0" cy="0" r="94" fill="rgba(249,115,22,0.22)" stroke="#f97316" stroke-width="7" stroke-dasharray="10 6" pointer-events="none"/>`;
          }
        }
        return `
          <g class="terr-hud" data-terr-id="${d.id}" transform="translate(${d.x}, ${d.y})" onclick="handleMatchTerritoryClick('${d.id}')">
            ${warHaloSvg}
            <rect x="-141" y="-43" width="54" height="84" rx="9" fill="rgba(15, 23, 42, 0.76)" stroke="#cc9f58" stroke-width="2.4"/>
            ${tempSlots.join('')}
            ${pulseHaloSvg}
            ${originHighlightSvg}
            <circle class="hud-outer-ring" cx="0" cy="0" r="78" fill="rgba(15, 23, 42, 0.78)" stroke="${ringStroke}" stroke-width="${ringWidth}"/>
            ${outerSlots.join('')}
            <circle cx="0" cy="0" r="38" fill="#fdf2d6" stroke="#9a7b2c" stroke-width="2.6"/>
            ${resSlots.join('')}
            ${holyHaloRing}
            ${templeIcons}
            ${holyBadge}
            ${droughtBadge}
            ${boatIcons}
            <rect x="-94" y="83" width="188" height="36" rx="8" fill="rgba(9, 13, 22, 0.9)" stroke="#cc9f58" stroke-width="1.8"/>
            <text x="0" y="109" text-anchor="middle" fill="#fef3c7" font-family="Cinzel, Georgia, serif" font-size="32" font-weight="900">${d.territory}</text>
          </g>
        `;
      }).join('');
    }

    function renderMatchRightSidebar() {
      const isBR = isBattleRoyal();
      const ctrlId = getControlledPlayerId();
      const activeP = isBR ? matchState.players[ctrlId] : getActivePlayer();
      const canAct = isLocalCanControl();
      const panel = document.getElementById('match-action-panel');
      const currentPhase = isBR ? localBrUi.phase : matchState.phase;

      ['move', 'war', 'buy', 'play'].forEach((ph, idx) => {
        const pill = document.getElementById(`step-pill-${idx + 1}`);
        if (!pill) return;
        const clickCls = isBR ? ' cursor-pointer hover:brightness-110' : '';
        if (currentPhase === ph) {
          pill.className = 'py-1 rounded bg-amber-500 text-slate-950 font-black' + clickCls;
        } else {
          pill.className = 'py-1 rounded bg-slate-900 text-slate-400 font-bold' + clickCls;
        }
      });

      const skipBtn = document.getElementById('btn-skip-turn');
      const forfeitBtn = document.getElementById('btn-forfeit-game');
      if (skipBtn) {
        skipBtn.disabled = !canAct;
        skipBtn.textContent = isBR ? 'Ready / End Round' : 'End Turn';
      }
      if (forfeitBtn) {
        const me = matchState.players[ctrlId];
        forfeitBtn.disabled = !me || me.eliminated || matchState.gameOver;
      }

      const chronEl = document.getElementById('match-chronicle');
      if (chronEl) {
        chronEl.innerHTML = matchState.logs.map(l => `<div class="truncate leading-tight">• ${escapeHtml(l)}</div>`).join('');
      }

      if (!canAct) {
        if (isBR) {
          const isWarPause = Boolean(matchState.warContext);
          const isFinished = Boolean(matchState.brTimer && (matchState.brTimer.finishedPlayers || []).includes(ctrlId));
          panel.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center space-y-2 p-2">
              <div class="w-10 h-10 rounded-full border-2 border-rose-400/60 flex items-center justify-center text-rose-300 text-lg">${isWarPause ? '⚔' : '⏳'}</div>
              <div class="font-classical text-sm font-bold text-amber-300">${isWarPause ? 'Battle in Progress' : (isFinished ? 'Round Actions Complete' : 'Eliminated')}</div>
              <p class="text-[11px] text-slate-400">${isWarPause ? 'Gameplay is paused while the war resolves.' : (isFinished ? 'Waiting for other players or the 60s round timer.' : 'You are spectating the remaining deities.')}</p>
            </div>
          `;
        } else {
          panel.innerHTML = `
            <div class="h-full flex flex-col items-center justify-center text-center space-y-2 p-2">
              <div class="w-10 h-10 rounded-full border-2 border-amber-400/60 flex items-center justify-center text-amber-300 text-lg">⏳</div>
              <div class="font-classical text-sm font-bold text-amber-300">Waiting for ${escapeHtml(activeP ? activeP.name : 'Player')}</div>
              <p class="text-[11px] text-slate-400">You are viewing the live board while ${escapeHtml(activeP ? activeP.name : 'they')} completes their turn.</p>
            </div>
          `;
        }
        return;
      }

      const pColor = activeP && activeP.color ? activeP.color.hex : '#d97706';
      const pTextColor = (activeP && activeP.color && activeP.color.name === 'Yellow') ? '#090d16' : '#ffffff';

      const brWinnerTransferBanner = (() => {
        if (!isBR || !matchState.postWarWinnerContext) return '';
        const pwc = matchState.postWarWinnerContext;
        if (!(pwc.postWarWinners || []).includes(ctrlId)) return '';
        const targetT = matchState.territories[pwc.targetId];
        const transfers = (pwc.postWarTransfersByPlayer && pwc.postWarTransfersByPlayer[ctrlId]) || {};
        const originIds = Object.keys(transfers);
        const rows = originIds.map(oid => {
          const ot = matchState.territories[oid];
          if (!ot) return '';
          const maxFromOrigin = Math.max(0, (ot.worshippers[ctrlId] || 0) - 1);
          const curSel = transfers[oid] || 0;
          return `
            <div class="flex items-center justify-between bg-slate-900 px-2 py-1 rounded text-[10px]">
              <span class="font-bold text-white truncate">${escapeHtml(ot.name)} (${curSel}/${maxFromOrigin})</span>
              <div class="flex items-center gap-1 shrink-0">
                <button onclick="adjustPostWarTransfer('${oid}', -1)" class="w-5 h-5 bg-slate-800 text-white font-black rounded cursor-pointer">-</button>
                <button onclick="adjustPostWarTransfer('${oid}', 1)" class="w-5 h-5 bg-emerald-700 text-white font-black rounded cursor-pointer">+</button>
              </div>
            </div>
          `;
        }).join('');
        return `
          <div class="p-2 rounded-lg bg-emerald-950/70 border border-emerald-400/70 space-y-1 mb-1.5">
            <div class="flex items-center justify-between">
              <span class="text-[10px] font-black uppercase text-emerald-300">⚔ Reinforce ${targetT ? escapeHtml(targetT.name) : ''}</span>
              <button onclick="dispatchMatchAction({ kind: 'finish_war_transfer', winnerId: ${ctrlId}, transfers: (matchState.postWarWinnerContext && matchState.postWarWinnerContext.postWarTransfersByPlayer && matchState.postWarWinnerContext.postWarTransfersByPlayer[${ctrlId}]) || {} })"
                class="px-2 py-0.5 rounded bg-emerald-500 text-slate-950 font-black text-[9.5px] uppercase cursor-pointer">Done</button>
            </div>
            ${rows || '<div class="text-[9.5px] text-slate-300">No adjacent troops available to pass.</div>'}
          </div>
        `;
      })();

      if (currentPhase === 'move') {
        const selId = isBR ? localBrUi.selectedOriginId : matchState.selectedOriginId;
        const selT = selId ? matchState.territories[selId] : null;
        panel.innerHTML = `
          <div class="space-y-1.5 overflow-y-auto min-h-0">
            ${brWinnerTransferBanner}
            <div class="font-classical text-xs font-black text-amber-300 uppercase">Step 1: Move Worshippers</div>
            <p class="text-[10.5px] text-slate-300 leading-snug">
              Click a territory with your worshippers, then click a contiguous territory to move 1 worshipper (max 16 total; at least 1 must stay).
            </p>
            <div class="p-2.5 rounded-xl bg-slate-900 border ${selT ? 'border-yellow-400' : 'border-slate-700'} space-y-2 text-center">
              ${selT
                ? `<div class="text-[9px] uppercase tracking-wider font-bold text-yellow-300">Selected Source</div>
                   <div class="font-classical text-2xl font-black text-yellow-300 tracking-wide leading-tight">${escapeHtml(selT.name)}</div>
                   <div class="text-[11px] font-semibold text-slate-200">${selT.worshippers[activeP.id] || 0} worshippers</div>
                   <button onclick="${isBR ? 'localBrUi.selectedOriginId = null; renderMatchScreen();' : "dispatchMatchAction({ kind: 'select_origin', territoryId: null })"}"
                     class="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-yellow-400/60 text-yellow-200 text-xs font-bold uppercase tracking-wider cursor-pointer">
                     Unselect
                   </button>`
                : '<span class="text-[11px] text-slate-400 italic">No source territory selected</span>'}
            </div>
          </div>
          ${isBR
            ? `<div class="text-[9.5px] text-amber-200/80 text-center font-semibold">Click any phase tab above at any time.</div>`
            : (matchState.miniTurn && matchState.miniTurn.active
                ? `<button onclick="dispatchMatchAction({ kind: 'mini_turn_choose_defenses' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">Choose Defenses →</button>`
                : `<button onclick="dispatchMatchAction({ kind: 'next_phase' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">Next: War Phase →</button>`)}
        `;
      } else if (currentPhase === 'war') {
        const atkCnt = isBR
          ? ((matchState.attacksByPlayer && matchState.attacksByPlayer[activeP.id]) || 0)
          : (matchState.attacksThisTurn || 0);
        if (atkCnt >= 2) {
          panel.innerHTML = `
            <div class="flex-1 flex flex-col items-center justify-center text-center p-3 rounded-xl bg-rose-950/60 border-2 border-rose-500/70 space-y-2">
              <div class="text-3xl">⚔</div>
              <div class="font-mythic text-lg font-black text-rose-300 leading-snug">ATTACK LIMIT REACHED</div>
              <p class="text-xs font-bold text-rose-100 leading-relaxed">
                You can only attack 2 territories in one turn. Clicking any territory will do nothing.
              </p>
            </div>
            ${isBR
              ? `<button onclick="localBrUi.phase = 'buy'; localBrUi.selectedOriginId = null; renderMatchScreen();" style="background:${pColor}; color:${pTextColor};" class="w-full py-2.5 mt-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">Continue: Buy Cards →</button>`
              : `<button onclick="dispatchMatchAction({ kind: 'next_phase' });" style="background:${pColor}; color:${pTextColor};" class="w-full py-2.5 mt-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">Continue: Buy Cards →</button>`}
          `;
        } else {
          panel.innerHTML = `
            <div class="space-y-1.5 overflow-y-auto min-h-0">
              ${brWinnerTransferBanner}
              <div class="font-classical text-xs font-black text-red-400 uppercase">Step 2: Declare War (${atkCnt}/2)</div>
              <p class="text-[10.5px] text-slate-300 leading-snug">
                Click any territory containing enemy or white worshippers that borders at least one of your territories with ≥2 worshippers.
              </p>
              <div class="p-2 rounded-lg bg-slate-900 border border-slate-700 text-[10px] text-slate-300">
                Your War Dice Bonus: <span class="text-amber-300 font-bold">+${activeP.diceBonus}</span> (D10, ties go to defender)
              </div>
            </div>
            ${isBR
              ? `<div class="text-[9.5px] text-amber-200/80 text-center font-semibold">Click any phase tab above at any time.</div>`
              : `<button onclick="dispatchMatchAction({ kind: 'next_phase' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">Continue: Buy Cards →</button>`}
          `;
        }
      } else if (currentPhase === 'buy') {
        const inf = getInflationCostIncrease();
        const shopItems = [
          { id: 'build_temple', label: 'Temple', cost: 2 + inf, desc: 'Place in a territory where you have worshippers and <2 temples.' },
          { id: 'boat', label: 'Boat', cost: 4 + inf, desc: 'Deploy on a sea country: treats all other countries in its sea as adjacent.' },
          { id: 'country_dev', label: 'Food Increase', cost: 1 + inf, desc: 'Select a territory: +1 permanent yellow Food capacity (max 8 food+metal).' },
          { id: 'tech_dev', label: 'Mining Increase', cost: 2 + inf, desc: 'Select a territory: +1 permanent black Metal capacity (max 8 food+metal).' },
          { id: 'plague', label: 'Plague', cost: 5 + inf, desc: 'Played on a country: halves the population.' },
          { id: 'dice_plus', label: '+1 War Dice', cost: 7 + inf, desc: '+1 to all dice rolls in war (permanent, stackable).' },
          { id: 'holy_warriors', label: 'Holy Warriors', cost: 8 + inf, desc: 'Transform all your worshippers in a territory into Holy Warriors (★).' },
          { id: 'random_card', label: 'Random Card', cost: 3 + inf, desc: 'Draw a mystery divine card (Monotheism, Holy Place, or Miracle).' }
        ];
        const handFull = activeP.cards.length >= 4;
        panel.innerHTML = `
          <div class="space-y-1.5 min-h-0 flex-1 flex flex-col">
            ${brWinnerTransferBanner}
            <div class="flex items-center justify-between">
              <span class="font-classical text-xs font-black text-amber-300 uppercase">Step 3: Buy Cards</span>
              <span class="text-[10px] font-bold text-amber-200">Metal: ${activeP.metal} • Hand: ${activeP.cards.length}/4</span>
            </div>
            <div class="flex-1 grid grid-cols-2 grid-rows-4 gap-1 min-h-0">
              ${shopItems.map(it => `
                <div
                  onmouseenter="showCardDescPopover(this, '${escapeHtml(it.label)}', '${escapeHtml(it.desc)}')"
                  onmouseleave="hideCardDescPopover()"
                  onclick="showCardDescPopover(this, '${escapeHtml(it.label)}', '${escapeHtml(it.desc)}', true)"
                  class="px-2 py-1.5 rounded-lg bg-slate-900 border border-amber-500/35 flex flex-col justify-between gap-1 cursor-help">
                  <div class="text-base font-black text-white leading-tight text-center">${it.label}</div>
                  <button onclick="event.stopPropagation(); hideCardDescPopover(); dispatchMatchAction({ kind: 'buy_card', buyType: '${it.id}' })"
                    ${(activeP.metal < it.cost || handFull) ? 'disabled' : ''}
                    class="w-full py-1 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-40 text-slate-950 font-black text-[10px] uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed">
                    Buy (${it.cost}M)
                  </button>
                </div>
              `).join('')}
            </div>
          </div>
          ${isBR
            ? `<div class="text-[9.5px] text-amber-200/80 text-center font-semibold mt-1">Max 4 unplayed cards in hand.</div>`
            : `<button onclick="dispatchMatchAction({ kind: 'next_phase' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 mt-1.5 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow shrink-0">Next: Play Cards →</button>`}
        `;
      } else if (currentPhase === 'play') {
        const pending = isBR ? localBrUi.pendingCard : matchState.pendingCard;
        const playedCount = isBR
          ? ((matchState.cardsPlayedByPlayer && matchState.cardsPlayedByPlayer[activeP.id]) || 0)
          : matchState.cardsPlayedThisTurn;

        if (pending) {
          const cardObj = activeP.cards.find(c => c.uid === pending.uid);
          panel.innerHTML = `
            <div class="space-y-2">
              ${brWinnerTransferBanner}
              <div class="font-classical text-xs font-black text-emerald-300 uppercase">Target Territory</div>
              <div class="p-2.5 rounded-lg bg-emerald-950/50 border border-emerald-400/50 space-y-1">
                <div class="text-xs font-bold text-white">${cardObj ? cardObj.name : ''}</div>
                <div class="text-[10px] text-emerald-200">${cardObj ? cardObj.desc : ''}</div>
              </div>
              <p class="text-[10.5px] text-amber-200 font-semibold">Click the target territory on the map now.</p>
              <button onclick="${isBR ? 'localBrUi.pendingCard = null; renderMatchScreen();' : "dispatchMatchAction({ kind: 'cancel_pending_card' })"}" class="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-200 cursor-pointer">
                Cancel Selection
              </button>
            </div>
            ${isBR ? '' : `<button onclick="dispatchMatchAction({ kind: 'next_phase' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow">End Turn →</button>`}
          `;
          return;
        }

        const visibleCards = activeP.cards.slice(0, 4);
        const cardsHtml = activeP.cards.length === 0
          ? `<div class="flex-1 flex items-center justify-center text-[10.5px] text-slate-400 italic">No stored cards in your hand.</div>`
          : `<div class="flex-1 space-y-1.5 overflow-y-auto">${visibleCards.map(c => `
              <div
                onmouseenter="showCardDescPopover(this, '${escapeHtml(c.name)}', '${escapeHtml(c.desc)}')"
                onmouseleave="hideCardDescPopover()"
                onclick="showCardDescPopover(this, '${escapeHtml(c.name)}', '${escapeHtml(c.desc)}', true)"
                class="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-emerald-500/45 flex items-center justify-between gap-2 cursor-help">
                <span class="text-xs font-bold text-emerald-300 truncate">${escapeHtml(c.name)}</span>
                <button onclick="event.stopPropagation(); hideCardDescPopover(); handlePlayCardClick('${c.uid}', '${c.cardId}')"
                  ${playedCount >= 4 ? 'disabled' : ''}
                  class="px-3 py-1 rounded bg-emerald-500 hover:bg-emerald-400 disabled:opacity-40 text-slate-950 text-[10px] font-black uppercase tracking-wider cursor-pointer disabled:cursor-not-allowed shrink-0">
                  Play
                </button>
              </div>
            `).join('')}</div>`;

        panel.innerHTML = `
          <div class="space-y-1.5 flex-1 flex flex-col min-h-0">
            ${brWinnerTransferBanner}
            <div class="flex items-center justify-between">
              <span class="font-classical text-xs font-black text-emerald-300 uppercase">Step 4: Play Cards</span>
              <span class="text-[10px] font-bold text-slate-300">${playedCount} / 4 Used</span>
            </div>
            ${cardsHtml}
          </div>
          ${isBR
            ? `<div class="text-[9.5px] text-amber-200/80 text-center font-semibold mt-1">Max 4 cards played per turn.</div>`
            : `<button onclick="dispatchMatchAction({ kind: 'next_phase' })" style="background:${pColor}; color:${pTextColor};" class="w-full py-2 rounded-xl font-classical font-black text-xs uppercase tracking-wider cursor-pointer shadow shrink-0">Finish Turn →</button>`}
        `;
      }
    }

    function handlePlayCardClick(uid, cardId) {
      playEffect('select');
      if (isBattleRoyal()) {
        if (cardId === 'dice_plus') {
          dispatchMatchAction({ kind: 'select_card_to_play', uid });
        } else {
          localBrUi.pendingCard = { uid, cardId };
          renderMatchScreen();
        }
        return;
      }
      dispatchMatchAction({ kind: 'select_card_to_play', uid });
    }

    // ==================== WAR MODAL RENDERING (RIGHT-SIDE POPUP) & STEPPER CONTROLS ====================
    let onlineWarDecisionInterval = null;

    function stopOnlineWarDecisionTimer() {
      if (onlineWarDecisionInterval) {
        clearInterval(onlineWarDecisionInterval);
        onlineWarDecisionInterval = null;
      }
      if (matchState && matchState.brTimer) {
        matchState.brTimer.warLastTickAt = null;
      }
    }

    function startOnlineWarDecisionTimer() {
      stopOnlineWarDecisionTimer();
      // War selection timer removed: players may take as much time as needed to commit forces.
    }

    function handleOnlineWarDecisionTimeout() {
      if (!matchState || !matchState.warContext) return;
      if (isBattleRoyal()) {
        handleBrWarDecisionTimeout();
        return;
      }
      const wc = matchState.warContext;
      const targetT = matchState.territories[wc.targetId];
      if (!targetT) return;
      const totalAtk = Object.values(wc.commits || {}).reduce((s, n) => s + (Number(n) || 0), 0);
      if (totalAtk <= 0) {
        addMatchLog(`⏱ War 30s timer expired in ${targetT.name} with 0 attackers.`);
        matchState.warContext = null;
        resetWarModalBoxLayout();
        document.getElementById('war-modal').classList.add('hidden');
      } else {
        addMatchLog(`⏱ Simultaneous 30s war timer expired — committed forces engage!`);
        wc.atkConfirmed = true;
        const pending = [...(wc.pendingDefenders || [])];
        pending.forEach(defId => {
          const fCommits = (wc.defCommitsByFaith && wc.defCommitsByFaith[defId]) || {};
          const mergedDef = Object.assign({}, fCommits);
          const inCountry = targetT.worshippers[defId] || 0;
          if (inCountry > 0) mergedDef[wc.targetId] = inCountry;
          wc.defCommitsByFaith[defId] = mergedDef;
          if (wc.defConfirmedByFaith) wc.defConfirmedByFaith[defId] = true;
        });
        wc.pendingDefenders = [];
        wc.step = 'animating';
        buildWarDuelSequence(wc);
        setTimeout(stepWarAnimation, 120);
      }
      if (appState.mode === 'online-host') broadcastMatchState();
      renderMatchScreen();
    }

    function resetWarModalBoxLayout() {
      stopOnlineWarDecisionTimer();
      const modal = document.getElementById('war-modal');
      const box = document.getElementById('war-modal-box');
      if (modal) {
        modal.className = 'hidden pointer-events-none absolute inset-x-0 top-[11%] bottom-[11%] z-50 flex items-stretch justify-end px-2.5 py-1.5';
      }
      if (box) {
        box.className = 'pointer-events-auto w-[27%] h-full rounded-xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-red-500/85 p-2.5 flex flex-col justify-between shadow-2xl overflow-hidden';
      }
    }

    function applyRightSidebarWarLayout() {
      const modal = document.getElementById('war-modal');
      const box = document.getElementById('war-modal-box');
      if (modal) {
        modal.className = 'pointer-events-none absolute inset-x-0 top-[11%] bottom-[11%] z-50 flex items-stretch justify-end px-2.5 py-1.5';
      }
      if (box) {
        box.className = 'pointer-events-auto w-[27%] h-full rounded-xl bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border-2 border-red-500/85 p-2.5 flex flex-col justify-between shadow-2xl overflow-hidden';
      }
    }

    function renderWarModal() {
      const modal = document.getElementById('war-modal');
      const box = document.getElementById('war-modal-box');
      if (!matchState || !matchState.warContext || matchState.warContext.step === 'mini_turn_move' || matchState.warContext.step === 'attacker_confirm_battle') {
        if (matchState && matchState.warContext && matchState.warContext.step === 'attacker_confirm_battle') {
          // Let it fall through to render attacker confirm panel below
        } else {
          resetWarModalBoxLayout();
          modal.classList.add('hidden');
          return;
        }
      }

      const isBR = isBattleRoyal();
      const isOnline = appState.mode !== 'offline';
      applyRightSidebarWarLayout();
      modal.classList.remove('hidden');

      const wc = matchState.warContext;
      const targetT = matchState.territories[wc.targetId];
      const atkP = matchState.players[wc.attackerId];
      if (!targetT || !atkP) {
        resetWarModalBoxLayout();
        modal.classList.add('hidden');
        return;
      }
      const countryName = targetT.name.toUpperCase();
      const warSecs = (matchState.brTimer && typeof matchState.brTimer.warRemainingMs === 'number')
        ? Math.ceil(matchState.brTimer.warRemainingMs / 1000)
        : (wc.warDeadlineAt ? Math.max(0, Math.ceil((wc.warDeadlineAt - Date.now()) / 1000)) : 30);

      const defenderNames = (wc.defendingFaiths || []).map(fid =>
        fid === 0 ? getFaithDisplayName(0, targetT) : (matchState.players[fid] ? matchState.players[fid].name : 'Defender')
      ).join(', ');

      const timerBadge = '';

      if (wc.step === 'simultaneous') {
        const localId = appState.localPlayerId;
        const isAttackerView = localId === wc.attackerId;
        const pendingDefs = wc.pendingDefenders || [];
        const activeDefId = pendingDefs.includes(localId) ? localId : null;
        const isDefenderView = Boolean(activeDefId);

        const inTargetCount = targetT.worshippers[wc.attackerId] || 0;
        const atkTerrs = getEligibleAttackerTerritories(wc.targetId, wc.attackerId);
        const adjAtkCount = getSelectedAdjacentTerritoriesCount(wc.commits, wc.targetId);
        const totalCommitted = Object.values(wc.commits || {}).reduce((s, n) => s + (Number(n) || 0), 0);

        const targetAutoRow = inTargetCount > 0 ? `
          <div class="flex items-center justify-between bg-red-950/50 border border-red-500/50 px-2 py-1 rounded">
            <span class="text-[10px] font-bold text-red-200 truncate">${escapeHtml(targetT.name)} (At War)</span>
            <span class="px-1.5 py-0.5 bg-red-600/80 text-white text-[9.5px] font-black rounded">${inTargetCount}</span>
          </div>
        ` : '';

        const attackerWindowHtml = isAttackerView ? `
          <div class="flex-1 min-h-0 flex flex-col justify-between bg-slate-950/85 border border-red-500/50 rounded-lg p-2 gap-1">
            <div class="flex items-center justify-between border-b border-slate-800 pb-1">
              <span class="text-[10px] font-classical font-black text-red-400">⚔ ATTACK (${escapeHtml(atkP.name)})</span>
              <span class="text-[9px] font-bold text-amber-300">Adj: ${adjAtkCount}/4</span>
            </div>
            <div class="space-y-1 flex-1 overflow-y-auto pr-0.5">
              ${targetAutoRow}
              ${atkTerrs.map(at => {
                const maxCommit = Math.max(0, (at.worshippers[wc.attackerId] || 0) - 1);
                const cur = (wc.commits && wc.commits[at.id]) || 0;
                const disablePlus = cur >= maxCommit || (cur === 0 && adjAtkCount >= 4);
                return `
                  <div class="flex items-center justify-between bg-slate-900/95 border border-slate-800 px-2 py-1 rounded">
                    <span class="text-[10px] font-bold text-white truncate">${escapeHtml(at.name)} <span class="text-slate-400">(${cur}/${maxCommit})</span></span>
                    <div class="flex items-center gap-1 shrink-0">
                      <button onclick="adjustWarCommit('atk', '${at.id}', -1, ${maxCommit})" ${cur <= 0 ? 'disabled' : ''} class="w-5 h-5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-[11px] font-black rounded cursor-pointer">-</button>
                      <span class="w-4 text-center text-[10px] font-black text-amber-300">${cur}</span>
                      <button onclick="adjustWarCommit('atk', '${at.id}', 1, ${maxCommit})" ${disablePlus ? 'disabled' : ''} class="w-5 h-5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-[11px] font-black rounded cursor-pointer">+</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-800 gap-1">
              ${wc.atkConfirmed
                ? `<div class="w-full py-1.5 px-2 rounded bg-emerald-950/70 border border-emerald-500/60 text-emerald-200 text-[10px] font-black text-center uppercase">✓ Attack Confirmed (${totalCommitted}) — Waiting for Battle</div>`
                : `<button onclick="dispatchMatchAction({ kind: 'cancel_war' })" class="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 text-slate-200 text-[10px] font-bold cursor-pointer">Cancel</button>
                   <button onclick="dispatchMatchAction({ kind: 'commit_attackers', commits: matchState.warContext.commits })"
                     ${totalCommitted <= 0 ? 'disabled' : ''}
                     class="px-2.5 py-1 rounded bg-gradient-to-r from-red-600 to-red-500 disabled:opacity-40 text-white font-classical font-black text-[10px] uppercase cursor-pointer">
                     Confirm (${totalCommitted}) →
                   </button>`
              }
            </div>
          </div>
        ` : '';

        let defenderWindowHtml = '';
        if (isDefenderView && activeDefId !== null && activeDefId !== undefined) {
          const defP = matchState.players[activeDefId] || { id: activeDefId, name: activeDefId === 0 ? getFaithDisplayName(0, targetT) : 'Defender', color: { hex: '#e2e8f0' } };
          const inCountryCount = targetT.worshippers[activeDefId] || 0;
          const adjDefTerrs = getEligibleAdjacentDefenderTerritories(wc.targetId, activeDefId);
          const fCommits = (wc.defCommitsByFaith && wc.defCommitsByFaith[activeDefId]) || {};
          const adjDefCount = getSelectedAdjacentTerritoriesCount(fCommits, wc.targetId);
          const totalDef = Object.values(fCommits).reduce((s, n) => s + (Number(n) || 0), 0);
          const isDefConfirmed = Boolean(wc.defConfirmedByFaith && wc.defConfirmedByFaith[activeDefId]);

          const targetDefAutoRow = inCountryCount > 0 ? `
            <div class="flex items-center justify-between bg-sky-950/50 border border-sky-500/50 px-2 py-1 rounded">
              <span class="text-[10px] font-bold text-sky-200 truncate">${escapeHtml(targetT.name)} (At War)</span>
              <span class="px-1.5 py-0.5 bg-sky-600/80 text-white text-[9.5px] font-black rounded">${inCountryCount}</span>
            </div>
          ` : '';

          defenderWindowHtml = `
            <div class="flex-1 min-h-0 flex flex-col justify-between bg-slate-950/85 border border-sky-500/50 rounded-lg p-2 gap-1">
              <div class="flex items-center justify-between border-b border-slate-800 pb-1">
                <span class="text-[10px] font-classical font-black text-sky-300">🛡 DEFEND (${escapeHtml(defP.name)})</span>
                <span class="text-[9px] font-bold text-amber-300">Adj: ${adjDefCount}/4</span>
              </div>
              <div class="space-y-1 flex-1 overflow-y-auto pr-0.5">
                ${targetDefAutoRow}
                ${adjDefTerrs.map(dt => {
                  const maxDef = Math.max(0, (dt.worshippers[activeDefId] || 0) - 1);
                  const cur = fCommits[dt.id] || 0;
                  const disablePlus = cur >= maxDef || (cur === 0 && adjDefCount >= 4);
                  return `
                    <div class="flex items-center justify-between bg-slate-900/95 border border-slate-800 px-2 py-1 rounded">
                      <span class="text-[10px] font-bold text-white truncate">${escapeHtml(dt.name)} <span class="text-slate-400">(${cur}/${maxDef})</span></span>
                      <div class="flex items-center gap-1 shrink-0">
                        <button onclick="adjustWarCommit('def', '${dt.id}', -1, ${maxDef}, ${activeDefId})" ${cur <= 0 ? 'disabled' : ''} class="w-5 h-5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-[11px] font-black rounded cursor-pointer">-</button>
                        <span class="w-4 text-center text-[10px] font-black text-amber-300">${cur}</span>
                        <button onclick="adjustWarCommit('def', '${dt.id}', 1, ${maxDef}, ${activeDefId})" ${disablePlus ? 'disabled' : ''} class="w-5 h-5 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-[11px] font-black rounded cursor-pointer">+</button>
                      </div>
                    </div>
                  `;
                }).join('')}
              </div>
              <div class="flex items-center justify-between pt-1 border-t border-slate-800 gap-1">
                ${isDefConfirmed
                  ? `<div class="w-full py-1.5 px-2 rounded bg-sky-950/70 border border-sky-400/60 text-sky-200 text-[10px] font-black text-center uppercase">✓ Defense Confirmed (${totalDef}) — Waiting for Battle</div>`
                  : `${isBR ? `<button onclick="dispatchMatchAction({ kind: 'flee_war', defenderId: ${activeDefId} })" class="px-2 py-1 rounded bg-red-900 hover:bg-red-800 border border-red-400 text-white font-classical font-black text-[9.5px] uppercase cursor-pointer">🏃 Flee</button>` : '<div></div>'}
                     <button onclick="dispatchMatchAction({ kind: 'commit_defenders', defenderId: ${activeDefId}, defCommits: matchState.warContext.defCommitsByFaith[${activeDefId}] })"
                       class="px-2.5 py-1 rounded bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-[10px] uppercase cursor-pointer">
                       Confirm (${totalDef}) ⚔
                     </button>`
                }
              </div>
            </div>
          `;
        }

        const bodyHtml = (attackerWindowHtml || defenderWindowHtml)
          ? `<div class="flex-1 min-h-0 flex flex-col gap-1.5 overflow-hidden">${attackerWindowHtml}${defenderWindowHtml}</div>`
          : `<div class="flex-1 flex flex-col items-center justify-center text-center space-y-1.5 p-2">
               <div class="text-2xl">⚔🛡</div>
               <div class="font-classical text-xs font-bold text-amber-300">${escapeHtml(atkP.name)} vs ${escapeHtml(defenderNames)}</div>
               <p class="text-[10.5px] text-slate-400">Marshaling forces simultaneously (max 30s)...</p>
             </div>`;

        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-1.5 shrink-0 gap-1">
            <div class="min-w-0">
              <h3 class="font-mythic text-sm font-black text-red-400 truncate">⚔ WAR: ${escapeHtml(countryName)}</h3>
              <div class="text-[9.5px] font-bold text-slate-300 truncate">${escapeHtml(atkP.name)} vs ${escapeHtml(defenderNames)}</div>
            </div>
            ${timerBadge}
          </div>
          ${bodyHtml}
        `;
        return;
      } else if (wc.step === 'select_attackers') {
        const inTargetCount = targetT.worshippers[wc.attackerId] || 0;
        const atkTerrs = getEligibleAttackerTerritories(wc.targetId, wc.attackerId);
        const adjAtkCount = getSelectedAdjacentTerritoriesCount(wc.commits, wc.targetId);
        const totalCommitted = Object.values(wc.commits).reduce((s, n) => s + (Number(n) || 0), 0);

        const targetAutoRow = inTargetCount > 0 ? `
          <div class="flex items-center justify-between bg-red-950/60 border-2 border-red-500/60 px-3 py-2 rounded-lg">
            <span class="text-lg font-extrabold text-red-100 truncate">${escapeHtml(targetT.name)} (At War)</span>
            <span class="px-2.5 py-0.5 bg-red-600 text-white text-lg font-black rounded">${inTargetCount}</span>
          </div>
        ` : '';

        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <div class="min-w-0">
              <h3 class="font-mythic text-2xl font-black text-red-400 truncate">⚔ ${escapeHtml(countryName)}</h3>
              <div class="text-sm font-bold text-slate-200 truncate">${escapeHtml(atkP.name)} • Adj: ${adjAtkCount}/4</div>
            </div>
          </div>
          <p class="text-base text-slate-200 font-semibold leading-snug shrink-0">Select attacking forces (up to 4 adjacent):</p>
          <div class="space-y-1.5 flex-1 overflow-y-auto pr-0.5">
            ${targetAutoRow}
            ${atkTerrs.map(at => {
              const maxCommit = Math.max(0, (at.worshippers[wc.attackerId] || 0) - 1);
              const cur = wc.commits[at.id] || 0;
              const disablePlus = cur >= maxCommit || (cur === 0 && adjAtkCount >= 4);
              return `
                <div class="flex items-center justify-between bg-slate-950/95 border border-slate-700 px-2.5 py-2 rounded-lg">
                  <span class="text-lg font-bold text-white truncate">${escapeHtml(at.name)} <span class="text-slate-300 text-base">(${cur}/${maxCommit})</span></span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button onclick="adjustWarCommit('atk', '${at.id}', -1, ${maxCommit})" ${cur <= 0 ? 'disabled' : ''} class="w-8 h-8 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xl font-black rounded cursor-pointer">-</button>
                    <span class="w-7 text-center text-xl font-black text-amber-300">${cur}</span>
                    <button onclick="adjustWarCommit('atk', '${at.id}', 1, ${maxCommit})" ${disablePlus ? 'disabled' : ''} class="w-8 h-8 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xl font-black rounded cursor-pointer">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex flex-col gap-1.5 pt-2 border-t border-slate-800 shrink-0">
            <button onclick="dispatchMatchAction({ kind: 'commit_attackers', commits: matchState.warContext.commits })"
              ${totalCommitted <= 0 ? 'disabled' : ''}
              class="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-red-500 disabled:opacity-40 text-white font-classical font-black text-lg uppercase tracking-wider cursor-pointer shadow-lg">
              LOCK IN ATTACK (${totalCommitted}) →
            </button>
            <button onclick="dispatchMatchAction({ kind: 'cancel_war' })" class="w-full py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-sm font-bold cursor-pointer">Cancel</button>
          </div>
        `;
      } else if (wc.step === 'select_defenders') {
        const curDefId = isOnline
          ? appState.localPlayerId
          : wc.defendingFaiths[wc.currentDefenderIdx];
        const defP = matchState.players[curDefId] || { id: curDefId, name: 'Defender', color: { hex: '#e2e8f0' } };
        const inCountryCount = targetT.worshippers[curDefId] || 0;
        const adjDefTerrs = getEligibleAdjacentDefenderTerritories(wc.targetId, curDefId);
        const fCommits = wc.defCommitsByFaith[curDefId] || {};
        const adjDefCount = getSelectedAdjacentTerritoriesCount(fCommits, wc.targetId);
        const totalDef = Object.values(fCommits).reduce((s, n) => s + (Number(n) || 0), 0);

        const targetDefAutoRow = inCountryCount > 0 ? `
          <div class="flex items-center justify-between bg-sky-950/60 border-2 border-sky-500/60 px-3 py-2 rounded-lg">
            <span class="text-lg font-extrabold text-sky-100 truncate">${escapeHtml(targetT.name)} (At War)</span>
            <span class="px-2.5 py-0.5 bg-sky-600 text-white text-lg font-black rounded">${inCountryCount}</span>
          </div>
        ` : '';

        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <div class="min-w-0">
              <h3 class="font-mythic text-2xl font-black text-amber-300 truncate">🛡 ${escapeHtml(countryName)}</h3>
              <div class="text-sm font-bold text-sky-300 truncate">${escapeHtml(defP.name)} • Adj: ${adjDefCount}/4</div>
            </div>
          </div>
          <p class="text-base text-slate-200 font-semibold leading-snug shrink-0">Select defending forces (up to 4 adjacent):</p>
          <div class="space-y-1.5 flex-1 overflow-y-auto pr-0.5">
            ${targetDefAutoRow}
            ${adjDefTerrs.map(dt => {
              const maxDef = Math.max(0, (dt.worshippers[curDefId] || 0) - 1);
              const cur = fCommits[dt.id] || 0;
              const disablePlus = cur >= maxDef || (cur === 0 && adjDefCount >= 4);
              return `
                <div class="flex items-center justify-between bg-slate-950/95 border border-slate-700 px-2.5 py-2 rounded-lg">
                  <span class="text-lg font-bold text-white truncate">${escapeHtml(dt.name)} <span class="text-slate-300 text-base">(${cur}/${maxDef})</span></span>
                  <div class="flex items-center gap-1.5 shrink-0">
                    <button onclick="adjustWarCommit('def', '${dt.id}', -1, ${maxDef})" ${cur <= 0 ? 'disabled' : ''} class="w-8 h-8 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xl font-black rounded cursor-pointer">-</button>
                    <span class="w-7 text-center text-xl font-black text-amber-300">${cur}</span>
                    <button onclick="adjustWarCommit('def', '${dt.id}', 1, ${maxDef})" ${disablePlus ? 'disabled' : ''} class="w-8 h-8 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 text-white text-xl font-black rounded cursor-pointer">+</button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <div class="flex flex-col gap-1.5 pt-2 border-t border-slate-800 shrink-0">
            <button onclick="dispatchMatchAction({ kind: 'commit_defenders', defenderId: ${curDefId}, defCommits: matchState.warContext.defCommitsByFaith[${curDefId}] })"
              class="w-full py-3 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-lg uppercase tracking-wider cursor-pointer shadow-lg">
              LOCK IN DEFENSE (${totalDef}) ⚔
            </button>
            ${isBR ? `
              <button onclick="dispatchMatchAction({ kind: 'flee_war', defenderId: ${curDefId} })"
                class="w-full py-1.5 rounded-lg bg-red-900 hover:bg-red-800 border border-red-400 text-white font-classical font-black text-sm uppercase cursor-pointer">
                🏃 Flee
              </button>
            ` : ''}
          </div>
        `;
      } else if (wc.step === 'attacker_confirm_battle') {
        const isLocalAtk = appState.mode === 'offline' || Number(appState.localPlayerId) === Number(wc.attackerId);
        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-2 shrink-0">
            <div class="min-w-0">
              <h3 class="font-mythic text-xl font-black text-red-400 truncate">⚔ ${escapeHtml(countryName)}</h3>
              <div class="text-xs font-bold text-slate-200 truncate">All defenders ready</div>
            </div>
          </div>
          <p class="text-xs text-slate-200 leading-snug shrink-0">
            ${isLocalAtk
              ? 'All defending mini-turns are complete. Confirm to begin the battle!'
              : `Waiting for ${escapeHtml(atkP.name)} to confirm battle...`}
          </p>
          <div class="flex flex-col gap-1.5 pt-2 border-t border-slate-800 shrink-0">
            ${isLocalAtk
              ? `<button onclick="dispatchMatchAction({ kind: 'attacker_confirm_battle' })" class="w-full py-3 rounded-xl bg-gradient-to-r from-red-600 to-amber-500 text-slate-950 font-classical font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg">
                   Confirm Battle ⚔
                 </button>`
              : `<div class="w-full py-2 px-2 rounded-xl bg-slate-900 border border-red-500/40 text-red-200 text-xs font-bold text-center">
                   Waiting for ${escapeHtml(atkP.name)}...
                 </div>`
            }
          </div>
        `;
        return;
      } else if (wc.step === 'animating') {
        const attackerWon = wc.atkUnits.filter(u => u.status !== 'dead').length > 0;
        const atkColor = atkP.color.hex;
        const atkTextColor = (atkP.color && atkP.color.name === 'Yellow') ? '#090d16' : '#ffffff';
        const ld = wc.lastDuel;

        if (isOnline && wc.duelStage === 'complete') {
          const reqDefs = wc.defenderAckRequired || [];
          const doneDefs = wc.defenderAckDone || [];
          const isPendingDef = reqDefs.includes(appState.localPlayerId) && !doneDefs.includes(appState.localPlayerId);
          if (!isPendingDef && appState.localPlayerId !== wc.attackerId) {
            modal.classList.add('hidden');
            return;
          }
        }

        // Group attacking forces in columns by territory of origin
        const atkGroups = {};
        (wc.atkUnits || []).forEach(u => {
          if (!atkGroups[u.originId]) atkGroups[u.originId] = { name: u.originName, units: [] };
          atkGroups[u.originId].units.push(u);
        });

        // Group defending forces in columns by territory of origin
        const defGroups = {};
        (wc.defUnits || []).forEach(u => {
          if (!defGroups[u.originId]) defGroups[u.originId] = { name: u.originName, units: [] };
          defGroups[u.originId].units.push(u);
        });

        const totalAliveAtk = (wc.atkUnits || []).filter(u => u.status !== 'dead').length;
        const totalAliveDef = (wc.defUnits || []).filter(u => u.status !== 'dead').length;

        const currentDefUnit = ld ? (wc.defUnits || []).find(u => u.uid === ld.defUid) : null;
        const activeDefColor = currentDefUnit ? currentDefUnit.colorHex : '#0284c7';
        const activeDefTextColor = (activeDefColor === '#ffffff' || activeDefColor === '#e2e8f0' || activeDefColor === '#eab308') ? '#090d16' : '#ffffff';

        const renderToken = (u, sideColor) => {
          if (u.status === 'dueling') {
            return `<span title="${escapeHtml(u.originName)} — Fighting" class="duel-token-active inline-flex items-center justify-center w-5 h-5 rounded-full border-2 border-yellow-300 text-[9px] font-black text-slate-950" style="background:${sideColor}">⚔</span>`;
          }
          if (u.status === 'dead') {
            const isJustDied = ld && (ld.atkUid === u.uid || ld.defUid === u.uid);
            const cls = isJustDied ? 'skull-loser-popup' : 'skull-dead-static';
            return `<span title="${escapeHtml(u.originName)} — Defeated" class="${cls} inline-flex items-center justify-center w-5 h-5 rounded-full border border-red-500/70 bg-red-950/80 text-xs leading-none">💀</span>`;
          }
          return `<span title="${escapeHtml(u.originName)}${u.isHoly ? ' (Holy Warrior)' : ''}" class="inline-flex items-center justify-center w-5 h-5 rounded-full border border-slate-950 shadow text-[10px] font-black ${u.isHoly ? 'text-yellow-300' : 'text-slate-950'}" style="background:${sideColor}">${u.isHoly ? '★' : (u.status === 'won' ? '✓' : '')}</span>`;
        };

        const atkCols = Object.values(atkGroups);
        const atkTopHtml = atkCols.length > 0
          ? `<div class="grid gap-1" style="grid-template-columns: repeat(${Math.min(atkCols.length, 5)}, minmax(0, 1fr));">
              ${atkCols.map(grp => `
                <div class="bg-slate-950/90 border border-red-500/35 rounded p-1 flex flex-col items-center min-w-0">
                  <div class="text-[8.5px] font-bold text-red-200 truncate w-full text-center border-b border-slate-800 pb-0.5 mb-1">${escapeHtml(grp.name)}</div>
                  <div class="grid grid-cols-2 place-items-center gap-0.5">
                    ${grp.units.map(u => renderToken(u, atkColor)).join('')}
                  </div>
                </div>
              `).join('')}
            </div>`
          : `<div class="text-[10px] text-slate-400 text-center py-2">No attackers</div>`;

        const defCols = Object.values(defGroups);
        const defBottomHtml = defCols.length > 0
          ? `<div class="grid gap-1" style="grid-template-columns: repeat(${Math.min(defCols.length, 5)}, minmax(0, 1fr));">
              ${defCols.map(grp => `
                <div class="bg-slate-950/90 border border-sky-500/35 rounded p-1 flex flex-col items-center min-w-0">
                  <div class="text-[8.5px] font-bold text-sky-200 truncate w-full text-center border-b border-slate-800 pb-0.5 mb-1">${escapeHtml(grp.name)}</div>
                  <div class="grid grid-cols-2 place-items-center gap-0.5">
                    ${grp.units.map(u => renderToken(u, u.colorHex)).join('')}
                  </div>
                </div>
              `).join('')}
            </div>`
          : `<div class="text-[10px] text-slate-400 text-center py-2">No defenders</div>`;

        const aDiceVal = ld ? ld.aRoll : '–';
        const dDiceVal = ld ? ld.dRoll : '–';

        const defCountsByFaith = {};
        (wc.defUnits || []).filter(u => u.status !== 'dead').forEach(u => {
          const fid = u.ownerId;
          if (!defCountsByFaith[fid]) {
            defCountsByFaith[fid] = {
              name: u.ownerName || (fid === 0 ? getFaithDisplayName(0, targetT) : 'Defender'),
              color: u.colorHex || '#e2e8f0',
              count: 0
            };
          }
          defCountsByFaith[fid].count += 1;
        });
        const defFaithEntries = Object.values(defCountsByFaith);
        const defRightBoxHtml = `
          <div class="flex flex-col items-center justify-center px-2 py-1.5 rounded-lg bg-slate-900 border-2 border-slate-600 min-w-[60px] gap-1">
            <div class="text-[8px] uppercase font-black text-slate-300 leading-none">Def</div>
            ${defFaithEntries.length > 0
              ? defFaithEntries.map(df => {
                  const fg = (df.color === '#ffffff' || df.color === '#e2e8f0' || df.color === '#eab308') ? '#090d16' : '#ffffff';
                  return `<div class="w-full px-2 py-0.5 rounded text-center font-classical text-xl font-black leading-tight" style="background:${df.color}; color:${fg};">${df.count}</div>`;
                }).join('')
              : `<div class="font-classical text-xl font-black text-white leading-tight">0</div>`
            }
          </div>
        `;
        const atkLeftBoxHtml = `
          <div class="flex flex-col items-center justify-center px-2.5 py-1.5 rounded-lg border-2 border-white/60 min-w-[60px]" style="background:${atkColor}; color:${atkTextColor};">
            <div class="text-[8px] uppercase font-black leading-none opacity-90">Atk</div>
            <div class="font-classical text-xl font-black leading-tight">${totalAliveAtk}</div>
          </div>
        `;

        const showSwords = wc.duelStage === 'winner_swords' && ld;
        const swordsSvg = `<svg viewBox="0 0 48 48" class="w-10 h-10 text-amber-300 drop-shadow-[0_0_8px_rgba(250,204,21,0.95)]" fill="none" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M9 9 L39 39 M39 9 L9 39"/><path d="M13 21 L21 13 M35 21 L27 13"/></svg>`;
        const atkSwordOverlay = (showSwords && (ld.winnerSide === 'atk' || ld.winnerSide === 'both'))
          ? `<div class="crossed-swords-300ms absolute left-1/2 -top-5 z-20">${swordsSvg}</div>` : '';
        const defSwordOverlay = (showSwords && (ld.winnerSide === 'def' || ld.winnerSide === 'both'))
          ? `<div class="crossed-swords-300ms absolute left-1/2 -top-5 z-20">${swordsSvg}</div>` : '';

        const atkLostNormal = Boolean(showSwords && ld && !ld.holyClash && !ld.bothDie && ld.winnerSide === 'def');
        const defLostNormal = Boolean(showSwords && ld && !ld.holyClash && !ld.bothDie && ld.winnerSide === 'atk');
        let atkDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-white/80 shadow-lg flex items-center justify-center font-classical text-2xl font-black" style="background:${atkLostNormal ? '#450a0a' : atkColor}; color:${atkLostNormal ? '#fca5a5' : atkTextColor};">${atkLostNormal ? '💀' : aDiceVal}</div>`;
        let defDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-white/80 shadow-lg flex items-center justify-center font-classical text-2xl font-black" style="background:${defLostNormal ? '#450a0a' : activeDefColor}; color:${defLostNormal ? '#fca5a5' : activeDefTextColor};">${defLostNormal ? '💀' : dDiceVal}</div>`;

        if (ld && ld.holyVsHoly) {
          const isMorph = wc.duelStage === 'winner_swords';
          atkDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-amber-300 bg-slate-900 flex items-center justify-center text-2xl ${isMorph ? 'holy-star-morph' : 'text-yellow-300'}">${isMorph ? '💀' : '★'}</div>`;
          defDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-amber-300 bg-slate-900 flex items-center justify-center text-2xl ${isMorph ? 'holy-star-morph' : 'text-yellow-300'}">${isMorph ? '💀' : '★'}</div>`;
        } else if (ld && ld.atkHolyClash) {
          const isMorph = wc.duelStage === 'winner_swords';
          atkDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-amber-300 bg-slate-900 flex items-center justify-center text-2xl ${isMorph ? 'holy-star-morph' : 'text-yellow-300'}">${isMorph ? '💀' : '★'}</div>`;
          defDiceContent = `<div class="px-1.5 h-11 rounded-lg border-2 border-red-500/80 bg-red-950/90 flex items-center justify-center gap-0.5 text-sm">💀💀💀</div>`;
        } else if (ld && ld.defHolyClash) {
          const isMorph = wc.duelStage === 'winner_swords';
          atkDiceContent = `<div class="px-1.5 h-11 rounded-lg border-2 border-red-500/80 bg-red-950/90 flex items-center justify-center gap-0.5 text-sm">💀💀💀</div>`;
          defDiceContent = `<div class="w-11 h-11 rounded-lg border-2 border-amber-300 bg-slate-900 flex items-center justify-center text-2xl ${isMorph ? 'holy-star-morph' : 'text-yellow-300'}">${isMorph ? '💀' : '★'}</div>`;
        }

        const middleBannerHtml = `
          <div class="bg-slate-950/95 border border-amber-500/50 rounded-xl px-2 py-2 shrink-0">
            <div class="flex items-center justify-between gap-1.5">
              ${atkLeftBoxHtml}

              <!-- Center: Large dice numbers / Holy Warrior star-to-skull morph + 0.3s crossed swords -->
              <div class="flex items-center justify-center gap-1.5">
                <div class="relative flex flex-col items-center">
                  ${atkDiceContent}
                  ${atkSwordOverlay}
                  <span class="text-[8px] font-bold text-red-300 uppercase mt-0.5">Atk Roll</span>
                </div>
                <span class="text-[10px] font-black text-amber-400">VS</span>
                <div class="relative flex flex-col items-center">
                  ${defDiceContent}
                  ${defSwordOverlay}
                  <span class="text-[8px] font-bold text-sky-300 uppercase mt-0.5">Def Roll</span>
                </div>
              </div>

              ${defRightBoxHtml}
            </div>
            <div class="text-[9.5px] text-center font-semibold text-amber-200 mt-1 truncate">
              ${wc.duelStage === 'complete'
                ? (attackerWon ? `⚔ ${escapeHtml(atkP.name)} conquers ${escapeHtml(targetT.name)}!` : `🛡 Defenders hold ${escapeHtml(targetT.name)}!`)
                : (ld ? escapeHtml(ld.phaseText) : '1v1 D10 • Ties favour defender')}
            </div>
          </div>
        `;

        box.innerHTML = `
          <div class="flex items-center justify-between border-b border-slate-800 pb-1 shrink-0">
            <h3 class="font-mythic text-xs font-black text-amber-300 truncate">⚔ ${escapeHtml(countryName)}</h3>
            <span class="text-[9px] font-bold text-slate-400">D10 (Tie → Def)</span>
          </div>

          <!-- Top side: Attacking forces in columns by territory of origin -->
          <div class="flex-1 min-h-0 overflow-y-auto">
            <div class="text-[8.5px] font-black uppercase text-red-400 mb-0.5">Attackers (${escapeHtml(atkP.name)})</div>
            ${atkTopHtml}
          </div>

          <!-- Middle: Total Defending (Left) | Rolled Dice (Center) | Total Attacking (Right) -->
          ${middleBannerHtml}

          <!-- Bottom side: Defending forces in columns by territory of origin -->
          <div class="flex-1 min-h-0 overflow-y-auto">
            <div class="text-[8.5px] font-black uppercase text-sky-300 mb-0.5">Defenders (${escapeHtml(defenderNames)})</div>
            ${defBottomHtml}
          </div>

          ${(() => {
            if (wc.duelStage !== 'complete') return '';
            const deadByFaith = {};
            [...(wc.atkUnits || []), ...(wc.defUnits || [])].forEach(u => {
              const fid = Number(u.ownerId);
              if (!deadByFaith[fid]) {
                const name = fid === 0
                  ? getFaithDisplayName(0, targetT)
                  : ((matchState.players[fid] && matchState.players[fid].name) || u.ownerName || `Player ${fid}`);
                const color = fid === 0 ? '#e2e8f0' : ((matchState.players[fid] && matchState.players[fid].color.hex) || u.colorHex || '#e2e8f0');
                deadByFaith[fid] = { name, color, count: 0 };
              }
              if (u.status === 'dead') deadByFaith[fid].count += 1;
            });
            const entries = Object.values(deadByFaith);
            if (entries.length === 0) return '';
            return `
              <div class="p-3 rounded-xl bg-rose-950/80 border-2 border-rose-400 shrink-0 space-y-2" style="font-size:18px; line-height:1.25;">
                <div class="font-black uppercase tracking-wider text-rose-200 text-center" style="font-size:16px;">💀 Casualties by Faith</div>
                <div class="flex flex-wrap gap-2 justify-center">
                  ${entries.map(e => {
                    const fg = (e.color === '#ffffff' || e.color === '#e2e8f0' || e.color === '#eab308') ? '#090d16' : '#ffffff';
                    return `<span class="px-4 py-2 rounded-xl font-black border-2 border-slate-950 shadow-lg" style="background:${e.color}; color:${fg}; font-size:20px;">${escapeHtml(e.name)}: ${e.count} 💀</span>`;
                  }).join('')}
                </div>
              </div>
            `;
          })()}

          ${(() => {
            if (wc.duelStage !== 'complete') {
              return `
                <button disabled class="w-full py-2 rounded-xl bg-slate-800 opacity-50 text-slate-300 font-classical font-black text-xs uppercase tracking-wider shrink-0">
                  Battle in Progress...
                </button>
              `;
            }
            const reqDefs = wc.defenderAckRequired || [];
            const doneDefs = wc.defenderAckDone || [];
            const pendingDefs = reqDefs.filter(id => !doneDefs.includes(id));
            const localId = appState.localPlayerId;
            const isLocalDefender = isOnline && reqDefs.includes(localId);
            const localAlreadyAcked = doneDefs.includes(localId);

            if (isOnline && isLocalDefender && !localAlreadyAcked) {
              return `
                <button onclick="acknowledgeWarEnd(${localId})"
                  class="w-full py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-amber-500 text-slate-950 font-classical font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg shrink-0">
                  Acknowledge War End
                </button>
              `;
            }
            if (isOnline && pendingDefs.length > 0) {
              return `
                <div class="w-full py-2 px-2 rounded-xl bg-slate-900 border border-sky-500/40 text-sky-200 text-xs font-bold text-center shrink-0">
                  Waiting for defender(s) to acknowledge war end...
                </div>
              `;
            }
            return `
              <button onclick="closeWarModalAndFinish()"
                class="w-full py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-classical font-black text-sm uppercase tracking-wider cursor-pointer shadow-lg shrink-0">
                Finish &amp; Return to Move
              </button>
            `;
          })()}
        `;
      }
    }

    function finishDefenderMiniMove(defId) {
      const wc = matchState && matchState.warContext;
      if (!wc || wc.step !== 'defender_mini_move') return;
      playEffect('confirmed');
      if (appState.mode === 'online-client') {
        broadcastNetworkMsg({
          type: 'MATCH_ACTION',
          playerId: appState.localPlayerId,
          action: { kind: 'finish_defender_mini_move', defenderId: Number(defId) }
        });
        return;
      }
      wc.miniMoveOriginId = null;
      if (Array.isArray(wc.miniMoveQueue)) {
        wc.miniMoveQueue = wc.miniMoveQueue.filter(id => Number(id) !== Number(defId));
      }
      if (!Array.isArray(wc.miniMoveDone)) wc.miniMoveDone = [];
      if (!wc.miniMoveDone.includes(Number(defId))) wc.miniMoveDone.push(Number(defId));

      if (wc.miniMoveQueue && wc.miniMoveQueue.length > 0) {
        wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(Number(wc.miniMoveQueue[0])));
      } else {
        wc.step = 'select_defenders';
        const firstPending = (wc.pendingDefenders && wc.pendingDefenders[0]) || wc.defendingFaiths[0];
        wc.currentDefenderIdx = Math.max(0, wc.defendingFaiths.indexOf(Number(firstPending)));
      }
      if (appState.mode === 'online-host') broadcastMatchState();
      renderMatchScreen();
    }

    function adjustWarCommit(side, terrId, delta, maxVal, defIdOverride = null) {
      if (!matchState || !matchState.warContext) return;
      if (terrId === matchState.warContext.targetId) return;
      if (side === 'atk') {
        const mapObj = matchState.warContext.commits;
        const cur = mapObj[terrId] || 0;
        const next = Math.min(maxVal, Math.max(0, cur + delta));
        if (cur === 0 && next > 0 && getSelectedAdjacentTerritoriesCount(mapObj, matchState.warContext.targetId) >= 4) {
          showToast('Maximum 4 adjacent countries can join the attack.');
          return;
        }
        mapObj[terrId] = next;
      } else {
        const curDefId = (defIdOverride !== null && defIdOverride !== undefined)
          ? defIdOverride
          : (appState.mode !== 'offline'
              ? appState.localPlayerId
              : matchState.warContext.defendingFaiths[matchState.warContext.currentDefenderIdx]);
        if (!matchState.warContext.defCommitsByFaith[curDefId]) {
          matchState.warContext.defCommitsByFaith[curDefId] = {};
        }
        const mapObj = matchState.warContext.defCommitsByFaith[curDefId];
        const cur = mapObj[terrId] || 0;
        const next = Math.min(maxVal, Math.max(0, cur + delta));
        if (cur === 0 && next > 0 && getSelectedAdjacentTerritoriesCount(mapObj, matchState.warContext.targetId) >= 4) {
          showToast('Maximum 4 adjacent countries can join the defense.');
          return;
        }
        mapObj[terrId] = next;
      }
      playEffect('select');
      triggerWarTerritoryPulse(terrId);
      renderMatchMapHUD();
      renderWarModal();
      if (appState.mode === 'online-host') {
        broadcastMatchState();
      } else if (appState.mode === 'online-client') {
        const previewDefId = (defIdOverride !== null && defIdOverride !== undefined)
          ? defIdOverride
          : appState.localPlayerId;
        const previewCount = side === 'atk'
          ? (matchState.warContext.commits[terrId] || 0)
          : (((matchState.warContext.defCommitsByFaith || {})[previewDefId] || {})[terrId] || 0);
        broadcastNetworkMsg({
          type: 'WAR_COMMIT_PREVIEW',
          playerId: appState.localPlayerId,
          side,
          defenderId: previewDefId,
          terrId,
          count: previewCount
        });
      }
    }

    function adjustPostWarTransfer(originId, delta) {
      if (!matchState) return;
      const wc = (isBattleRoyal() && matchState.postWarWinnerContext)
        ? matchState.postWarWinnerContext
        : matchState.warContext;
      if (!wc) return;
      const isOnline = appState.mode !== 'offline';
      const moverId = isOnline ? appState.localPlayerId : wc.attackerId;
      const transfersMap = (isOnline && wc.postWarTransfersByPlayer && wc.postWarTransfersByPlayer[moverId])
        ? wc.postWarTransfersByPlayer[moverId]
        : wc.postWarTransfers;
      if (!transfersMap) return;
      const targetT = matchState.territories[wc.targetId];
      const ot = matchState.territories[originId];
      if (!targetT || !ot) return;

      const maxFromOrigin = Math.max(0, (ot.worshippers[moverId] || 0) - 1);
      const spaceInTarget = Math.max(0, 16 - getTerritoryTotalWorshippers(targetT));
      const cur = transfersMap[originId] || 0;
      const otherSelected = Object.entries(transfersMap)
        .filter(([k]) => k !== originId)
        .reduce((s, [, v]) => s + (Number(v) || 0), 0);

      playEffect('select');
      const allowedMax = Math.min(maxFromOrigin, Math.max(0, spaceInTarget - otherSelected));
      transfersMap[originId] = Math.min(allowedMax, Math.max(0, cur + delta));
      if (isBattleRoyal() && matchState.postWarWinnerContext) {
        renderMatchRightSidebar();
      } else {
        renderWarModal();
      }
    }

    function handleHandSummaryClick() {
      if (!matchState) return;
      const isOnline = appState.mode !== 'offline';
      const viewerId = getControlledPlayerId();
      const activeP = getActivePlayer();
      if (isOnline) {
        openHandCardsPopup(viewerId);
      } else if (activeP) {
        openHandCardsPopup(activeP.id);
      }
    }

    function handleSkipTurn() {
      dispatchMatchAction({ kind: 'skip_turn' });
    }

    function handleForfeitGame() {
      playEffect('click');
      dispatchMatchAction({ kind: 'forfeit' });
    }

    function openEndGameModal() {
      if (!matchState) return;
      playEffect('confirmed');
      const nextSeq = ((matchState.modalState && matchState.modalState.seq) || 0) + 1;
      matchState.modalState = {
        seq: nextSeq,
        type: 'game_over'
      };
      lastSeenModalSeq = nextSeq;
      renderEndGameModalDOM();
    }

    function renderEndGameModalDOM() {
      const modal = document.getElementById('endgame-modal');
      const box = document.getElementById('endgame-modal-box');
      if (!modal || !box || !matchState) return;
      modal.classList.remove('hidden');

      const ranked = matchState.turnOrder
        .map(pid => matchState.players[pid])
        .filter(Boolean)
        .sort((a, b) => {
          if (Boolean(a.eliminated) !== Boolean(b.eliminated)) return a.eliminated ? 1 : -1;
          return getPlayerTotalPoints(b.id) - getPlayerTotalPoints(a.id);
        });

      const winner = ranked[0] || null;
      const others = ranked.slice(1);
      const winDeity = winner ? DEITIES.find(item => item.id === winner.deityId) : null;

      const winnerHtml = winner ? `
        <div class="flex flex-col items-center gap-2 p-4 rounded-2xl border-2 shadow-xl" style="background:${winner.color.hex}33; border-color:${winner.color.hex};">
          <div class="relative">
            ${getPortraitImgTag(winner.deityId, 'w-32 h-32 rounded-2xl object-cover border-4 shadow-2xl', `border-color:${winner.color.hex}`)}
            <span class="absolute -top-3 -right-3 text-3xl drop-shadow">👑</span>
          </div>
          <div class="text-center space-y-0.5">
            <div class="font-mythic text-2xl font-black text-amber-300">${escapeHtml(winner.name)}</div>
            <div class="font-classical text-xs font-bold text-slate-200 uppercase tracking-wider">${winDeity ? escapeHtml(winDeity.name) : ''}</div>
            <div class="font-classical text-3xl font-black text-white leading-tight">${getPlayerTotalPoints(winner.id)} PTS</div>
            <div class="text-[11px] font-semibold text-amber-200">${getPlayerTotalWorshippers(winner.id)} Men • ${getPlayerTotalTemples(winner.id)} Temples • ${winner.metal} Metal</div>
          </div>
        </div>
      ` : '';

      const othersHtml = others.length > 0 ? `
        <div class="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-1">
          ${others.map((p, idx) => {
            const d = DEITIES.find(item => item.id === p.deityId);
            return `
              <div class="flex items-center gap-2 p-2 rounded-xl border text-left" style="background:${p.color.hex}25; border-color:${p.color.hex};">
                ${getPortraitImgTag(p.deityId, 'w-12 h-12 rounded-lg object-cover border-2 shrink-0', `border-color:${p.color.hex}`)}
                <div class="min-w-0">
                  <div class="text-[10px] font-black text-amber-300">#${idx + 2} ${p.eliminated ? '💀' : ''}</div>
                  <div class="text-xs font-bold text-white truncate">${escapeHtml(p.name)}</div>
                  <div class="text-[10px] text-slate-300 truncate">${d ? escapeHtml(d.name) : ''}</div>
                  <div class="font-classical text-sm font-black text-amber-300 leading-tight">${getPlayerTotalPoints(p.id)} pts</div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : '';

      box.innerHTML = `
        <h3 class="font-mythic text-xl font-black text-amber-300 tracking-wider">ETERNAL PANTHEON</h3>
        ${winnerHtml}
        ${othersHtml}
        <p class="text-[11px] text-slate-300 leading-relaxed">${escapeHtml(matchState.winnerText)}</p>
        <button onclick="returnToStart()" class="px-6 py-2.5 rounded-xl bg-gradient-to-r from-amber-600 to-amber-500 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg cursor-pointer">
          Return to Start Screen
        </button>
      `;
    }

    function attemptRestoreOnlineSessionOnReload() {
      // Only restore within the same browser tab session (sessionStorage), never auto-enter from stale localStorage on fresh open
      let sess = null;
      try {
        if (typeof sessionStorage !== 'undefined') {
          const raw = sessionStorage.getItem('totg_session_v1');
          if (raw) sess = JSON.parse(raw);
        }
      } catch (e) {}
      if (!sess || !sess.roomCode) return false;

      if (sess.role === 'host') {
        appState.mode = 'online-host';
        appState.onlineVariant = sess.onlineVariant || 'classic';
        appState.brTurnSeconds = Number(sess.brTurnSeconds) || getConfiguredBrTurnSeconds();
        appState.roomCode = sess.roomCode;
        appState.localPlayerId = 1;
        initDefaultSlots('online-host');
        if (sess.name && appState.players[0]) {
          appState.players[0].name = sess.name;
        }
        document.getElementById('mode-badge').textContent = appState.onlineVariant === 'battle_royal'
          ? 'BATTLE ROYAL • GAME MASTER'
          : 'ONLINE • GAME MASTER';
        document.getElementById('display-room-code').textContent = appState.roomCode;
        document.getElementById('online-code-box').classList.remove('hidden');
        bindHostChannels(appState.roomCode);
        const backup = loadGmMatchBackup(appState.roomCode);
        if (backup && backup.matchState) {
          const turnInfo = backup.matchState.isBattleRoyal
            ? `Round ${backup.matchState.turn || 1}`
            : `Turn ${backup.matchState.turn || 1}`;
          const shouldRestore = window.confirm(
            `A saved game (${turnInfo}) was found for room ${appState.roomCode}. Do you want to reload the old game? Click Cancel to reject and start fresh.`
          );
          if (shouldRestore) {
            if (Array.isArray(backup.players) && backup.players.length > 0) {
              appState.players = backup.players.map((bp, idx) => Object.assign({}, appState.players[idx] || {}, bp));
            }
            if (backup.onlineVariant) {
              appState.onlineVariant = backup.onlineVariant;
            }
            matchState = backup.matchState;
            if (matchState.territories) {
              Object.values(matchState.territories).forEach(t => hydrateTerritoryWorshippers(t));
            }
            syncMatchBaseMap();
            renderMatchScreen();
            syncActiveModalFromState();
            if (isBattleRoyal()) startLocalBrClockLoop();
            switchScreen('screen-match');
            showToast(`Restored saved game for room ${appState.roomCode}.`);
            return true;
          } else {
            clearGmMatchBackup();
            showToast(`Rejected saved game for room ${appState.roomCode}. Starting fresh.`);
          }
        }
        renderSelectionScreen();
        switchScreen('screen-selection');
        showToast(`Host sanctuary ${appState.roomCode} restored. Waiting for players to sync...`);
        return true;
      }

      if (sess.role === 'client') {
        const rawCode = String(sess.roomCode).toUpperCase().replace(/[^A-Z0-9]/g, '');
        const rawName = (sess.name || '').trim() || `Player ${sess.playerId || ''}`;
        const clientKey = sess.clientKey || ('client_' + Math.random().toString(36).slice(2, 10));

        appState.mode = 'online-client';
        appState.onlineVariant = 'classic';
        appState.roomCode = rawCode;
        appState.localPlayerId = null;
        appState._joining = true;
        initDefaultSlots('online-client');

        if (typeof BroadcastChannel !== 'undefined') {
          appState.bc = new BroadcastChannel('totg_room_' + rawCode);
          appState.bc.onmessage = (ev) => handleClientMessage(ev.data, clientKey);
          appState.bc.postMessage({
            type: 'JOIN_REQUEST',
            name: rawName,
            clientKey,
            preferredPlayerId: sess.playerId || null
          });
        }

        if (canUseWebSocket() && typeof Peer !== 'undefined') {
          try {
            appState.peer = new Peer();
            appState.peer.on('open', () => {
              if (appState.mode !== 'online-client' || appState.localPlayerId) return;
              const conn = appState.peer.connect('totg-gm-' + rawCode.toLowerCase());
              appState.hostConn = conn;
              conn.on('open', () => {
                conn.send({
                  type: 'JOIN_REQUEST',
                  name: rawName,
                  clientKey,
                  preferredPlayerId: sess.playerId || null
                });
              });
              conn.on('data', (data) => handleClientMessage(data, clientKey));
            });
          } catch (e) {}
        }

        appState._joinTimer = setTimeout(() => {
          if (appState.mode === 'online-client' && !appState.localPlayerId) {
            resetJoinButtonState();
            showToast(`Reconnecting to room ${rawCode}...`);
          }
        }, 6000);

        showToast(`Reconnecting to sanctuary ${rawCode}...`);
        return true;
      }

      return false;
    }


    // ==================== SOUNDS.SND CONTAINER & MUSIC ENGINE ====================
    const audioState = {
      musicEnabled: true,
      musicVolume: 0.35,
      effectsEnabled: true,
      effectsVolume: 0.70,
      soundBank: new Map(),
      playlist: ['song1', 'song2'],
      trackIdx: 0,
      musicAudio: null,
      warLoopAudio: null,
      loaded: false,
      pendingAutoplay: false
    };

    function updateMusicToggleUi() {
      const btn = document.getElementById('btn-toggle-music');
      if (!btn) return;
      if (audioState.musicEnabled) {
        btn.textContent = `♪ Music ON (${Math.round(audioState.musicVolume * 100)}%)`;
        btn.className = 'flex-1 w-full px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-amber-400/60 text-amber-200 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap leading-none flex items-center justify-center';
      } else {
        btn.textContent = '♪ Music OFF';
        btn.className = 'flex-1 w-full px-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-600 text-slate-400 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap leading-none flex items-center justify-center';
      }
    }

    function syncAudioSettingsFromStart() {
      const mEn = document.getElementById('start-music-enabled');
      const mVol = document.getElementById('start-music-volume');
      const mLbl = document.getElementById('start-music-vol-label');
      const eEn = document.getElementById('start-effects-enabled');
      const eVol = document.getElementById('start-effects-volume');
      const eLbl = document.getElementById('start-effects-vol-label');

      if (mEn) audioState.musicEnabled = Boolean(mEn.checked);
      if (mVol) audioState.musicVolume = Math.max(0, Math.min(1, (Number(mVol.value) || 0) / 100));
      if (mLbl) mLbl.textContent = `${Math.round(audioState.musicVolume * 100)}%`;

      if (eEn) audioState.effectsEnabled = Boolean(eEn.checked);
      if (eVol) audioState.effectsVolume = Math.max(0, Math.min(1, (Number(eVol.value) || 0) / 100));
      if (eLbl) eLbl.textContent = `${Math.round(audioState.effectsVolume * 100)}%`;

      if (audioState.musicAudio) {
        audioState.musicAudio.volume = audioState.musicVolume;
      }
      if (audioState.musicEnabled) {
        startMusicPlaylist();
      } else if (audioState.musicAudio) {
        audioState.musicAudio.pause();
      }
      if (audioState.warLoopAudio) {
        audioState.warLoopAudio.volume = audioState.effectsVolume;
        if (!audioState.effectsEnabled) stopWarLoopSound();
      }
      updateMusicToggleUi();
      updateEffectsToggleUi();
    }

    function toggleMatchMusicMute() {
      audioState.musicEnabled = !audioState.musicEnabled;
      playEffect(audioState.musicEnabled ? 'select' : 'impossible');
      const mEn = document.getElementById('start-music-enabled');
      if (mEn) mEn.checked = audioState.musicEnabled;
      if (audioState.musicEnabled) {
        startMusicPlaylist();
      } else if (audioState.musicAudio) {
        audioState.musicAudio.pause();
      }
      updateMusicToggleUi();
    }

    function updateEffectsToggleUi() {
      const btn = document.getElementById('btn-toggle-effects');
      if (!btn) return;
      if (audioState.effectsEnabled) {
        btn.textContent = `🔊 SFX ON (${Math.round(audioState.effectsVolume * 100)}%)`;
        btn.className = 'flex-1 w-full px-2 rounded-lg bg-slate-900 hover:bg-slate-800 border border-sky-400/60 text-sky-200 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap leading-none flex items-center justify-center';
      } else {
        btn.textContent = '🔇 SFX OFF';
        btn.className = 'flex-1 w-full px-2 rounded-lg bg-slate-950 hover:bg-slate-900 border border-slate-600 text-slate-400 text-[9.5px] font-bold uppercase tracking-wider cursor-pointer whitespace-nowrap leading-none flex items-center justify-center';
      }
    }

    function toggleMatchEffectsMute() {
      audioState.effectsEnabled = !audioState.effectsEnabled;
      const eEn = document.getElementById('start-effects-enabled');
      if (eEn) eEn.checked = audioState.effectsEnabled;
      if (!audioState.effectsEnabled) {
        // Play 'impossible' sound once before muting effects
        const src = audioState.soundBank && audioState.soundBank.get('impossible');
        if (src) {
          try {
            const sfx = new Audio(src);
            sfx.volume = Math.max(0, Math.min(1, audioState.effectsVolume));
            sfx.play().catch(() => {});
          } catch (e) {}
        }
        stopWarLoopSound();
      } else {
        playEffect('select');
        if (matchState && matchState.warContext && matchState.warContext.step === 'animating') {
          startWarLoopSound();
        }
      }
      updateEffectsToggleUi();
    }

    function startWarLoopSound() {
      if (!audioState.effectsEnabled) {
        stopWarLoopSound();
        return;
      }
      const src = audioState.soundBank && audioState.soundBank.get('war');
      if (!src) return;
      if (!audioState.warLoopAudio) {
        audioState.warLoopAudio = new Audio();
        audioState.warLoopAudio.preload = 'auto';
        audioState.warLoopAudio.loop = true;
      }
      if (audioState.warLoopAudio.src !== src) {
        audioState.warLoopAudio.src = src;
      }
      audioState.warLoopAudio.volume = Math.max(0, Math.min(1, audioState.effectsVolume));
      if (audioState.warLoopAudio.paused) {
        audioState.warLoopAudio.play().catch(() => {});
      }
    }

    function stopWarLoopSound() {
      if (audioState.warLoopAudio) {
        try {
          audioState.warLoopAudio.pause();
          audioState.warLoopAudio.currentTime = 0;
        } catch (e) {}
      }
    }

    function playMusicTrack(idx) {
      const available = audioState.playlist.filter(name => audioState.soundBank.has(name));
      if (available.length === 0) return;
      const safeIdx = ((idx % available.length) + available.length) % available.length;
      audioState.trackIdx = safeIdx;
      const trackName = available[safeIdx];
      const src = audioState.soundBank.get(trackName);
      if (!src) return;

      if (!audioState.musicAudio) {
        audioState.musicAudio = new Audio();
        audioState.musicAudio.preload = 'auto';
        audioState.musicAudio.addEventListener('ended', () => {
          if (!audioState.musicEnabled) return;
          playMusicTrack(audioState.trackIdx + 1);
        });
      }

      if (audioState.musicAudio.src !== src) {
        audioState.musicAudio.src = src;
      }
      audioState.musicAudio.loop = false;
      audioState.musicAudio.volume = audioState.musicVolume;
      if (!audioState.musicEnabled) return;

      audioState.musicAudio.play().then(() => {
        audioState.pendingAutoplay = false;
      }).catch(() => {
        audioState.pendingAutoplay = true;
      });
    }

    function startMusicPlaylist() {
      if (!audioState.musicEnabled || !audioState.loaded) return;
      const available = audioState.playlist.filter(name => audioState.soundBank.has(name));
      if (available.length === 0) return;
      if (audioState.musicAudio && audioState.musicAudio.src && !audioState.musicAudio.ended) {
        audioState.musicAudio.volume = audioState.musicVolume;
        audioState.musicAudio.play().catch(() => {
          audioState.pendingAutoplay = true;
        });
        return;
      }
      playMusicTrack(audioState.trackIdx);
    }

    async function loadSoundsContainer(url = './sounds.snd') {
      const statusEl = document.getElementById('start-snd-status');
      try {
        const res = await fetch(url, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const buf = await res.arrayBuffer();
        const view = new DataView(buf);
        const dec = new TextDecoder();
        if (buf.byteLength < 12 || dec.decode(new Uint8Array(buf, 0, 4)) !== 'SND1') {
          throw new Error('Invalid SND1 header');
        }
        const version = view.getUint32(4, true);
        if (version !== 1) throw new Error(`Unsupported version ${version}`);
        const count = view.getUint32(8, true);
        let off = 12;
        audioState.soundBank.clear();
        for (let i = 0; i < count; i++) {
          const nameLen = view.getUint16(off, true); off += 2;
          const name = dec.decode(new Uint8Array(buf, off, nameLen)); off += nameLen;
          const dataOff = view.getUint32(off, true); off += 4;
          const dataLen = view.getUint32(off, true); off += 4;
          const bytes = new Uint8Array(buf.slice(dataOff, dataOff + dataLen));
          const isWav = bytes.byteLength >= 12
            && String.fromCharCode(bytes[0], bytes[1], bytes[2], bytes[3]) === 'RIFF'
            && String.fromCharCode(bytes[8], bytes[9], bytes[10], bytes[11]) === 'WAVE';
          const blobUrl = URL.createObjectURL(new Blob([bytes], { type: isWav ? 'audio/wav' : 'audio/mpeg' }));
          audioState.soundBank.set(name, blobUrl);
        }
        audioState.loaded = true;
        const foundSongs = audioState.playlist.filter(n => audioState.soundBank.has(n));
        if (statusEl) {
          statusEl.textContent = foundSongs.length > 0
            ? `sounds.snd: ${count} loaded (${foundSongs.join(', ')})`
            : `sounds.snd: ${count} loaded (no song1/song2)`;
          statusEl.className = 'text-[11px] font-semibold text-emerald-300';
        }
        startMusicPlaylist();
      } catch (err) {
        audioState.loaded = false;
        console.warn('loadSoundsContainer failed:', err);
        if (statusEl) {
          const detail = err && err.message ? err.message : 'fetch failed';
          statusEl.textContent = `sounds.snd: error (${detail})`;
          statusEl.className = 'text-[11px] font-semibold text-rose-300';
        }
      }
    }

    function playEffect(name) {
      if (!audioState.effectsEnabled) return;
      const src = audioState.soundBank && audioState.soundBank.get(name);
      if (!src) return;
      try {
        const sfx = new Audio(src);
        sfx.volume = Math.max(0, Math.min(1, audioState.effectsVolume));
        sfx.play().catch(() => {});
      } catch (e) {}
    }

    window.addEventListener('beforeunload', function (e) {
      if (appState && appState.mode === 'online-host' && matchState && !matchState.gameOver) {
        saveGmMatchBackup();
        e.preventDefault();
        e.returnValue = '';
      }
    });

    window.onload = function () {
      try {
        if (screen.orientation && screen.orientation.lock) {
          screen.orientation.lock('landscape').catch(() => {});
        }
      } catch (e) {}
      initDefaultSlots('offline');
      loadDeitySpriteSheet('./deities_spritesheet.jpeg');
      renderSelectionScreen();
      const buildEl = document.getElementById('start-build-number');
      if (buildEl) buildEl.textContent = `BUILD ${GAME_BUILD}`;
      syncAudioSettingsFromStart();
      loadSoundsContainer('./sounds.snd');
      document.addEventListener('pointerdown', () => {
        if (audioState.pendingAutoplay && audioState.musicEnabled) {
          startMusicPlaylist();
        }
      }, { passive: true });
      attemptRestoreOnlineSessionOnReload();
    };
