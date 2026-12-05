// Matches Course.java in course-service. title, category, duration, trainer and fee are required.
export const COURSE_FIELDS = [
  { name: "title", label: "Title", type: "text", required: true },
  { name: "category", label: "Category", type: "text", required: true, placeholder: "e.g. Programming" },
  { name: "description", label: "Description", type: "textarea" },
  { name: "duration", label: "Duration", type: "text", required: true, placeholder: "e.g. 6 weeks" },
  { name: "trainer", label: "Trainer", type: "text", required: true },
  { name: "fee", label: "Fee", type: "number", required: true, min: 0 },
];
