(() => {
  "use strict";

  const form = document.getElementById("internship-entry");
  const selected = new URLSearchParams(location.search).get("course");
  const course = window.nodoShop?.entryCourses?.find(item => item.id === selected);
  if (!form || !course) return;

  const applicantField = form.elements.namedItem("applicant");
  const schoolField = form.elements.namedItem("school");
  const otherSchoolField = form.elements.namedItem("otherSchool");
  const schoolError = document.getElementById("entry-school-error");
  const emailField = form.elements.namedItem("email");
  const requiredText = [
    [applicantField, "テスト用の応募者名を入力してください。"],
    [form.elements.namedItem("faculty"), "学部・学科名を入力してください。"]
  ];
  const review = document.getElementById("entry-review");
  const reviewAnswers = [...review.querySelectorAll("[data-entry-answer]")];
  const complete = document.getElementById("entry-complete");
  const steps = [...document.querySelectorAll(".entry-steps li")];
  let reviewing = false;

  function setStep(index) {
    document.querySelector(".entry-steps [aria-current]").removeAttribute("aria-current");
    steps[index].setAttribute("aria-current", "step");
  }

  function clearSchoolError() {
    schoolError.hidden = true;
    otherSchoolField.removeAttribute("aria-invalid");
  }

  form.addEventListener("submit", event => {
    event.preventDefault();

    for (const [field, message] of requiredText) {
      if (field.value.trim()) continue;
      field.setCustomValidity(message);
      field.reportValidity();
      return;
    }

    const data = new FormData(form);
    const value = name => String(data.get(name) ?? "").trim();
    const school = schoolField.value === "other" ? value("otherSchool") : value("school");
    if (!school) {
      schoolError.hidden = false;
      otherSchoolField.setAttribute("aria-invalid", "true");
      otherSchoolField.focus();
      return;
    }
    clearSchoolError();
    const answers = {
      course: course.name,
      dates: course.dates,
      applicant: value("applicant"),
      school,
      faculty: value("faculty"),
      year: value("year"),
      email: value("email"),
      inquiry: value("inquiry") || "未入力"
    };
    for (const answer of reviewAnswers) answer.textContent = answers[answer.dataset.entryAnswer];
    reviewing = true;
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
    clearSchoolError();
    for (const answer of reviewAnswers) answer.textContent = "";
    review.hidden = true;
    complete.hidden = false;
    setStep(2);
    document.getElementById("complete-heading").focus();
  });

  for (const [field] of requiredText) field.addEventListener("input", () => field.setCustomValidity(""));
  emailField.addEventListener("invalid", () => {
    if (emailField.validity.valueMissing) emailField.setCustomValidity("連絡先のメールアドレスを入力してください。");
    else if (emailField.validity.typeMismatch) emailField.setCustomValidity("メールアドレスの形式を確認してください。");
  });
  emailField.addEventListener("input", () => emailField.setCustomValidity(""));
  schoolField.addEventListener("input", clearSchoolError);
  schoolField.addEventListener("change", clearSchoolError);
  otherSchoolField.addEventListener("input", clearSchoolError);
  document.getElementById("entry-course-name").textContent = course.name;
  document.getElementById("entry-course-dates").textContent = course.dates;
  document.getElementById("entry-course-location").textContent = course.location;
  document.getElementById("entry-choose-course").hidden = true;
  form.hidden = false;
})();
