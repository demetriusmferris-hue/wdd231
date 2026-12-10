import "./site.js";

const storageKey = "trailhead-week-plan";
const form = document.querySelector("#plan-form");
const activitySelect = document.querySelector("#plan-activity");
const weekList = document.querySelector("#week-list");
const planStatus = document.querySelector("#plan-status");
const formStatus = document.querySelector("#form-status");
const clearButton = document.querySelector("#clear-plan");

let activities = [];
let plan = loadPlan();
let storageAvailable = true;

loadActivities();
renderPlan();

form.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(form);
    const activity = activities.find((item) => item.id === formData.get("activity"));
    if (!activity) {
        formStatus.textContent = "Choose an activity from the list before adding it.";
        return;
    }

    plan.push({
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        day: formData.get("day"),
        activityId: activity.id,
        note: formData.get("note").trim(),
        done: false
    });
    const saved = savePlan();
    renderPlan();
    form.reset();
    if (saved) formStatus.textContent = `${activity.name} added to your week.`;
});

clearButton.addEventListener("click", () => {
    if (plan.length === 0) {
        planStatus.textContent = "Your week is already clear.";
        return;
    }
    plan = [];
    const saved = savePlan();
    renderPlan();
    if (saved) formStatus.textContent = "Your weekly plan has been cleared.";
});

async function loadActivities() {
    try {
        const response = await fetch("data/activities.json");
        if (!response.ok) {
            throw new Error(`Activity data request failed: ${response.status}`);
        }
        activities = await response.json();
        if (!Array.isArray(activities) || activities.length < 15) {
            throw new Error("The activity library must contain at least 15 items.");
        }
        activitySelect.replaceChildren(new Option("Choose an activity", "", true, true));
        activitySelect.options[0].disabled = true;
        activities.forEach((activity) => {
            activitySelect.add(new Option(`${activity.name} · ${activity.duration} min`, activity.id));
        });
        renderPlan();
    } catch (error) {
        console.error("Unable to load activities for the planner.", error);
        activitySelect.replaceChildren(new Option("Activities unavailable", ""));
        activitySelect.disabled = true;
        formStatus.textContent = "Activities could not be loaded. Please try again later.";
    }
}

function renderPlan() {
    const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
    weekList.replaceChildren();
    if (plan.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty-plan";
        empty.textContent = "Your week is open. Add one small thing to get started.";
        weekList.append(empty);
        planStatus.textContent = "No activities planned yet.";
        return;
    }

    const orderedPlan = plan.toSorted
        ? plan.toSorted((first, second) => days.indexOf(first.day) - days.indexOf(second.day))
        : [...plan].sort((first, second) => days.indexOf(first.day) - days.indexOf(second.day));
    orderedPlan.forEach((entry) => {
        const activity = activities.find((item) => item.id === entry.activityId);
        if (!activity) return;
        const card = document.createElement("article");
        card.className = entry.done ? "plan-entry plan-entry--done" : "plan-entry";
        const day = document.createElement("p");
        day.className = "plan-day";
        day.textContent = entry.day;
        const details = document.createElement("div");
        details.className = "plan-entry-details";
        const heading = document.createElement("h3");
        heading.textContent = activity.name;
        const facts = document.createElement("p");
        facts.textContent = `${activity.type} · ${activity.duration} min · ${activity.difficulty}`;
        details.append(heading, facts);
        if (entry.note) {
            const note = document.createElement("p");
            note.className = "plan-note";
            note.textContent = entry.note;
            details.append(note);
        }
        const completionLabel = document.createElement("label");
        completionLabel.className = "completion-toggle";
        const completionCheckbox = document.createElement("input");
        completionCheckbox.type = "checkbox";
        completionCheckbox.checked = Boolean(entry.done);
        completionCheckbox.setAttribute("aria-label", `Mark ${activity.name} complete`);
        completionCheckbox.addEventListener("change", () => {
            plan = plan.map((item) => item.id === entry.id ? { ...item, done: completionCheckbox.checked } : item);
            const saved = savePlan();
            renderPlan();
            if (saved) formStatus.textContent = completionCheckbox.checked
                ? `${activity.name} marked complete.`
                : `${activity.name} marked as not complete.`;
        });
        completionLabel.append(completionCheckbox, document.createTextNode("Done"));
        details.append(completionLabel);
        const remove = document.createElement("button");
        remove.className = "remove-entry";
        remove.type = "button";
        remove.textContent = "Remove";
        remove.setAttribute("aria-label", `Remove ${activity.name} on ${entry.day}`);
        remove.addEventListener("click", () => {
            plan = plan.filter((item) => item.id !== entry.id);
            const saved = savePlan();
            renderPlan();
            if (saved) formStatus.textContent = `${activity.name} removed from your week.`;
        });
        card.append(day, details, remove);
        weekList.append(card);
    });
    planStatus.textContent = storageAvailable
        ? `${plan.length} ${plan.length === 1 ? "activity" : "activities"} planned. Your plan is saved in this browser.`
        : `${plan.length} ${plan.length === 1 ? "activity" : "activities"} planned for this visit. Your browser could not save the plan.`;
}

function loadPlan() {
    try {
        const savedPlan = JSON.parse(localStorage.getItem(storageKey) || "[]");
        return Array.isArray(savedPlan) ? savedPlan.filter((entry) =>
            entry && typeof entry.id === "string" &&
            typeof entry.day === "string" &&
            typeof entry.activityId === "string" &&
            typeof entry.note === "string"
        ) : [];
    } catch (error) {
        console.error("Unable to read the saved weekly plan.", error);
        storageAvailable = false;
        return [];
    }
}

function savePlan() {
    try {
        localStorage.setItem(storageKey, JSON.stringify(plan));
        storageAvailable = true;
        return true;
    } catch (error) {
        console.error("Unable to save the weekly plan.", error);
        storageAvailable = false;
        formStatus.textContent = "Your browser could not save this plan. Check its local storage settings.";
        return false;
    }
}
