(function () {
	var root = document.documentElement;
	var order = ['auto', 'light', 'dark'];
	var labels = {
		auto: 'Auto',
		light: 'Bright',
		dark: 'Dark'
	};

	function readStored() {
		try { return localStorage.getItem('sh-theme') || 'auto'; } catch (e) { return 'auto'; }
	}

	function writeStored(mode) {
		try {
			if (mode === 'auto') localStorage.removeItem('sh-theme');
			else localStorage.setItem('sh-theme', mode);
		} catch (e) {}
	}

	function apply(mode) {
		if (mode === 'auto') root.removeAttribute('data-theme');
		else root.setAttribute('data-theme', mode);
		writeStored(mode);
		var btns = document.querySelectorAll('[data-sh-toggle]');
		for (var i = 0; i < btns.length; i++) {
			btns[i].setAttribute('data-mode', mode);
			btns[i].setAttribute('title', 'Farbmodus: ' + labels[mode]);
			btns[i].setAttribute('aria-label', 'Farbmodus: ' + labels[mode]);
			var label = btns[i].querySelector('[data-sh-toggle-label]');
			if (label) label.textContent = labels[mode];
		}
	}

	function init() {
		apply(readStored());
		var btns = document.querySelectorAll('[data-sh-toggle]');
		for (var i = 0; i < btns.length; i++) {
			btns[i].addEventListener('click', function (e) {
				var current = e.currentTarget.getAttribute('data-mode') || 'auto';
				var idx = order.indexOf(current);
				apply(order[(idx + 1) % order.length]);
			});
		}
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
