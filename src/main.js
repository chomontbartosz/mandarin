import { mount } from 'svelte';
import './styles/index.css';
import App from './App.svelte';
import { unlockAudio } from './lib/audio.js';
import { installTapHaptics } from './lib/haptics.js';
import { initUpdates } from './lib/update.js';

unlockAudio();
mount(App, { target: document.getElementById('app') });
installTapHaptics();
initUpdates();
