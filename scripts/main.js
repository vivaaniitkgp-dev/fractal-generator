import { render, startAnimationLoop } from "./render.js";
import './mouseEvents.js';
import './keyboard.js';
import './ui.js';
import { renderMiniMapBackground } from "./minimap.js";

renderMiniMapBackground();
startAnimationLoop();
render();