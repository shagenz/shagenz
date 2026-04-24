(function () {
	'use strict';

	// nur auf single-post Seiten
	if (!document.body.classList.contains('single-post')) return;

	var wrapper = document.querySelector('.sh-single');
	if (!wrapper) return;

	// alle <img> im post content sammeln
	var figures = wrapper.querySelectorAll('figure.wp-block-image, .wp-block-gallery figure.wp-block-image, .wp-block-gallery li');

	var slides = [];

	function getBestSrc(img) {
		var srcset = img.getAttribute('srcset') || img.getAttribute('data-srcset') || '';
		if (srcset) {
			var entries = srcset.split(',').map(function (s) { return s.trim().split(/\s+/); });
			var best = null, bestW = 0;
			entries.forEach(function (e) {
				if (!e[0]) return;
				var w = e[1] ? parseInt(e[1]) : 0;
				if (w > bestW) { bestW = w; best = e[0]; }
			});
			if (best) return best;
		}
		return img.getAttribute('src') || img.getAttribute('data-src') || '';
	}

	if (figures.length) {
		figures.forEach(function (el) {
			var img = el.querySelector('img');
			if (!img) return;
			var src = getBestSrc(img);
			if (!src) return;
			var capEl = el.querySelector('figcaption');
			slides.push({ src: src, alt: img.alt || '', caption: capEl ? capEl.textContent.trim() : '' });
		});
	} else {
		wrapper.querySelectorAll('img').forEach(function (img) {
			var src = getBestSrc(img);
			if (!src) return;
			var capEl = img.closest('figure') && img.closest('figure').querySelector('figcaption');
			slides.push({ src: src, alt: img.alt || '', caption: capEl ? capEl.textContent.trim() : '' });
		});
	}

	if (slides.length === 0) return;

	// post title für aria-label des Sliders
	var titleEl = wrapper.querySelector('.wp-block-post-title, h1');
	var postTitle = titleEl ? titleEl.textContent.trim() : '';

	// original content ausblenden (bleibt im DOM für SEO)
	wrapper.setAttribute('aria-hidden', 'true');
	wrapper.style.visibility = 'hidden';
	wrapper.style.height = '0';
	wrapper.style.overflow = 'hidden';
	wrapper.style.padding = '0';
	wrapper.style.margin = '0';

	// slider DOM bauen
	var slider = document.createElement('div');
	slider.className = 'sh-slider';
	slider.setAttribute('role', 'region');
	slider.setAttribute('aria-label', postTitle || 'Bildergalerie');

	// slides
	var track = document.createElement('div');
	track.className = 'sh-slider-track';

	slides.forEach(function (data, i) {
		var slide = document.createElement('div');
		slide.className = 'sh-slide';
		slide.setAttribute('aria-hidden', i !== 0 ? 'true' : 'false');
		slide.setAttribute('data-index', i);

		var img = document.createElement('img');
		img.src = data.src;
		img.alt = data.alt;
		img.loading = i === 0 ? 'eager' : 'lazy';
		img.decoding = 'async';
		slide.appendChild(img);

		if (data.caption) {
			var cap = document.createElement('p');
			cap.className = 'sh-slide-caption';
			cap.textContent = data.caption;
			slide.appendChild(cap);
		}

		track.appendChild(slide);
	});

	slider.appendChild(track);

	// Klick-Zonen
	var zoneLeft = document.createElement('button');
	zoneLeft.className = 'sh-zone sh-zone-prev';
	zoneLeft.setAttribute('aria-label', 'Vorheriges Bild');
	zoneLeft.type = 'button';

	var zoneRight = document.createElement('button');
	zoneRight.className = 'sh-zone sh-zone-next';
	zoneRight.setAttribute('aria-label', 'Nächstes Bild');
	zoneRight.type = 'button';

	slider.appendChild(zoneLeft);
	slider.appendChild(zoneRight);

	document.body.appendChild(slider);

	// State
	var current = 0;
	var isAnimating = false;

	function getSlides() { return track.querySelectorAll('.sh-slide'); }

	function goTo(index) {
		if (isAnimating || slides.length <= 1) return;
		var allSlides = getSlides();
		var total = allSlides.length;

		// loopen
		index = ((index % total) + total) % total;
		if (index === current) return;

		isAnimating = true;

		allSlides[current].classList.remove('sh-slide-active');
		allSlides[current].setAttribute('aria-hidden', 'true');
		allSlides[index].classList.add('sh-slide-active');
		allSlides[index].setAttribute('aria-hidden', 'false');

		current = index;

		setTimeout(function () { isAnimating = false; }, 400);
	}

	function next() { goTo(current + 1); }
	function prev() { goTo(current - 1); }

	// erste slide aktivieren
	var allSlides = getSlides();
	if (allSlides.length > 0) allSlides[0].classList.add('sh-slide-active');

	// click zones
	zoneRight.addEventListener('click', next);
	zoneLeft.addEventListener('click', prev);

	// keyboard
	document.addEventListener('keydown', function (e) {
		if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); next(); }
		if (e.key === 'ArrowLeft'  || e.key === 'ArrowUp')   { e.preventDefault(); prev(); }
	});

	// touch / swipe
	var touchStartX = 0;
	var touchStartY = 0;

	slider.addEventListener('touchstart', function (e) {
		touchStartX = e.touches[0].clientX;
		touchStartY = e.touches[0].clientY;
	}, { passive: true });

	slider.addEventListener('touchend', function (e) {
		var dx = e.changedTouches[0].clientX - touchStartX;
		var dy = e.changedTouches[0].clientY - touchStartY;
		if (Math.abs(dx) > Math.abs(dy) && Math.abs(dx) > 30) {
			dx < 0 ? next() : prev();
		}
	}, { passive: true });

})();
