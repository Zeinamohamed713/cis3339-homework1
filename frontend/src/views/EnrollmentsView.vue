<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import AlertBanner from '../components/AlertBanner.vue';
import { useStudentStore } from '../stores/studentStore';
import { useCourseStore } from '../stores/courseStore';
import { useEnrollmentStore } from '../stores/enrollmentStore';

const students = useStudentStore();
const courses = useCourseStore();
const store = useEnrollmentStore();
const selectedStudent = ref('');
const selectedCourse = ref('');
const rosterCourse = ref('');
const message = ref('');
const messageType = ref('success');
const saving = ref(false);
const roster = computed(() => store.enrollments);

function notify(text, type = 'success') { message.value = text; messageType.value = type; }
async function loadRoster() {
  try { await store.fetchEnrollments(rosterCourse.value); }
  catch (error) { notify(error.message, 'error'); }
}
async function submitEnrollment() {
  if (!selectedStudent.value || !selectedCourse.value) {
    notify('Select both a student and a course.', 'error');
    return;
  }
  saving.value = true;
  message.value = '';
  try {
    await store.addEnrollment(selectedStudent.value, selectedCourse.value);
    rosterCourse.value = selectedCourse.value;
    await loadRoster();
    notify('Student enrolled successfully.');
  } catch (error) { notify(error.message, 'error'); }
  finally { saving.value = false; }
}
async function removeEnrollment(enrollment) {
  if (!window.confirm('Remove this student from the selected course?')) return;
  try { await store.deleteEnrollment(enrollment._id); notify('Enrollment removed.'); }
  catch (error) { notify(error.message, 'error'); }
}
watch(rosterCourse, loadRoster);
onMounted(async () => {
  try {
    await Promise.all([students.fetchStudents(), courses.fetchCourses()]);
    if (courses.courses.length) rosterCourse.value = courses.courses[0]._id;
    else await loadRoster();
  } catch (error) { notify(error.message, 'error'); }
});
</script>

<template>
  <section class="page-heading"><div><p class="eyebrow">CLASS ROSTERS</p><h2>Enrollment management</h2><p class="page-description">Connect students to courses and view each course's current roster.</p></div><div class="heading-stat"><span class="heading-stat__number">{{ roster.length }}</span><span>roster entries</span></div></section>
  <AlertBanner :message="message" :type="messageType" />
  <div class="content-grid content-grid--enrollments">
    <section class="panel form-panel">
      <div class="panel-heading"><div class="panel-icon panel-icon--green"><span>↗</span></div><div><h3>Enroll a student</h3><p>Choose a student and the course they should join.</p></div></div>
      <form class="stack-form" @submit.prevent="submitEnrollment">
        <label>Select student<select v-model="selectedStudent" required><option value="" disabled>Choose a student</option><option v-for="student in students.students" :key="student._id" :value="student._id">{{ student.name }} ({{ student.studentId }})</option></select></label>
        <label>Select course<select v-model="selectedCourse" required><option value="" disabled>Choose a course</option><option v-for="course in courses.courses" :key="course._id" :value="course._id">{{ course.courseName }} ({{ course.courseId }})</option></select></label>
        <button class="button button--primary" type="submit" :disabled="saving || !students.students.length || !courses.courses.length">{{ saving ? 'Enrolling…' : 'Enroll student' }} <span aria-hidden="true">→</span></button>
      </form>
      <div v-if="!students.students.length || !courses.courses.length" class="helper-note"><span>ⓘ</span><p>Add at least one student and one course before creating an enrollment.</p></div>
    </section>
    <section class="panel directory-panel">
      <div class="panel-heading"><div><h3>Course roster</h3><p>View students enrolled in a selected course.</p></div></div>
      <label class="roster-select">Selected course<select v-model="rosterCourse"><option value="" disabled>Select a course</option><option v-for="course in courses.courses" :key="course._id" :value="course._id">{{ course.courseId }} · {{ course.courseName }}</option></select></label>
      <div v-if="store.loading" class="state-message">Loading roster…</div>
      <div v-else-if="!rosterCourse" class="empty-state"><div class="empty-state__icon">▤</div><strong>No course selected</strong><span>Choose a course to view its roster.</span></div>
      <div v-else-if="!roster.length" class="empty-state"><div class="empty-state__icon">♙</div><strong>No enrollments yet</strong><span>Students enrolled in this course will appear here.</span></div>
      <div v-else class="table-wrap"><table><thead><tr><th>Student</th><th>Student ID</th><th>Course</th><th><span class="sr-only">Actions</span></th></tr></thead><tbody><tr v-for="item in roster" :key="item._id"><td><div class="person-cell"><span class="avatar avatar--green">{{ item.student?.name?.charAt(0).toUpperCase() || '?' }}</span><strong>{{ item.student?.name || 'Student unavailable' }}</strong></div></td><td><span class="id-text">{{ item.student?.studentId || '—' }}</span></td><td>{{ item.course?.courseId || '—' }}</td><td class="action-cell"><button class="icon-button icon-button--danger" type="button" aria-label="Remove enrollment" title="Remove enrollment" @click="removeEnrollment(item)">×</button></td></tr></tbody></table></div>
    </section>
  </div>
</template>
