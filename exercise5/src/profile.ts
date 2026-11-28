import { UserService } from "./classes/user-service.ts";
import { AuthService } from "./classes/auth-service.ts";
import type { User } from "./interfaces/user.ts";

const userService = new UserService();
const authService = new AuthService();

const logoutLink = document.getElementById("logout") as HTMLAnchorElement;
const photo = document.getElementById("photo") as HTMLImageElement;
const photoInput = document.getElementById("photoInput") as HTMLInputElement;
// user's image
const photoLabel = photoInput.closest("label") as HTMLLabelElement;

const profileInfo = document.getElementById("profileInfo") as HTMLDivElement;
const name = document.getElementById("name") as HTMLHeadingElement;
const email = document.querySelector("#email small") as HTMLElement;

const editProfile = document.getElementById("editProfile") as HTMLButtonElement;
const editPassword = document.getElementById("editPassword") as HTMLButtonElement;

const linkSelling = document.getElementById("linkSelling") as HTMLAnchorElement;
const linkSold = document.getElementById("linkSold") as HTMLAnchorElement;
const linkBought = document.getElementById("linkBought") as HTMLAnchorElement;
const linkFavorites = document.getElementById("linkFavorites") as HTMLAnchorElement;

const profileForm = document.getElementById("profileForm") as HTMLDivElement;
const form = profileForm.querySelector("form") as HTMLFormElement;
const nameInput = form.elements.namedItem("name") as HTMLInputElement;
const emailInput = form.elements.namedItem("email") as HTMLInputElement;
const cancelEditProfile = document.getElementById("cancelEditProfile") as HTMLButtonElement;

const passwordForm = document.getElementById("passwordForm") as HTMLDivElement;
const formPassword = passwordForm.querySelector("form") as HTMLFormElement;
const passwordInput = formPassword.elements.namedItem("password") as HTMLInputElement;
const password2Input = formPassword.elements.namedItem("password2") as HTMLInputElement;
const cancelEditPassword = document.getElementById("cancelEditPassword") as HTMLButtonElement;

let currentUser: User | null = null;

//Show User
function showUser(user: User): void {
  currentUser = user;

  photo.src = user.photo;
  photo.alt = user.name;
  name.textContent = user.name;
  email.textContent = user.email;

  //Hide buttons if not me
  editProfile.classList.toggle("d-none", !user.me);
  editPassword.classList.toggle("d-none", !user.me);
  photoLabel.classList.toggle("d-none", !user.me);

  //Product filter links
  linkSelling.href = `index.html?user=${user.id}&status=selling`;
  linkSold.href = `index.html?user=${user.id}&status=sold`;
  linkBought.href = `index.html?user=${user.id}&status=bought`;
  linkFavorites.href = `index.html?user=${user.id}&status=bookmarks`;

  //Edit Profile
  nameInput.value = user.name;
  emailInput.value = user.email;
}

//Load User
async function loadUser(): Promise<void> {
  const idParam = new URLSearchParams(location.search).get("id");
  const user = await userService.getProfile(
    idParam ? Number(idParam) : undefined
  );
  console.log("me:", user.me);
  showUser(user);
}





//Profile Form
function openProfileForm(): void {
  profileInfo.classList.add("d-none");
  profileForm.classList.remove("d-none");
}

function closeProfileForm(): void {
  if (currentUser) {
    nameInput.value = currentUser.name;
    emailInput.value = currentUser.email;
  }
  profileForm.classList.add("d-none");
  profileInfo.classList.remove("d-none");
}



//Password Form
function openPasswordForm(): void {
  profileInfo.classList.add("d-none");
  passwordForm.classList.remove("d-none");
}

function closePasswordForm(): void {
  formPassword.reset();
  passwordForm.classList.add("d-none");
  profileInfo.classList.remove("d-none");
}

function checkPasswordsMatch(): void {
  password2Input.setCustomValidity(
    passwordInput.value === password2Input.value ? "" : "Passwords must match."
  );
}


//Save Profile
async function saveProfile(event: Event): Promise<void> {
  event.preventDefault();
  if (!form.reportValidity()) return;

  const newName = nameInput.value.trim();
  const newEmail = emailInput.value.trim();

  try {
    await userService.saveProfile(newName, newEmail);
    showUser({ ...currentUser!, name: newName, email: newEmail });
    closeProfileForm();
    alert("Profile updated.");
  } catch (error) {
    console.error(error);
    alert("Could not update the profile.");
  }
}

//Save Password
async function savePassword(event: Event): Promise<void> {
  event.preventDefault();
  checkPasswordsMatch();
  if (!formPassword.reportValidity()) return;

  try {
    await userService.savePassword(passwordInput.value);
    alert("Password updated.");
    closePasswordForm();
  } catch (error) {
    console.error(error);
    alert("Could not update the password.");
  }
}

//Photo Upadate
function changePhoto(): void {
  const file = photoInput.files?.[0];
  if (!file) return;

  if (!file.type.startsWith("image/")) {
    alert("The file must be an image.");
    photoInput.value = "";
    return;
  }
  if (file.size > 200_000) {
    alert("You can't add an image larger than 200KB.");
    photoInput.value = "";
    return;
  }

  const reader = new FileReader();
  reader.addEventListener("loadend", () => {
    const dataUrl = reader.result as string;
    userService
      .savePhoto(dataUrl)
      .then(newUrl => {
        photo.src = newUrl;
        alert("Photo updated.");
      })
      .catch(error => {
        console.error(error);
        alert("Could not update the photo.");
      })
      .finally(() => {
        photoInput.value = "";
      });
  });
  reader.readAsDataURL(file);
}



photoInput.addEventListener("change", changePhoto);

editProfile.addEventListener("click", openProfileForm);
cancelEditProfile.addEventListener("click", closeProfileForm);
form.addEventListener("submit", event => {
  saveProfile(event).catch(console.error);
});

editPassword.addEventListener("click", openPasswordForm);
cancelEditPassword.addEventListener("click", closePasswordForm);
passwordInput.addEventListener("input", checkPasswordsMatch);
password2Input.addEventListener("input", checkPasswordsMatch);
formPassword.addEventListener("submit", event => {
  savePassword(event).catch(console.error);
});



//Log Out
logoutLink.addEventListener("click", event => {
  event.preventDefault();
  authService.logout();
  location.assign("login.html"); //Redirigir a login.html
});


loadUser().catch(console.error);
