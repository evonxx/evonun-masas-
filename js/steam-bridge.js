/**
 * Okey 3D - Steamworks Köprüsü ve Hazırlık Katmanı (Steam Readiness Bridge)
 * Oyun Electron / Tauri + Steamworks SDK (window.steamAPI) içinde çalıştığında doğrudan
 * Steam Başarımlarını (Achievements), Zengin Durum (Rich Presence) bilgisini ve Steam Cloud
 * kaydını senkronize eder; bağımsız masaüstü modunda ise yerel başarım takibiyle sorunsuz çalışır.
 */

class OkeySteamBridge {
    constructor(game) {
        this.game = game;
        this.isSteamActive = !!(typeof window !== 'undefined' && window.steamAPI);
        this.unlockedKey = 'okey3d_steam_achievements_v1';
        this.unlocked = this._loadUnlocked();

        this.achievementsCatalog = {
            FIRST_WIN: { id: 'ACH_FIRST_WIN', title: 'İlk Zafer', desc: 'İlk Okey elini kazandın!' },
            OKEY_FINISH: { id: 'ACH_OKEY_FINISH', title: 'Okey Ustası', desc: 'Masaya gerçek Okey atarak eli bitirdin!' },
            SEVEN_PAIRS: { id: 'ACH_SEVEN_PAIRS', title: 'Çifte Şans', desc: '7 Çift dizerek eli tamamladın!' },
            VIP_MASTER: { id: 'ACH_VIP_MASTER', title: 'VIP Kahvehane Ağası', desc: 'VIP Kahvehane masasında oyun oynadın!' },
            TEA_ENJOYER: { id: 'ACH_TEA_ENJOYER', title: 'Tavşan Kanı Keyfi', desc: 'Masadaki ikramın tadına baktın!' },
            SOCIAL_HOST: { id: 'ACH_SOCIAL_HOST', title: 'Masa Kurucusu', desc: 'Arkadaşlarınla online oda kurdun!' }
        };

        this.init();
    }

    _loadUnlocked() {
        try {
            return JSON.parse(localStorage.getItem(this.unlockedKey) || '{}') || {};
        } catch (e) {
            return {};
        }
    }

    _saveUnlocked() {
        try {
            localStorage.setItem(this.unlockedKey, JSON.stringify(this.unlocked));
        } catch (e) {}
    }

    init() {
        if (this.isSteamActive && window.steamAPI.getPersonaName) {
            try {
                const steamName = window.steamAPI.getPersonaName();
                if (steamName && this.game && this.game.profile && this.game.profile.data.name === 'Usta Oyuncu') {
                    this.game.profile.data.name = steamName.slice(0, 18);
                    this.game.profile.saveProfile();
                }
            } catch (e) {}
        }
        this.setRichPresence('Lobide', 0, 0);
    }

    unlockAchievement(key) {
        const ach = this.achievementsCatalog[key];
        if (!ach || this.unlocked[ach.id]) return false;

        this.unlocked[ach.id] = Date.now();
        this._saveUnlocked();

        if (this.isSteamActive && window.steamAPI.activateAchievement) {
            try { window.steamAPI.activateAchievement(ach.id); } catch (e) {}
        }
        return true;
    }

    setRichPresence(statusText, partySize = 0, partyMax = 0) {
        if (!this.isSteamActive || !window.steamAPI.setRichPresence) return;
        try {
            window.steamAPI.setRichPresence('steam_display', '#StatusCustom');
            window.steamAPI.setRichPresence('status', statusText);
            if (partyMax > 0) {
                window.steamAPI.setRichPresence('steam_player_group_size', String(partySize));
            }
        } catch (e) {}
    }

    syncCloudSave(profileJsonString) {
        if (!this.isSteamActive || !window.steamAPI.writeCloudFile) return;
        try {
            window.steamAPI.writeCloudFile('okey3d_profile_v1.json', profileJsonString);
        } catch (e) {}
    }
}

window.OkeySteamBridge = OkeySteamBridge;
