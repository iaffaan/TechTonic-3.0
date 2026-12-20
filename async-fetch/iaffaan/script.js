const form = document.querySelector("form");
const input = document.querySelector("input");
const button = document.querySelector("button");
const message = document.querySelector("#message");
const card = document.querySelector("article");

function showError(title, detail) {
  const heading = document.createElement("strong");
  heading.textContent = title;
  message.replaceChildren(heading, detail);
}

function render(user) {
  card.querySelector("img").src = user.avatar_url;
  card.querySelector("h2").textContent = user.name || user.login;
  card.querySelector("#login").textContent = "@" + user.login;
  card.querySelector("p").textContent = user.bio || "No public bio yet.";
  const counts = [user.public_repos, user.followers, user.following];
  card.querySelectorAll("dd").forEach((field, index) => {
    field.textContent = counts[index].toLocaleString();
  });
  card.querySelector("a").href = user.html_url;
  message.hidden = true;
  card.hidden = false;
}

async function search(username) {
  card.hidden = true;
  message.hidden = false;
  if (!username) {
    showError("Enter a username", "Try a GitHub handle like octocat.");
    input.focus();
    return;
  }

  button.disabled = true;
  message.textContent = "Loading profile…";
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch("https://api.github.com/users/" + encodeURIComponent(username), {
      signal: controller.signal
    });
    if (response.status === 404) {
      showError("Profile not found", "No GitHub user matched “" + username + "”. Check the spelling and try again.");
    } else if ([403, 429].includes(response.status)) {
      showError("Request limit reached", "Please wait a while before searching again.");
    } else if (!response.ok) {
      showError("GitHub is unavailable", "Please try again later.");
    } else {
      render(await response.json());
    }
  } catch {
    showError("Couldn’t load the profile", "Check your connection and try again.");
  } finally {
    clearTimeout(timer);
    button.disabled = false;
  }
}

form.addEventListener("submit", event => {
  event.preventDefault();
  if (!button.disabled) search(input.value.trim().replace(/^@/, "").trim());
});

search("octocat");
