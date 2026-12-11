import { useEffect, useState } from 'react';
import api from '../services/api';

export const STATUS_OPTIONS = ['Draft', 'Pending', 'Sent', 'Acknowledged', 'Resubmit'];
export const CHANNEL_OPTIONS = ['Email', 'WhatsApp', 'Portal', 'Hardcopy'];

export function useDocumentControl() {
    const [submissions, setSubmissions] = useState([]);
    const [projects, setProjects] = useState([]);
    const [search, setSearch] = useState('');
    const [statusFilter, setStatusFilter] = useState('All');
    const [alertModal, setAlertModal] = useState(null);
    const [loading, setLoading] = useState(true);

    // Upload form state
    const [selectedDocId, setSelectedDocId] = useState('');
    const [revisionCode, setRevisionCode] = useState('');
    const [isApproved, setIsApproved] = useState(false);
    const [pdfFile, setPdfFile] = useState(null);

    // New Submission form state
    const [newRevisionId, setNewRevisionId] = useState('');
    const [recipient, setRecipient] = useState('');
    const [channel, setChannel] = useState('Email');
    const [newStatus, setNewStatus] = useState('Draft');
    const [owner, setOwner] = useState('');

    const showMessage = (type, msg) => {
        setAlertModal({ type, message: msg });
    };

    const closeModal = () => setAlertModal(null);


    const clearError = () => setErrorBanner('');

    const loadData = async () => {
        try {
            setLoading(true);
            const [subsData, projData] = await Promise.all([
                api.getSubmissions(),
                api.getProjects(),
            ]);
            setSubmissions(subsData);
            setProjects(projData);

            const firstDoc = projData[0]?.documents?.[0];
            if (firstDoc && !selectedDocId) {
                setSelectedDocId(String(firstDoc.id));
            }
            const firstRev = firstDoc?.revisions?.[0];
            if (firstRev && !newRevisionId) {
                setNewRevisionId(String(firstRev.id));
            }
        } catch (err) {
            showMessage('error', err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadData();
    }, []);

    const handleStatusChange = async (submissionId, newStatusVal) => {
        try {
            await api.updateSubmission(submissionId, { status: newStatusVal });
            showMessage('success', `Submission #${submissionId} updated to ${newStatusVal}.`);
            loadData();
        } catch (err) {
            showMessage('error', err.message);
        }
    };

    const handleToggleApproval = async (revision) => {
        try {
            await api.toggleRevisionApproval(revision.id, !revision.isApprovedForIssue);
            showMessage(
                'success',
                `Revision ${revision.revisionCode} is now ${!revision.isApprovedForIssue ? 'Approved for Issue' : 'Held as Draft'}.`
            );
            loadData();
        } catch (err) {
            showMessage('error', err.message);
        }
    };

    const handleUpload = async (e) => {
        e.preventDefault();
        if (!pdfFile || !selectedDocId || !revisionCode) {
            return showMessage('error', 'Please select a document, enter a revision code, and choose a PDF.');
        }

        const formData = new FormData();
        formData.append('documentId', selectedDocId);
        formData.append('revisionCode', revisionCode);
        formData.append('isApprovedForIssue', String(isApproved));
        formData.append('file', pdfFile);

        try {
            const uploadedRev = await api.uploadRevision(formData);
            showMessage('success', `Uploaded ${revisionCode} successfully!`);
            setNewRevisionId(String(uploadedRev.id));
            setRevisionCode('');
            setIsApproved(false);
            setPdfFile(null);
            e.target.reset();
            loadData();
        } catch (err) {
            showMessage('error', err.message);
        }
    };

    const handleCreateSubmission = async (e) => {
        e.preventDefault();
        if (!newRevisionId || !recipient) {
            return showMessage('error', 'Please select a revision and enter a recipient.');
        }

        try {
            await api.createSubmission({
                revisionId: Number(newRevisionId),
                recipient,
                channel,
                status: newStatus,
                owner,
            });
            showMessage('success', `Logged new submission to ${recipient}!`);
            setRecipient('');
            setOwner('');
            setNewStatus('Draft');
            loadData();
        } catch (err) {
            showMessage('error', err.message);
        }
    };

    // Computed data for the UI
    const allDocuments = projects.flatMap((p) =>
        p.documents.map((d) => ({ ...d, projectCode: p.code }))
    );

    const allRevisions = allDocuments.flatMap((d) =>
        d.revisions.map((r) => ({
            ...r,
            label: `${d.projectCode} — ${d.docNumber} (${r.revisionCode})${r.isApprovedForIssue ? '' : ' [DRAFT]'}`,
        }))
    );

    const filtered = submissions.filter((s) => {
        const doc = s.revision?.document;
        const text = `${doc?.project?.code} ${doc?.docNumber} ${doc?.title} ${s.recipient} ${s.owner}`.toLowerCase();
        const matchesSearch = text.includes(search.toLowerCase());
        const matchesStatus = statusFilter === 'All' || s.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    const sentCount = submissions.filter((s) => s.status === 'Sent').length;
    const draftBlockCount = submissions.filter((s) => !s.revision?.isApprovedForIssue).length;

    return {
        // Data & UI state
        submissions,
        filtered,
        allDocuments,
        allRevisions,
        sentCount,
        draftBlockCount,
        loading,
        alertModal,
        closeModal,

        // Filter state
        search,
        setSearch,
        statusFilter,
        setStatusFilter,

        // Upload form state
        selectedDocId,
        setSelectedDocId,
        revisionCode,
        setRevisionCode,
        isApproved,
        setIsApproved,
        setPdfFile,

        // New submission form state
        newRevisionId,
        setNewRevisionId,
        recipient,
        setRecipient,
        channel,
        setChannel,
        newStatus,
        setNewStatus,
        owner,
        setOwner,

        // Actions
        handleStatusChange,
        handleToggleApproval,
        handleUpload,
        handleCreateSubmission,
    };
}
