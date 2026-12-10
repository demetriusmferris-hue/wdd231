import "./site.js";

const details = document.querySelector("#submission-details");
const status = document.querySelector("#submission-status");
const labels = [
    ["name", "Name"],
    ["activity", "Activity idea"],
    ["message", "Why it sounds good"]
];
const storageKey = "trailhead-submission";
const params = new URLSearchParams(window.location.search);
const submittedValues = Object.fromEntries(
    labels.map(([key]) => [key, params.get(key) || ""])
);
const hasSubmission = labels.some(([key]) => submittedValues[key]);
let storageMessage = "";

if (hasSubmission) {
    try {
        localStorage.setItem(storageKey, JSON.stringify(submittedValues));
    } catch (error) {
        console.error("Unable to save the activity suggestion.", error);
        storageMessage = " It could not be saved in this browser.";
    }
} else {
    try {
        const savedValues = JSON.parse(localStorage.getItem(storageKey) || "null");
        if (savedValues && typeof savedValues === "object") {
            labels.forEach(([key]) => {
                if (typeof savedValues[key] === "string") {
                    submittedValues[key] = savedValues[key];
                }
            });
        }
    } catch (error) {
        console.error("Unable to read the saved activity suggestion.", error);
        storageMessage = " The saved suggestion could not be read.";
    }
}

export function renderSubmissionDetails(values) {
    labels.forEach(([key, label]) => {
        const value = values[key];
        if (!value) return;
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = value;
        details.append(term, description);
    });
}

renderSubmissionDetails(submittedValues);

status.textContent = hasSubmission
    ? `Your suggestion is shown above.${storageMessage || " It is saved in this browser."}`
    : labels.some(([key]) => submittedValues[key])
        ? `Your saved suggestion is shown above.${storageMessage}`
        : `No activity details were included. You can return to the home page to explore ideas.${storageMessage}`;
