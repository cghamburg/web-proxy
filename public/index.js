"use strict";

// Quick links configuration - add/remove sites here
const SITES = [
	{ name: "Reddit", url: "https://www.reddit.com", icon: "https://www.redditstatic.com/icon.png" },
	{ name: "Hacker News", url: "https://news.ycombinator.com", icon: "https://news.ycombinator.com/favicon.ico" },
	{ name: "Twitter / X", url: "https://x.com", icon: "https://abs.twimg.com/favicons/twitter.3.ico" },
	{ name: "YouTube", url: "https://www.youtube.com", icon: "https://www.youtube.com/favicon.ico" },
];

const form = document.getElementById("uv-form");
const address = document.getElementById("uv-address");
const searchEngine = document.getElementById("uv-search-engine");
const error = document.getElementById("uv-error");
const errorCode = document.getElementById("uv-error-code");
const frame = document.getElementById("uv-frame");
const backBtn = document.getElementById("back-btn");
const linksContainer = document.getElementById("quick-links");
const connection = new BareMux.BareMuxConnection("/baremux/worker.js");

// Build quick links
SITES.forEach((site) => {
	const el = document.createElement("a");
	el.className = "link";
	el.innerHTML = `<img src="${site.icon}" alt="" onerror="this.style.display='none'"/>${site.name}`;
	el.addEventListener("click", (e) => {
		e.preventDefault();
		navigate(site.url);
	});
	linksContainer.appendChild(el);
});

// Close button to return to start page
backBtn.addEventListener("click", () => {
	frame.style.display = "none";
	backBtn.style.display = "none";
	frame.src = "about:blank";
});

// Escape key also closes
document.addEventListener("keydown", (e) => {
	if (e.key === "Escape" && frame.style.display === "block") {
		backBtn.click();
	}
});

// Form submit
form.addEventListener("submit", async (event) => {
	event.preventDefault();
	const url = search(address.value, searchEngine.value);
	await navigate(url);
});

async function navigate(url) {
	error.textContent = "";
	errorCode.textContent = "";

	try {
		await registerSW();
	} catch (err) {
		error.textContent = "Failed to register service worker.";
		errorCode.textContent = err.toString();
		throw err;
	}

	const wispUrl =
		(location.protocol === "https:" ? "wss" : "ws") +
		"://" +
		location.host +
		"/wisp/";

	if ((await connection.getTransport()) !== "/epoxy/index.mjs") {
		await connection.setTransport("/epoxy/index.mjs", [{ wisp: wispUrl }]);
	}

	frame.style.display = "block";
	backBtn.style.display = "block";
	frame.src = __uv$config.prefix + __uv$config.encodeUrl(url);
}
