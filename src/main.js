import { mount } from 'svelte';
import './theme.css';
import './motion.css';
import App from './App.svelte';
import { unlockAudio } from './lib/audio.js';
import { installTapHaptics } from './lib/haptics.js';
import { initUpdates } from './lib/update.js';
import { applyMotion } from './lib/motion.js';

applyMotion();
unlockAudio();
mount(App, { target: document.getElementById('app') });
installTapHaptics();
initUpdates();
