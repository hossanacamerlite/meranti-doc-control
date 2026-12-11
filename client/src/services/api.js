const API_BASE = 'http://localhost:5000/api';

class ApiService {
    async request(endpoint, options = {}) {
        const res = await fetch(`${API_BASE}${endpoint}`, options);
        const data = await res.json();
        if (!res.ok) {
            throw new Error(data.error || 'Something went wrong');
        }
        return data;
    }

    getProjects() {
        return this.request('/projects');
    }

    getSubmissions() {
        return this.request('/submissions');
    }

    uploadRevision(formData) {
        return this.request('/revisions/upload', {
            method: 'POST',
            body: formData,
        });
    }

    toggleRevisionApproval(revisionId, isApprovedForIssue) {
        return this.request(`/revisions/${revisionId}/approval`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ isApprovedForIssue }),
        });
    }

    createSubmission(payload) {
        return this.request('/submissions', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
    }

    updateSubmission(id, payload) {
        return this.request(`/submissions/${id}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
        });
    }
}

export default new ApiService();
