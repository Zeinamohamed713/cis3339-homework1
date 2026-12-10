import { defineStore } from 'pinia';
import { ref } from 'vue';
import { apiRequest } from '../services/api';

export const useEnrollmentStore = defineStore('enrollments', () => {
  const enrollments = ref([]);
  const loading = ref(false);

  async function fetchEnrollments(courseId = '') {
    loading.value = true;
    try {
      const query = courseId ? `?courseId=${encodeURIComponent(courseId)}` : '';
      enrollments.value = await apiRequest(`/api/enrollments${query}`);
      return enrollments.value;
    } finally {
      loading.value = false;
    }
  }

  async function addEnrollment(studentId, courseId) {
    const enrollment = await apiRequest('/api/enrollments', {
      method: 'POST',
      body: JSON.stringify({ studentId, courseId }),
    });
    enrollments.value.unshift(enrollment);
    return enrollment;
  }

  async function deleteEnrollment(id) {
    await apiRequest(`/api/enrollments/${id}`, { method: 'DELETE' });
    enrollments.value = enrollments.value.filter((item) => item._id !== id);
  }

  return { enrollments, loading, fetchEnrollments, addEnrollment, deleteEnrollment };
});
