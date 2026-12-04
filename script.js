function setupPageTransition(linkId, cardId) {
    const link = document.getElementById(linkId);
    const card = document.getElementById(cardId);
    if (!link || !card) return;

    window.addEventListener("pageshow", function () {
        card.classList.remove("is-leaving");
    });

    link.addEventListener("click", function (event) {
        event.preventDefault();
        const targetUrl = link.getAttribute("href");
        card.classList.add("is-leaving");
        setTimeout(function () {
            window.location.href = targetUrl;
        }, 250);
    });
}
