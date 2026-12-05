import discoverItems from "../data/discover.mjs";

document.querySelector("#currentYear").textContent = new Date().getFullYear();
document.querySelector("#lastModified").textContent = document.lastModified;

const menuToggle = document.querySelector(".menu-button");
const navigation = document.querySelector("#primary-navigation");
const interestGrid = document.querySelector("#interest-grid");
const visitMessage = document.querySelector("#visit-message");
const lastVisitKey = "haikuDiscoverLastVisit";

menuToggle.addEventListener("click", () => {
    const isOpen = navigation.classList.toggle("is-open");
    menuToggle.setAttribute("aria-expanded", String(isOpen));
});

function renderVisitMessage() {
    const now = Date.now();
    const storedVisit = localStorage.getItem(lastVisitKey);

    if (storedVisit) {
        const days = Math.floor((now - Number(storedVisit)) / (24 * 60 * 60 * 1000));
        if (days < 1) {
            visitMessage.textContent = "Back so soon! Awesome!";
        } else {
            const unit = days === 1 ? "day" : "days";
            visitMessage.textContent = `You last visited ${days} ${unit} ago.`;
        }
    } else {
        visitMessage.textContent = "Welcome! Let us know if you have any questions.";
    }

    localStorage.setItem(lastVisitKey, String(now));
}

function createInterestCard(item) {
    const card = document.createElement("article");
    card.className = "interest-card";
    card.style.gridArea = item.area;

    const heading = document.createElement("h2");
    heading.textContent = item.name;

    const figure = document.createElement("figure");
    const image = document.createElement("img");
    image.src = `images/${item.image}`;
    image.alt = item.imageAlt;
    image.width = 300;
    image.height = 200;
    image.loading = "lazy";
    image.decoding = "async";
    const caption = document.createElement("figcaption");
    caption.textContent = item.name;
    figure.append(image, caption);

    const address = document.createElement("address");
    address.textContent = item.address;

    const description = document.createElement("p");
    description.textContent = item.description;

    const moreInfo = document.createElement("p");
    moreInfo.id = `${item.id}-details`;
    moreInfo.className = "interest-more-info";
    moreInfo.hidden = true;
    moreInfo.textContent = item.moreInfo;

    const button = document.createElement("button");
    button.className = "learn-more";
    button.type = "button";
    button.setAttribute("aria-controls", moreInfo.id);
    button.setAttribute("aria-expanded", "false");
    button.textContent = "Learn more";

    card.append(heading, figure, address, description, moreInfo, button);
    return card;
}

function renderInterestCards() {
    if (!Array.isArray(discoverItems) || discoverItems.length !== 8) {
        throw new Error("Discover data must contain exactly eight places.");
    }

    interestGrid.replaceChildren(...discoverItems.map(createInterestCard));

    interestGrid.querySelectorAll(".learn-more").forEach((button) => {
        button.addEventListener("click", () => {
            const moreInfo = document.getElementById(button.getAttribute("aria-controls"));
            moreInfo.hidden = !moreInfo.hidden;
            button.setAttribute("aria-expanded", String(!moreInfo.hidden));
            button.textContent = moreInfo.hidden ? "Learn more" : "Show less";
        });
    });
}

renderInterestCards();
renderVisitMessage();