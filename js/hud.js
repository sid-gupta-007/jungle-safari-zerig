/**
 * js/hud.js
 * Creates the Head-Up Display (HUD) overlay and updates coordinate readout, speed, biome, and controls.
 */

export class HUD {
    constructor(onGlobeClick) {
        this.onGlobeClick = onGlobeClick;
        this.container = null;
        this.coordEl = null;
        this.speedEl = null;
        this.biomeEl = null;
        this.initUI();
    }

    initUI() {
        this.container = document.createElement('div');
        this.container.id = 'game-hud';
        this.container.style.cssText = `
            position: fixed; top: 0; left: 0; width: 100vw; height: 100vh;
            pointer-events: none; font-family: monospace; z-index: 999;
            color: #fff; box-sizing: border-box; padding: 20px;
            display: flex; flex-direction: column; justify-content: space-between;
        `;

        // Top-left status panel
        const topPanel = document.createElement('div');
        topPanel.style.cssText = `
            background: rgba(17, 24, 39, 0.75); padding: 15px; border-radius: 8px;
            border: 1px solid rgba(255,255,255,0.1); width: 280px; pointer-events: auto;
            backdrop-filter: blur(4px);
        `;

        this.coordEl = document.createElement('div');
        this.coordEl.style.cssText = 'margin-bottom: 8px; font-size: 14px;';
        this.coordEl.innerHTML = 'X: 0.0 | Y: 0.0 | Z: 0.0';

        this.speedEl = document.createElement('div');
        this.speedEl.style.cssText = 'margin-bottom: 8px; font-size: 16px; font-weight: bold; color: #38bdf8;';
        this.speedEl.innerHTML = 'Speed: 0.0 km/h';

        this.biomeEl = document.createElement('div');
        this.biomeEl.style.cssText = 'font-size: 15px; color: #4ade80; margin-bottom: 12px;';
        this.biomeEl.innerHTML = 'Biome: Amazon';

        const globeBtn = document.createElement('button');
        globeBtn.textContent = '🌐 Globe Map (G)';
        globeBtn.style.cssText = `
            background: #2563eb; color: white; border: none; padding: 8px 14px;
            border-radius: 6px; cursor: pointer; font-weight: bold; width: 100%;
            font-family: inherit; transition: background 0.2s;
        `;
        globeBtn.onmouseover = () => globeBtn.style.background = '#1d4ed8';
        globeBtn.onmouseout = () => globeBtn.style.background = '#2563eb';
        globeBtn.onclick = () => {
            if (this.onGlobeClick) this.onGlobeClick();
        };

        topPanel.appendChild(this.coordEl);
        topPanel.appendChild(this.speedEl);
        topPanel.appendChild(this.biomeEl);
        topPanel.appendChild(globeBtn);

        // Bottom-right controls legend
        const legendPanel = document.createElement('div');
        legendPanel.style.cssText = `
            align-self: flex-end; background: rgba(17, 24, 39, 0.75); padding: 15px;
            border-radius: 8px; border: 1px solid rgba(255,255,255,0.1); font-size: 13px;
            backdrop-filter: blur(4px); pointer-events: auto; max-width: 320px;
        `;
        legendPanel.innerHTML = `
            <div style="font-weight: bold; margin-bottom: 6px; border-bottom: 1px solid #374151; padding-bottom: 4px;">Controls</div>
            <div><b>WASD / Arrows:</b> Drive / Steer</div>
            <div><b>Space:</b> Jump</div>
            <div><b>E / Q:</b> Glide Up / Down</div>
            <div><b>G:</b> Open Globe Map</div>
            <div><b>Mouse Drag:</b> Look Around</div>
        `;

        this.container.appendChild(topPanel);
        this.container.appendChild(legendPanel);
        document.body.appendChild(this.container);
    }

    updateHUD({ x, y, z, speed, biome }) {
        if (this.coordEl) {
            this.coordEl.innerHTML = `X: ${x.toFixed(1)} | Y: ${y.toFixed(1)} | Z: ${z.toFixed(1)}`;
        }
        if (this.speedEl) {
            const kmh = (speed * 3.6).toFixed(1);
            this.speedEl.innerHTML = `Speed: ${kmh} km/h`;
        }
        if (this.biomeEl && biome) {
            this.biomeEl.innerHTML = `Biome: ${biome}`;
        }
    }
}
