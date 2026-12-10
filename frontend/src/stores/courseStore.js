import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiRequest } from '../services/api';

export const useCourseStore = defineStore('courses', () => {
  const courses = ref([]);
  const loading = ref(false);

  async function fetchCourses() {
    loading.value = true;
    try {
      courses.value = await apiRequest('/api/courses');
      return courses.value;
    } finally {
      loading.value = false;
    }
  }

  async function addCourse(payload) {
    const course = await apiRequest('/api/courses', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await fetchCourses();
    return course;
  }

  async function deleteCourse(id) {
    await apiRequest(`/api/courses/${id}`, { method: 'DELETE' });
    courses.value = courses.value.filter((course) => course._id !== id);
  }

  return { courses, loading, fetchCourses, addCourse, deleteCourse };
});
