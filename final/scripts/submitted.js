import "./site.js";

const details = document.querySelector("#submission-details");
const status = document.querySelector("#submission-status");
const labels = [
    ["name", "Name"],
    ["activity", "Activity idea"],
    ["message", "Why it sounds good"]
];
const params = new URLSearchParams(window.location.search);
let hasSubmission = false;

labels.forEach(([key, label]) => {
    const value = params.get(key);
    if (!value) return;
    hasSubmission = true;
    const term = document.createElement("dt");
    term.textContent = label;
    const description = document.createElement("dd");
    description.textContent = value;
    details.append(term, description);
});

status.textContent = hasSubmission
    ? "Your suggestion is shown above. This demo stores no form submissions."
    : "No activity details were included. You can return to the home page to explore ideas.";
