export const zoomDiv = document.createElement('div');
zoomDiv.classList.add('info-display');
zoomDiv.innerHTML = 'ZOOM: 1';

export const coordDisplay = document.createElement('div');
coordDisplay.classList.add('info-display');

export const miniCanvas = document.createElement('canvas');
miniCanvas.width = 200;
miniCanvas.height = 150;
miniCanvas.classList.add('mini-map');

export const progressBar = document.createElement('div');
progressBar.classList.add('progress-bar');

export const progressFill = document.createElement('div');
progressFill.classList.add('progress-fill');
progressBar.appendChild(progressFill);


