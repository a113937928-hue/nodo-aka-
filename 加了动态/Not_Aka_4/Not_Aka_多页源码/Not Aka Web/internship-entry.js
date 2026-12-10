(() => {
  "use strict";

  const form = document.getElementById("internship-entry");
  const selected = new URLSearchParams(location.search).get("course");
  const course = window.nodoShop?.entryCourses?.find(item => item.id === selected);
  if (!form || !course) return;

  const applicantField = form.elements.namedItem("applicant");
  const yearField = form.elements.namedItem("year");
  const review = document.getElementById("entry-review");
  const complete = document.getElementById("entry-complete");
  const steps = [...document.querySelectorAll(".entry-steps li")];
  let reviewing = false;

  function setStep(index) {
    document.querySelector(".entry-steps [aria-current]").removeAttribute("aria-current");
    steps[index].setAttribute("aria-current", "step");
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    const applicant = applicantField.value.trim();
    if (!applicant) {
      applicantField.setCustomValidity("テスト用の応募者名を入力してください。");
      applicantField.reportValidity();
      return;
    }

    reviewing = true;
    document.getElementById("review-course").textContent = course.name;
    document.getElementById("review-dates").textContent = course.dates;
    document.getElementById("review-applicant").textContent = applicant;
    document.getElementById("review-year").textContent = yearField.value;
    form.hidden = true;
    review.hidden = false;
    setStep(1);
    document.getElementById("review-heading").focus();
  });

  document.getElementById("edit-entry").addEventListener("click", () => {
    reviewing = false;
    review.hidden = true;
    form.hidden = false;
    setStep(0);
    applicantField.focus();
  });

  document.getElementById("confirm-entry").addEventListener("click", () => {
    if (!reviewing) return;
    reviewing = false;
    document.getElementById("completed-course").textContent = `${course.name} ／ ${course.dates}`;
    form.reset();
    document.getElementById("review-applicant").textContent = "";
    document.getElementById("review-year").textContent = "";
    review.hidden = true;
    complete.hidden = false;
    setStep(2);
    document.getElementById("complete-heading").focus();
  });

  applicantField.addEventListener("input", () => applicantField.setCustomValidity(""));
  document.getElementById("entry-course-name").textContent = course.name;
  document.getElementById("entry-course-dates").textContent = course.dates;
  document.getElementById("entry-course-location").textContent = course.location;
  document.getElementById("entry-choose-course").hidden = true;
  form.hidden = false;
})();
