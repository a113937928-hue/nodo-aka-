(() => {
  "use strict";

  const form = document.getElementById("internship-entry");
  const courses = new Map((window.nodoShop?.entryCourses || []).map(course => [course.id, course]));
  if (!form || !courses.size) return;

  const courseField = form.elements.namedItem("course");
  const applicantField = form.elements.namedItem("applicant");
  const yearField = form.elements.namedItem("year");
  const courseDates = document.getElementById("entry-course-dates");
  const review = document.getElementById("entry-review");
  const complete = document.getElementById("entry-complete");
  const steps = [...document.querySelectorAll(".entry-steps li")];
  let draft = null;

  function setStep(index) {
    document.querySelector(".entry-steps [aria-current]").removeAttribute("aria-current");
    steps[index].setAttribute("aria-current", "step");
  }

  function updateCourseDates() {
    const course = courses.get(courseField.value);
    courseDates.textContent = course ? `${course.dates} ／ ${course.location}` : "";
  }

  form.addEventListener("submit", event => {
    event.preventDefault();
    const course = courses.get(courseField.value);
    if (!course) return;

    const applicant = applicantField.value.trim();
    if (!applicant) {
      applicantField.setCustomValidity("テスト用の応募者名を入力してください。");
      applicantField.reportValidity();
      return;
    }

    draft = course;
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
    draft = null;
    review.hidden = true;
    form.hidden = false;
    setStep(0);
    applicantField.focus();
  });

  document.getElementById("confirm-entry").addEventListener("click", () => {
    if (!draft) return;
    document.getElementById("completed-course").textContent = `${draft.name} ／ ${draft.dates}`;
    draft = null;
    form.reset();
    document.getElementById("review-applicant").textContent = "";
    document.getElementById("review-year").textContent = "";
    review.hidden = true;
    complete.hidden = false;
    setStep(2);
    document.getElementById("complete-heading").focus();
  });

  applicantField.addEventListener("input", () => applicantField.setCustomValidity(""));
  courseField.addEventListener("change", updateCourseDates);
  const selected = new URLSearchParams(location.search).get("course");
  if (courses.has(selected)) courseField.value = selected;
  updateCourseDates();
  form.hidden = false;
})();
