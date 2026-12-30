// Use the browser history API supported by the Next.js App Router.
// This also keeps newly added property IDs navigable without rebuilding.
export function navigate(path, replace = false) {
  if (typeof window === "undefined") return;
  const url = path.startsWith("/") ? path : "/" + path;
  if (window.location.pathname !== url || window.location.search || window.location.hash) {
    window.history[replace ? "replaceState" : "pushState"](null, "", url);
  }
  window.dispatchEvent(new Event("sumit-route"));
}

export function currentRoute() {
  if (typeof window === "undefined") return "";
  return window.location.pathname.replace(/^\/+|\/+$/g, "");
}
