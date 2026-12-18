const mobile = matchMedia("(width < 40rem)");
let previous: { href: string; doc: Document } | undefined;

function prefetch(href: string, goingHome: boolean) {
  const { connection } = navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string } };
  if (connection?.saveData || connection?.effectiveType?.endsWith("2g")) return;

  return fetch(href, { priority: "low" })
    .then(async (response) => {
      if (!response.ok || response.redirected || !response.headers.get("content-type")?.startsWith("text/html")) return;
      const doc = new DOMParser().parseFromString(await response.text(), "text/html");
      if (doc.querySelector(goingHome ? ".posts" : "article")) return doc;
    })
    .catch(() => undefined);
}

function prepareNavigation() {
  const lastPage = previous;
  previous = undefined;
  if (!("startViewTransition" in document) || !mobile.matches) return;
  const links = document.querySelectorAll<HTMLAnchorElement>(".posts li:first-child a, .mobile-home");
  const href = links[0]?.href;
  if (!href) return;
  const goingHome = links[0].classList.contains("mobile-home");

  // Astro moves the destination's nodes into the live page. Keep one clean copy for the return trip.
  const destination = lastPage?.href === href ? lastPage.doc : prefetch(href, goingHome);
  previous = { href: location.href, doc: document.cloneNode(true) as Document };
  if (!destination) return;

  for (const link of links) link.dataset.astroPrefetch = "false";

  document.addEventListener(
    "astro:before-preparation",
    (event) => {
      if (!mobile.matches || event.to.href !== href || event.formData) return;
      const fallback = event.loader;
      event.loader = async () => {
        const doc = await destination;
        if (!doc) return fallback();
        event.newDocument = doc;
      };
    },
    // Keep home ready for the whole article, even when reading takes more than two minutes.
    { once: true, signal: goingHome ? undefined : AbortSignal.timeout(120_000) },
  );
}

prepareNavigation();
document.addEventListener("astro:after-swap", prepareNavigation);
