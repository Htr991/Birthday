(function () {
    const audio = document.getElementById('bgMusic');
    const toggle = document.getElementById('musicToggle');
    if (!audio) return;
    const icon = toggle ? toggle.querySelector('.music-icon') : null;

    audio.loop = true;
    audio.volume = 0.5;
    audio.preload = 'auto';

    const slider = document.getElementById('volumeSlider');
    const savedVolume = parseFloat(localStorage.getItem('musicVolume'));
    audio.volume = isNaN(savedVolume) ? 0.5 : savedVolume;
    if (slider) {
        slider.value = audio.volume;
        slider.addEventListener('input', () => {
            audio.volume = parseFloat(slider.value);
            localStorage.setItem('musicVolume', slider.value);
        });
    }

    function setUI(playing) {
        if (toggle) toggle.classList.toggle('playing', playing);
        if (icon) icon.textContent = playing ? '🎵' : '🔇';
    }

    // Позиция трека с учётом времени, прошедшего между страницами
    function getResumeTime() {
        const t = parseFloat(localStorage.getItem('musicTime'));
        const at = parseFloat(localStorage.getItem('musicSavedAt'));
        if (isNaN(t)) return 0;
        const elapsed = isNaN(at) ? 0 : (Date.now() - at) / 1000;
        return t + Math.min(elapsed, 3);
    }

    function whenReady(fn) {
        if (audio.readyState >= 1) fn();
        else audio.addEventListener('loadedmetadata', fn, { once: true });
    }

    let started = false;
    function start() {
        if (started) return;
        whenReady(() => {
            let t = getResumeTime();
            if (audio.duration && t >= audio.duration) t = t % audio.duration;
            try { audio.currentTime = t; } catch (e) {}
            audio.play().then(() => {
                started = true;
                setUI(true);
                removeUnlock();
            }).catch(() => setUI(false));
        });
    }

    // Если автозапуск заблокирован, запускаем при первом касании/клике
    function unlock(e) {
        if (toggle && toggle.contains(e.target)) return;
        if (localStorage.getItem('musicPlaying') !== 'false' && audio.paused) start();
    }
    const events = ['pointerdown', 'touchstart', 'keydown', 'click'];
    function removeUnlock() {
        events.forEach(ev => document.removeEventListener(ev, unlock));
    }

    if (localStorage.getItem('musicPlaying') !== 'false') {
        start();
        events.forEach(ev => document.addEventListener(ev, unlock));
    } else {
        setUI(false);
    }

    if (toggle) {
        toggle.addEventListener('click', () => {
            if (audio.paused) {
                localStorage.setItem('musicPlaying', 'true');
                started = false;
                start();
            } else {
                audio.pause();
                localStorage.setItem('musicPlaying', 'false');
                setUI(false);
            }
        });
    }

    function saveTime() {
        if (!audio.paused && started) {
            localStorage.setItem('musicTime', audio.currentTime);
            localStorage.setItem('musicSavedAt', Date.now());
        }
    }
    setInterval(saveTime, 300);
    window.addEventListener('beforeunload', saveTime);
    window.addEventListener('pagehide', saveTime);
})();