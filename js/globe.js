/**
 * js/globe.js
 * Leaflet integration, biome definitions, and world-to-globe coordinate conversion.
 */

export const BIOMES = [
    { name: "Amazon", lat: -3.4653, lng: -62.2159, fogColor: 0x14532d, skyColor: 0x86efac, groundColor: 0x166534 },
    { name: "Serengeti", lat: -2.3333, lng: 34.8333, fogColor: 0x78350f, skyColor: 0xfef08a, groundColor: 0xb45309 },
    { name: "Sundarbans", lat: 21.9497, lng: 89.1833, fogColor: 0x065f46, skyColor: 0x99f6e4, groundColor: 0x047857 },
    { name: "Congo Basin", lat: -0.2280, lng: 20.5107, fogColor: 0x0f172a, skyColor: 0xcbe3e7, groundColor: 0x1e293b },
    { name: "Redwood Forest", lat: 41.2132, lng: -124.0046, fogColor: 0x1e1b4b, skyColor: 0xd8b4fe, groundColor: 0x312e81 }
];

export function convertWorldToGlobe(x, y, z) {
    // Map arbitrary 3D world coordinates (x, z) to latitude/longitude
    // Assuming world scale bounds e.g. -5000 to 5000
    const scale = 0.001;
    const lng = Math.max(-180, Math.min(180, x * scale * 10));
    const lat = Math.max(-90, Math.min(90, z * scale * 10));
    return { lat, lng };
}

export class GlobeMap {
    constructor(onSelectBiome) {
        this.onSelectBiome = onSelectBiome;
        this.map = L.map('globe-map', {
            zoomControl: false,
            scrollWheelZoom: false
        });
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);
        this.marker = L.marker([0, 0]).addTo(this.map);
    }
    constructor(onSelectBiome) {
        this.onSelectBiome = onSelectBiome;
        this.container = null;
        this.map = null;
        this.marker = null;
        this.biomeMarkers = [];
        this.isOpen = false;
        this.initUI();
    }

    initUI() {
        // Create modal overlay container
        this.container = document.createElement('div');
        this.container.id = 'globe-modal';
        this.container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            background: rgba(0,0,0,0.85); z-index: 1000; display: none;
            justify-content: center; align-items: center; font-family: sans-serif;
        `;

        const inner = document.createElement('div');
        inner.style.cssText = `
            width: 90vw; height: 85vh; background: #111827; border-radius: 12px;
            overflow: hidden; display: flex; flex-direction: column; border: 1px solid #374151;
        `;

        const header = document.createElement('div');
        header.style.cssText = `
            padding: 15px 20px; background: #1f2937; color: #fff; display: flex;
            justify-content: space-between; align-items: center; border-bottom: 1px solid #374151;
        `;
        header.innerHTML = `<h2 style="margin:0; font-size: 18px;">Global Biome Navigation</h2>`;

        const closeBtn = document.createElement('button');
        closeBtn.textContent = '✕ Close (G)';
        closeBtn.style.cssText = `
            background: #ef4444; color: white; border: none; padding: 6px 12px;
            border-radius: 6px; cursor: pointer; font-weight: bold;
        `;
        closeBtn.onclick = () => this.toggle(false);
        header.appendChild(closeBtn);

        const mapDiv = document.createElement('div');
        mapDiv.id = 'leaflet-map-container';
        mapDiv.style.cssText = `flex-grow: 1; width: 100%; background: #000;`;

        inner.appendChild(header);
        inner.appendChild(mapDiv);
        this.container.appendChild(inner);
        document.body.appendChild(this.container);
    }

    initLeaflet() {
        if (this.map) return;
        // Ensure Leaflet is loaded
        if (typeof L === 'undefined') {
            console.error("Leaflet library not found!");
            return;
        }

        this.map = L.map('leaflet-map-container').setView([0, 0], 2);

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            maxZoom: 19,
            attribution: '© OpenStreetMap contributors'
        }).addTo(this.map);

        // Live rider marker
        this.marker = L.marker([0, 0]).addTo(this.map)
            .bindPopup('Rider Position');

        // Add clickable Biome markers
        BIOMES.forEach(biome => {
            const m = L.marker([biome.lat, biome.lng]).addTo(this.map)
                .bindPopup(`<b>${biome.name} Biome</b><br><button id="btn-${biome.name.replace(/\\s+/g, '')}" style="margin-top:6px;padding:4px 8px;background:#2563eb;color:#fff;border:none;border-radius:4px;cursor:pointer;">Teleport here</button>`);
            
            m.on('popupopen', () => {
                const btn = document.getElementById(`btn-${biome.name.replace(/\\s+/g, '')}`);
                if (btn) {
                    btn.onclick = () => {
                        if (this.onSelectBiome) this.onSelectBiome(biome);
                        this.toggle(false);
                    };
                }
            });
            this.biomeMarkers.push(m);
        });
    }

    toggle(show) {
        this.isOpen = show !== undefined ? show : !this.isOpen;
        this.container.style.display = this.isOpen ? 'flex' : 'none';
        if (this.isOpen) {
            setTimeout(() => {
                this.initLeaflet();
                if (this.map) this.map.invalidateSize();
            }, 100);
        }
    }

    updateMarker(lat, lng) {
        if (this.marker) {
            this.marker.setLatLng([lat, lng]);
            if (this.isOpen && this.map) {
                this.map.panTo([lat, lng], { animate: true });
            }
        }
    }

    flyToBiome(biomeName) {
        const biome = BIOMES.find(b => b.name.toLowerCase() === biomeName.toLowerCase());
        if (biome && this.map) {
            this.map.flyTo([biome.lat, biome.lng], 6, { duration: 2.0 });
        }
    }
}
