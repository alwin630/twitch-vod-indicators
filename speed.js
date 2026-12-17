const playerSelector = '[data-a-target="video-player"]';
const volumeSelector = '[data-a-target="player-volume-slider"]';
const rates = new WeakMap();
const seekStarts = new WeakMap();
const mutedLevels = new WeakMap();

// Twitch changes pages without reloading the document.
function onVod() {
	return /^\/(?:videos|\w+\/video)\/\d+\/?$/.test(location.pathname);
}

function overlay(player, className) {
	player.querySelector('.' + className)?.remove();
	const element = document.createElement('div');
	element.className = className;
	element.setAttribute('aria-hidden', 'true');
	player.append(element);
	return element;
}

function showBezel(player, label, icon) {
	const bezel = overlay(player, 'twitch-vod-bezel');
	bezel.dataset.label = label;
	bezel.append(icon);
	bezel.addEventListener('animationend', () => bezel.remove(), { once: true });
}

function showSpeed(player, rate, faster) {
	const icon = document.createElement('span');
	if (!faster)
		icon.className = 'slower';
	showBezel(player, rate + 'x', icon);
}

// Capture media events even when Twitch replaces the video.
document.addEventListener('ratechange', ({ target: video }) => {
	if (!(video instanceof HTMLVideoElement) || !onVod())
		return;

	const player = video.closest(playerSelector);
	if (!player)
		return;

	const rate = video.playbackRate;
	const previous = rates.get(video) ?? 1;
	rates.set(video, rate);
	if (rate !== previous && video.readyState)
		showSpeed(player, rate, rate > previous);
}, true);

function showSeek(player, seconds) {
	let seek = player.querySelector('.twitch-vod-seek');
	const previous = Number(seek?.dataset.seconds || 0);

	if (previous * seconds > 0 && !seek.classList.contains('fading')) {
		clearTimeout(seek.timer);
		seconds += previous;
		const arrow = document.createElement('span');
		seek.append(arrow);
		arrow.onanimationend = () => arrow.remove();
	} else {
		seek = overlay(player, 'twitch-vod-seek');
		if (seconds < 0)
			seek.classList.add('back');
	}

	seek.dataset.seconds = seconds;
	seek.dataset.label = (seconds < 0 ? '− ' : '+ ') + Math.abs(seconds);
	seek.timer = setTimeout(() => {
		seek.classList.add('fading');
		seek.ontransitionend = () => seek.remove();
	}, 1000);
}

// Measure Twitch's actual jump, including a partial skip at either end.
document.addEventListener('seeking', event => {
	const video = event.target;
	const start = seekStarts.get(video);
	if (!start)
		return;

	seekStarts.delete(video);
	if (event.timeStamp - start.stamp > 500 || !onVod())
		return;

	const player = video.closest(playerSelector);
	const delta = Math.round(video.currentTime - start.time);
	if (player && delta * start.direction > 0)
		showSeek(player, delta);
}, true);

function speakerIcon(percent, up) {
	const speaker = 'M8 15h4l5-5v16l-5-5H8z M19 14a4.5 4.5 0 0 1 0 8z';
	const wave = 'M19 9.2a9 9 0 0 1 0 17.6v-2.1a7 7 0 0 0 0-13.4z';
	const mute = 'M8 10l1.4-1.4 16.6 16.6-1.4 1.4-1.9-1.9' +
		'A9 9 0 0 1 19 26.8v-2.1a7 7 0 0 0 2.3-1.4L17 19v7l-5-5H8v-6h5z' +
		'M15 12l2-2v4z M19 14a4.5 4.5 0 0 1 2.5 4.5L19 16z' +
		'M19 9.2a9 9 0 0 1 6 12.8l-1.5-1.5a7 7 0 0 0-4.5-9.2z';

	const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
	const path = document.createElementNS(svg.namespaceURI, 'path');
	svg.setAttribute('viewBox', '0 0 36 36');
	path.setAttribute('d', percent === 0 ? mute : speaker + (up ? wave : ''));
	svg.append(path);
	return svg;
}

function setVolume(slider, percent) {
	// Use Twitch's slider so its controls and saved volume stay in sync.
	slider.valueAsNumber = percent / 100;
	slider.dispatchEvent(new Event('input', { bubbles: true }));
}

function changeVolume(player, video, up) {
	const slider = player.querySelector(volumeSelector);
	if (!slider)
		return false;

	const muted = mutedLevels.get(video);
	const current = muted?.level ?? Math.round(slider.valueAsNumber * 100);
	const percent = Math.max(0, Math.min(100, current + (up ? 5 : -5)));

	if (video.muted && muted) {
		muted.level = percent;
		muted.changed = true;
	} else {
		setVolume(slider, percent);
	}
	showBezel(player, percent + '%', speakerIcon(percent, up));
	return true;
}

// A slider adjustment supersedes any queued level. At zero Twitch also
// sets muted, but raising the slider again should immediately restore audio.
document.addEventListener('input', ({ target }) => {
	if (!(target instanceof HTMLInputElement) || !target.matches(volumeSelector) || !onVod())
		return;

	const video = target.closest(playerSelector)?.querySelector('video');
	if (!video)
		return;
	if (target.valueAsNumber === 0)
		mutedLevels.set(video, null);
	else
		mutedLevels.delete(video);
}, true);

// An explicit mute keeps the adjusted level silent until the user unmutes.
document.addEventListener('volumechange', ({ target: video }) => {
	if (!(video instanceof HTMLVideoElement) || !onVod())
		return;

	const muted = mutedLevels.get(video);
	if (video.muted) {
		if (!mutedLevels.has(video))
			mutedLevels.set(video, { level: Math.round(video.volume * 100) });
		return;
	}

	mutedLevels.delete(video);
	if (muted?.changed) {
		const slider = video.closest(playerSelector)?.querySelector(volumeSelector);
		if (slider)
			setVolume(slider, muted.level);
	}
}, true);

function changeSpeed(player, faster) {
	// Let Twitch handle speed limits, steps and its settings menu.
	const shortcut = new KeyboardEvent('keydown', {
		key: faster ? '.' : ',',
		code: faster ? 'Period' : 'Comma',
		keyCode: faster ? 190 : 188,
		bubbles: true,
		cancelable: true
	});
	return !player.dispatchEvent(shortcut);
}

window.addEventListener('keydown', event => {
	const key = event.key;
	const volume = key === 'ArrowUp' || key === 'ArrowDown';
	const seek = key === 'ArrowLeft' || key === 'ArrowRight';
	const nativeSpeed = key === '.' || key === ',';
	if (event.shiftKey ? key !== '>' && key !== '<' : !volume && !seek && !nativeSpeed)
		return;
	if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
	    event.isComposing || !onVod())
		return;

	const target = event.target;
	if (!(target instanceof Element) || target.isContentEditable)
		return;
	if (target.closest('input, textarea, select, [role="textbox"], [role="menu"], [role="dialog"]') &&
	    !(volume && target.matches(volumeSelector)))
		return;

	const player = document.querySelector(playerSelector);
	const video = player?.querySelector('video');
	if (!video?.readyState)
		return;

	// Both native and forwarded shortcuts reach here. At the limits Twitch
	// leaves the rate unchanged, so there won't be a ratechange event.
	if (nativeSpeed) {
		const faster = key === '.';
		if (video.playbackRate === (faster ? 2 : 0.25))
			showSpeed(player, video.playbackRate, faster);
		return;
	}

	if (seek) {
		seekStarts.set(video, {
			time: video.currentTime,
			stamp: event.timeStamp,
			direction: key === 'ArrowRight' ? 1 : -1
		});
		return;
	}

	const handled = volume ? changeVolume(player, video, key === 'ArrowUp')
	                       : changeSpeed(player, key === '>');
	if (!handled)
		return;

	event.preventDefault();
	event.stopImmediatePropagation();
}, true);
