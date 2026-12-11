import { mount } from 'svelte';
import './theme.css';
import App from './App.svelte';
import { unlockAudio } from './lib/audio.js';

unlockAudio();
mount(App, { target: document.getElementById('app') });
