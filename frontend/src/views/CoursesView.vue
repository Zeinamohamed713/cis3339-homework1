<script setup>
import { onMounted, ref } from 'vue';
import AlertBanner from '../components/AlertBanner.vue';
import { useCourseStore } from '../stores/courseStore';

const store = useCourseStore();
const form = ref({ courseId: '', courseName: '' });
const message = ref('');
const messageType = ref('success');
const saving = ref(false);

function notify(text, type = 'success') { message.value = text; messageType.value = type; }
async function loadCourses() {
  try { await store.fetchCourses(); } catch (error) { notify(error.message, 'error'); }
}
async function submitCourse() {
  saving.value = true;
  message.value = '';
  try {
    await store.addCourse({ ...form.value });
    form.value = { courseId: '', courseName: '' };
    notify('Course added successfully.');
  } catch (error) { notify(error.message, 'error'); }
  finally { saving.value = false; }
}
async function removeCourse(course) {
  if (!window.confirm(`Delete ${course.courseId} — ${course.courseName}? Its enrollments will also be removed.`)) return;
  try { await store.deleteCourse(course._id); notify('Course and related enrollments deleted.'); }
  catch (error) { notify(error.message, 'error'); }
}
onMounted(loadCourses);
</script>

<template>
  <section class="page-heading">
    <div><p class="eyebrow">ACADEMIC CATALOG</p><h2>Course management</h2><p class="page-description">Build your course catalog and manage the classes available for enrollment.</p></div>
    <div class="heading-stat"><span class="heading-stat__number">{{ store.courses.length }}</span><span>courses listed</span></div>
  </section>
  <AlertBanner :message="message" :type="messageType" />
  <div class="content-grid content-grid--courses">
    <section class="panel form-panel">
      <div class="panel-heading"><div class="panel-icon panel-icon--violet"><span>＋</span></div><div><h3>Add a course</h3><p>Create a new course in the catalog.</p></div></div>
      <form class="stack-form" @submit.prevent="submitCourse">
        <label>Course ID<input v-model.trim="form.courseId" type="text" placeholder="e.g. CIS 3339" required maxlength="30" /></label>
        <label>Course name<input v-model.trim="form.courseName" type="text" placeholder="e.g. Enterprise Applications Development" required maxlength="150" /></label>
        <button class="button button--primary" type="submit" :disabled="saving">{{ saving ? 'Adding…' : 'Add course' }} <span aria-hidden="true">→</span></button>
      </form>
      <div class="helper-note"><span>ⓘ</span><p>Course IDs are stored in uppercase. Each course ID must be unique.</p></div>
    </section>
    <section class="panel directory-panel">
      <div class="panel-heading panel-heading--between"><div><h3>Course catalog</h3><p>All courses available for student enrollment.</p></div><span class="count-pill">{{ store.courses.length }} records</span></div>
      <div v-if="store.loading" class="state-message">Loading courses…</div>
      <div v-else-if="!store.courses.length" class="empty-state"><div class="empty-state__icon">▤</div><strong>No courses yet</strong><span>Add your first course to get started.</span></div>
      <div v-else class="course-list">
        <article v-for="course in store.courses" :key="course._id" class="course-card">
          <div class="course-card__icon">▤</div>
          <div class="course-card__details"><span class="course-card__id">{{ course.courseId }}</span><h4>{{ course.courseName }}</h4><span class="course-card__meta">Course in catalog</span></div>
          <button class="icon-button icon-button--danger" type="button" :aria-label="`Delete ${course.courseId}`" title="Delete course" @click="removeCourse(course)">×</button>
        </article>
      </div>
    </section>
  </div>
</template>
