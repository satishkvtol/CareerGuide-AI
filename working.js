/*Index.html does not link with script.js it have no connection
 I made this another file because of java script synchronous nature 
 if i write this code in main js script file so it will run first 
 and another code stop running until this executed */

// Scrolls down to how section in website
const howBtn = document.getElementById("howBtn");
const howSection = document.getElementById("howSection");

howBtn.addEventListener("click", () => {
  howSection.scrollIntoView({
    behavior: "smooth",
  });
});
